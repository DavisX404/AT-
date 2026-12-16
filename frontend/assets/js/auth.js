const config = window.ATPLUS_CONFIG;
const authRoot = document.querySelector('[data-auth-only]');

if (config?.authEnabled && authRoot) {
  const authForms = document.querySelector('[data-auth-forms]');
  const dashboard = document.querySelector('[data-member-dashboard]');
  const unavailable = document.querySelector('[data-auth-disabled]');
  const adminPanel = document.querySelector('[data-admin-panel]');
  const changePasswordForm = document.querySelector('[data-change-password-form]');
  let currentUser = null;

  authRoot.hidden = false;
  if (unavailable) unavailable.hidden = true;

  async function api(path, options = {}) {
    const headers = new Headers(options.headers || {});
    if (options.body !== undefined) headers.set('Content-Type', 'application/json');
    const response = await fetch(`${config.apiBase || ''}${path}`, {
      ...options,
      headers,
      credentials: 'same-origin',
      body: options.body === undefined ? undefined : JSON.stringify(options.body)
    });
    if (response.status === 204) return null;
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `La requête a échoué (${response.status}).`);
    return data;
  }

  function setMessage(selector, message, isError = false) {
    const element = document.querySelector(selector);
    if (!element) return;
    element.textContent = message;
    element.setAttribute('aria-live', 'polite');
    element.classList.toggle('form-error', isError);
  }

  function renderAccount(user) {
    currentUser = user;
    window.atplusCurrentUser = user;
    authForms.hidden = Boolean(user);
    dashboard.hidden = !user;
    if (user) {
      document.querySelector('[data-account-name]').textContent = user.name;
      document.querySelector('[data-account-role]').textContent =
        user.role === 'admin' ? 'Compte administrateur' : 'Compte membre';
      changePasswordForm.hidden = !user.mustChangePassword;
      adminPanel.hidden = user.role !== 'admin' || user.mustChangePassword;
      if (user.role === 'admin' && !user.mustChangePassword) refreshAdmin();
    } else {
      changePasswordForm.hidden = true;
      adminPanel.hidden = true;
    }
    window.dispatchEvent(new CustomEvent('atplus:auth-changed', { detail: { user } }));
  }

  function appendAdminRow(container, title, detail, actions = []) {
    const row = document.createElement('div');
    row.className = 'admin-list-row';
    const copy = document.createElement('div');
    const heading = document.createElement('strong');
    heading.textContent = title;
    const text = document.createElement('p');
    text.textContent = detail;
    copy.append(heading, text);
    row.append(copy);
    for (const action of actions) row.append(action);
    container.append(row);
  }

  function actionButton(label, callback, className = 'btn btn-outline') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    button.addEventListener('click', callback);
    return button;
  }

  async function refreshProducts() {
    const response = await api('/api/admin/products');
    const area = document.querySelector('[data-admin-products]');
    area.replaceChildren();
    if (!response.products.length) {
      const empty = document.createElement('p');
      empty.textContent = 'Aucun produit enregistré. Ajoutez les articles validés par l’association.';
      area.append(empty);
    }
    for (const product of response.products) {
      const state = product.active ? 'Visible' : 'Masqué';
      const price = product.priceCents === null
        ? 'Sur devis'
        : new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(product.priceCents / 100);
      const edit = actionButton('Modifier', () => {
        const form = document.querySelector('[data-admin-product-form]');
        form.elements.id.value = product.id;
        form.elements.name.value = product.name;
        form.elements.category.value = product.category;
        form.elements.description.value = product.description;
        form.elements.price.value = product.priceCents === null ? '' : (product.priceCents / 100).toFixed(2);
        form.elements.imageUrl.value = product.imageUrl;
        form.elements.active.checked = Boolean(product.active);
        form.querySelector('[data-product-submit]').textContent = 'Enregistrer';
        form.querySelector('[data-product-cancel]').hidden = false;
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      const remove = actionButton('Supprimer', async () => {
        if (!window.confirm(`Supprimer « ${product.name} » et ses commentaires ?`)) return;
        try {
          await api(`/api/admin/products/${encodeURIComponent(product.id)}`, { method: 'DELETE' });
          await refreshAdmin();
          window.dispatchEvent(new Event('atplus:catalog-updated'));
        } catch (error) {
          window.atplusToast?.(error.message);
        }
      });
      appendAdminRow(area, product.name, `${product.category} · ${price} · ${state}`, [edit, remove]);
    }
  }

  async function refreshUsers() {
    const response = await api('/api/admin/users');
    const area = document.querySelector('[data-admin-users]');
    area.replaceChildren();
    for (const user of response.users) {
      const nextStatus = user.status === 'active' ? 'disabled' : 'active';
      const button = actionButton(user.status === 'active' ? 'Désactiver' : 'Réactiver', async () => {
        try {
          await api(`/api/admin/users/${user.id}/status`, {
            method: 'PATCH',
            body: { status: nextStatus }
          });
          await refreshUsers();
        } catch (error) {
          window.atplusToast?.(error.message);
        }
      });
      appendAdminRow(area, user.name, `${user.email} · ${user.role} · ${user.status}`, [button]);
    }
  }

  async function refreshComments() {
    const response = await api('/api/admin/comments');
    const area = document.querySelector('[data-admin-comments]');
    area.replaceChildren();
    if (!response.comments.length) {
      const empty = document.createElement('p');
      empty.textContent = 'Aucun commentaire à modérer.';
      area.append(empty);
    }
    for (const comment of response.comments) {
      const remove = actionButton('Supprimer', async () => {
        try {
          await api(`/api/admin/comments/${comment.id}`, { method: 'DELETE' });
          await refreshComments();
          window.dispatchEvent(new Event('atplus:catalog-updated'));
        } catch (error) {
          window.atplusToast?.(error.message);
        }
      });
      appendAdminRow(area, `${comment.author} · ${comment.productName}`, comment.content, [remove]);
    }
  }

  async function refreshAdmin() {
    try {
      await Promise.all([refreshProducts(), refreshUsers(), refreshComments()]);
    } catch (error) {
      window.atplusToast?.(`Impossible de charger l’administration : ${error.message}`);
    }
  }

  document.querySelector('[data-login-form]').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setMessage('[data-login-message]', '');
    try {
      const response = await api('/api/auth/login', {
        method: 'POST',
        body: { email: data.get('email'), password: data.get('password') }
      });
      renderAccount(response.user);
      form.reset();
    } catch (error) {
      setMessage('[data-login-message]', error.message, true);
    }
  });

  document.querySelector('[data-register-form]').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setMessage('[data-register-message]', '');
    try {
      const response = await api('/api/auth/register', {
        method: 'POST',
        body: { name: data.get('name'), email: data.get('email'), password: data.get('password') }
      });
      renderAccount(response.user);
      form.reset();
    } catch (error) {
      setMessage('[data-register-message]', error.message, true);
    }
  });

  document.querySelector('[data-logout]').addEventListener('click', async () => {
    try {
      await api('/api/auth/logout', { method: 'POST' });
      renderAccount(null);
    } catch (error) {
      window.atplusToast?.(error.message);
    }
  });

  changePasswordForm.addEventListener('submit', async event => {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get('password');
    try {
      await api('/api/auth/password', { method: 'POST', body: { password } });
      const response = await api('/api/auth/me');
      renderAccount(response.user);
      setMessage('[data-password-message]', 'Mot de passe mis à jour.');
      event.currentTarget.reset();
    } catch (error) {
      setMessage('[data-password-message]', error.message, true);
    }
  });

  const productForm = document.querySelector('[data-admin-product-form]');
  productForm.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(productForm);
    const priceValue = data.get('price');
    const payload = {
      name: data.get('name'),
      category: data.get('category'),
      description: data.get('description'),
      priceCents: priceValue === '' ? null : Math.round(Number(priceValue) * 100),
      imageUrl: data.get('imageUrl'),
      active: data.get('active') === 'on'
    };
    const id = data.get('id');
    try {
      await api(id ? `/api/admin/products/${encodeURIComponent(id)}` : '/api/admin/products', {
        method: id ? 'PATCH' : 'POST',
        body: payload
      });
      productForm.reset();
      productForm.elements.id.value = '';
      productForm.elements.active.checked = true;
      productForm.querySelector('[data-product-submit]').textContent = 'Ajouter le produit ↗';
      productForm.querySelector('[data-product-cancel]').hidden = true;
      setMessage('[data-product-message]', 'Produit enregistré.');
      await refreshProducts();
      window.dispatchEvent(new Event('atplus:catalog-updated'));
    } catch (error) {
      setMessage('[data-product-message]', error.message, true);
    }
  });

  productForm.querySelector('[data-product-cancel]').addEventListener('click', () => {
    productForm.reset();
    productForm.elements.id.value = '';
    productForm.elements.active.checked = true;
    productForm.querySelector('[data-product-submit]').textContent = 'Ajouter le produit ↗';
    productForm.querySelector('[data-product-cancel]').hidden = true;
  });

  document.querySelector('[data-admin-member-form]').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const response = await api('/api/admin/members', {
        method: 'POST',
        body: { name: data.get('name'), email: data.get('email') }
      });
      setMessage('[data-member-message]', `Compte créé. Mot de passe temporaire (à transmettre une seule fois) : ${response.temporaryPassword}`);
      form.reset();
      await refreshUsers();
    } catch (error) {
      setMessage('[data-member-message]', error.message, true);
    }
  });

  api('/api/auth/me').then(response => renderAccount(response.user)).catch(error => {
    if (error.message !== 'Connexion requise.' && !error.message.includes('Session invalide')) {
      window.atplusToast?.(`Impossible de vérifier la session : ${error.message}`);
    }
    renderAccount(null);
  });
}
