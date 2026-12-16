const config = window.ATPLUS_CONFIG;
const productGrid = document.querySelector('#product-grid');

if (config?.authEnabled && productGrid) {
  const api = async (path, options = {}) => {
    const response = await fetch(`${config.apiBase || ''}${path}`, {
      ...options,
      credentials: 'same-origin',
      headers: {
        ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...options.headers
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body)
    });
    const data = response.status === 204 ? null : await response.json();
    if (!response.ok) {
      const error = new Error(data?.error || `La requête a échoué (${response.status}).`);
      error.status = response.status;
      throw error;
    }
    return data;
  };

  const createText = (tag, className, value) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = value;
    return element;
  };

  function productCard(product) {
    const card = document.createElement('article');
    card.className = 'product-card is-visible';
    card.dataset.product = '';
    card.dataset.apiProduct = 'true';
    card.dataset.id = product.id;
    card.dataset.category = product.category;
    card.dataset.name = product.name;
    card.dataset.description = product.description;
    card.dataset.stock = product.active ? 'Disponible sur demande' : 'Indisponible';
    card.dataset.price = product.priceCents === null ? '' : String(product.priceCents);

    const imageArea = document.createElement('div');
    imageArea.className = 'product-image';
    const image = document.createElement('img');
    image.src = product.imageUrl || 'assets/img/logo-atplus.webp';
    image.alt = product.name;
    image.loading = 'lazy';
    imageArea.append(image, createText('span', 'product-category', product.category.toUpperCase()));

    const addButton = document.createElement('button');
    addButton.type = 'button';
    addButton.className = 'product-add';
    addButton.dataset.addToCart = '';
    addButton.setAttribute('aria-label', `Ajouter ${product.name} à la sélection`);
    addButton.textContent = '+';
    const detail = document.createElement('button');
    detail.type = 'button';
    detail.className = 'product-detail';
    detail.dataset.productDetail = '';
    detail.setAttribute('aria-label', `Voir les détails de ${product.name}`);
    detail.textContent = '✦';
    imageArea.append(addButton, detail);

    const info = document.createElement('div');
    info.className = 'product-info';
    const text = document.createElement('div');
    text.append(createText('h3', '', product.name), createText('p', '', product.category));
    const price = product.priceCents === null
      ? 'Sur devis'
      : new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(product.priceCents / 100);
    info.append(text, createText('span', 'product-price', price));
    card.append(imageArea, info);
    return card;
  }

  async function loadCatalog() {
    try {
      const { products } = await api('/api/products');
      if (!products.length && productGrid.querySelector('[data-product]:not([data-api-product])')) {
        window.dispatchEvent(new Event('atplus:catalog-updated'));
        return;
      }
      productGrid.replaceChildren();
      if (!products.length) {
        productGrid.append(createText('p', 'small-note', 'Aucun article n’est actuellement publié par l’association.'));
      } else {
        products.forEach(product => productGrid.append(productCard(product)));
      }
      window.dispatchEvent(new Event('atplus:catalog-updated'));
    } catch (error) {
      const notice = createText('p', 'small-note', `Le catalogue n’a pas pu être chargé : ${error.message}`);
      if (productGrid.querySelector('[data-product]')) productGrid.append(notice);
      else productGrid.replaceChildren(notice);
    }
  }

  function renderComments(panel, comments) {
    panel.replaceChildren();
    const heading = createText('h3', '', 'Commentaires');
    const list = document.createElement('div');
    list.className = 'comment-list';
    if (!comments.length) list.append(createText('p', '', 'Aucun commentaire pour le moment.'));
    for (const comment of comments) {
      const card = document.createElement('article');
      card.className = 'comment-card';
      const author = document.createElement('strong');
      author.textContent = comment.author;
      const content = createText('p', '', comment.content);
      const date = createText('small', '', new Date(comment.createdAt).toLocaleDateString('fr-FR'));
      card.append(author, content, date);
      const user = window.atplusCurrentUser;
      if (user && (user.id === comment.userId || user.role === 'admin')) {
        const actions = document.createElement('div');
        actions.className = 'comment-actions';
        if (user.id === comment.userId) {
          const edit = createText('button', 'btn btn-outline', 'Modifier');
          edit.type = 'button';
          edit.addEventListener('click', () => {
            const form = document.createElement('form');
            form.className = 'comment-edit-form';
            const input = document.createElement('textarea');
            input.name = 'content';
            input.maxLength = 2000;
            input.required = true;
            input.value = comment.content;
            const save = createText('button', 'btn btn-primary', 'Enregistrer');
            save.type = 'submit';
            form.append(input, save);
            card.replaceChildren(author, form, date);
            form.addEventListener('submit', async event => {
              event.preventDefault();
              try {
                await api(`/api/comments/${comment.id}`, {
                  method: 'PATCH',
                  body: { content: input.value }
                });
                await loadComments(panel);
              } catch (error) {
                input.setCustomValidity(error.message);
                input.reportValidity();
              }
            });
          });
          actions.append(edit);
        }
        const remove = createText('button', 'btn btn-outline', 'Supprimer');
        remove.type = 'button';
        remove.addEventListener('click', async () => {
          try {
            await api(`/api/comments/${comment.id}`, { method: 'DELETE' });
            await loadComments(panel);
          } catch (error) {
            window.atplusToast?.(error.message);
          }
        });
        actions.append(remove);
        card.append(actions);
      }
      list.append(card);
    }
    panel.append(heading, list);

    if (!window.atplusCurrentUser) {
      const prompt = document.createElement('p');
      prompt.append(document.createTextNode('Connectez-vous pour commenter. '));
      const link = createText('a', '', 'Accéder à l’espace membres');
      link.href = 'membres.html';
      prompt.append(link);
      panel.append(prompt);
      return;
    }
    if (window.atplusCurrentUser.mustChangePassword) {
      panel.append(createText('p', '', 'Modifiez votre mot de passe dans votre espace membre avant de commenter.'));
      return;
    }
    const form = document.createElement('form');
    form.className = 'comment-form';
    const field = document.createElement('textarea');
    field.name = 'content';
    field.maxLength = 2000;
    field.required = true;
    field.placeholder = 'Votre commentaire';
    const submit = createText('button', 'btn btn-primary', 'Publier');
    submit.type = 'submit';
    form.append(field, submit);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      try {
        await api(`/api/products/${encodeURIComponent(panel.dataset.productId)}/comments`, {
          method: 'POST',
          body: { content: field.value }
        });
        await loadComments(panel);
      } catch (error) {
        window.atplusToast?.(error.message);
      }
    });
    panel.append(form);
  }

  async function loadComments(panel) {
    try {
      if (window.atplusCurrentUser === undefined) {
        try {
          window.atplusCurrentUser = (await api('/api/auth/me')).user;
        } catch (error) {
          if (error.status === 401) window.atplusCurrentUser = null;
          else throw error;
        }
      }
      const { comments } = await api(`/api/products/${encodeURIComponent(panel.dataset.productId)}/comments`);
      renderComments(panel, comments);
    } catch (error) {
      panel.replaceChildren(createText('p', '', `Commentaires indisponibles : ${error.message}`));
    }
  }

  window.addEventListener('atplus:product-detail-open', event => {
    const panel = document.querySelector('[data-product-comments]');
    if (panel && panel.dataset.productId === event.detail.productId) loadComments(panel);
  });
  window.addEventListener('atplus:auth-changed', () => {
    const panel = document.querySelector('[data-product-comments]');
    if (panel) loadComments(panel);
  });
  window.addEventListener('atplus:catalog-updated', loadCatalog);
  loadCatalog();
}
