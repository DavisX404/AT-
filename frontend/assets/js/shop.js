const productGrid = document.querySelector('#product-grid');
const drawer = document.querySelector('#cart-drawer');
const productModal = document.querySelector('#product-modal');
const productModalContent = document.querySelector('.product-modal-content');
const cartKey = 'atplus_cart_v1';
let cart = [];

try {
  cart = JSON.parse(localStorage.getItem(cartKey) || '[]');
  if (!Array.isArray(cart)) cart = [];
} catch {
  cart = [];
}

const saveCart = () => {
  try {
    localStorage.setItem(cartKey, JSON.stringify(cart));
  } catch {
    window.atplusToast?.('Impossible de conserver le panier dans ce navigateur.');
  }
};

const cartCount = () => cart.reduce((sum, item) => sum + item.qty, 0);

function updateCartCount() {
  document.querySelectorAll('[data-cart-count]').forEach(element => {
    element.textContent = cartCount();
  });
}

function renderCart() {
  const area = document.querySelector('[data-cart-items]');
  if (!area) return;
  area.replaceChildren();
  if (!cart.length) {
    const empty = document.createElement('p');
    empty.className = 'cart-empty';
    empty.textContent = 'Votre panier est encore vide. Laissez-vous inspirer par la collection !';
    area.append(empty);
  } else {
    for (const item of cart) {
      const row = document.createElement('div');
      row.className = 'cart-line';
      const detail = document.createElement('div');
      const name = document.createElement('strong');
      name.textContent = item.name;
      const quantity = document.createElement('small');
      quantity.textContent = `Quantité : ${item.qty} · Prix à confirmer`;
      detail.append(name, quantity);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Retirer';
      remove.addEventListener('click', () => {
        cart = cart.filter(product => product.id !== item.id);
        saveCart();
        renderCart();
      });
      row.append(detail, remove);
      area.append(row);
    }
  }
  updateCartCount();
}

function openDrawer() {
  drawer?.classList.add('open');
  drawer?.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  drawer?.classList.remove('open');
  drawer?.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function addToCart(id, name) {
  const item = cart.find(product => product.id === id);
  if (item) item.qty += 1;
  else cart.push({ id, name, qty: 1 });
  saveCart();
  renderCart();
  window.atplusToast?.('Article ajouté à votre sélection.');
}

function appendProductDetail(label, value, parent) {
  const row = document.createElement('div');
  const strong = document.createElement('strong');
  strong.textContent = `${label} : `;
  row.append(strong, document.createTextNode(value || 'Non précisé'));
  parent.append(row);
}

function openProductModal(card) {
  if (!productModal || !productModalContent) return;
  const name = card.dataset.name || 'Article AT+';
  const info = document.createElement('div');
  info.className = 'product-modal-info';
  const title = document.createElement('h2');
  title.id = 'product-modal-title';
  title.textContent = name;
  const description = document.createElement('p');
  description.className = 'product-modal-desc';
  description.textContent = card.dataset.description || '';
  const metadata = document.createElement('div');
  metadata.className = 'product-modal-meta';
  appendProductDetail('Dimensions', card.dataset.dimensions, metadata);
  appendProductDetail('Matériaux', card.dataset.material, metadata);
  appendProductDetail('Disponibilité', card.dataset.stock, metadata);
  appendProductDetail('Origine', card.dataset.origin, metadata);
  const actions = document.createElement('div');
  actions.className = 'product-modal-actions';
  const addButton = document.createElement('button');
  addButton.type = 'button';
  addButton.className = 'btn btn-primary';
  addButton.dataset.addToCart = '';
  addButton.dataset.id = card.dataset.id || '';
  addButton.dataset.name = name;
  addButton.append(document.createTextNode('Ajouter à ma sélection '));
  const arrow = document.createElement('span');
  arrow.textContent = '↗';
  addButton.append(arrow);
  const contact = document.createElement('a');
  contact.href = 'contact.html';
  contact.className = 'btn btn-outline';
  contact.textContent = 'Demander plus d’informations';
  actions.append(addButton, contact);
  info.append(title, description, metadata, actions);

  const imageArea = document.createElement('div');
  imageArea.className = 'product-modal-image';
  const image = document.createElement('img');
  image.src = card.querySelector('.product-image img')?.src || '';
  image.alt = name;
  const category = document.createElement('span');
  category.className = 'product-category';
  category.textContent = card.querySelector('.product-category')?.textContent || '';
  imageArea.append(image, category);

  const grid = document.createElement('div');
  grid.className = 'product-modal-grid';
  grid.append(imageArea, info);
  const contents = [grid];
  if (card.dataset.apiProduct) {
    const commentPanel = document.createElement('div');
    commentPanel.className = 'comment-panel';
    commentPanel.dataset.productComments = '';
    commentPanel.dataset.productId = card.dataset.id || '';
    const loading = document.createElement('p');
    loading.textContent = 'Chargement des commentaires…';
    commentPanel.append(loading);
    contents.push(commentPanel);
  }
  productModalContent.replaceChildren(...contents);
  productModal.classList.add('open');
  productModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  if (card.dataset.apiProduct) {
    window.dispatchEvent(new CustomEvent('atplus:product-detail-open', {
      detail: { productId: card.dataset.id || '' }
    }));
  }
}

function closeProductModal() {
  if (!productModal) return;
  productModal.classList.remove('open');
  productModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.querySelector('[data-cart-open]')?.addEventListener('click', openDrawer);
document.querySelectorAll('[data-cart-close]').forEach(element => element.addEventListener('click', closeDrawer));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeDrawer();
    closeProductModal();
  }
});

productGrid?.addEventListener('click', event => {
  const addButton = event.target.closest('[data-add-to-cart]');
  if (addButton) {
    const card = addButton.closest('[data-product]');
    if (card) addToCart(card.dataset.id, card.dataset.name);
    return;
  }
  const detailButton = event.target.closest('[data-product-detail]');
  if (detailButton) {
    const card = detailButton.closest('[data-product]');
    if (card) openProductModal(card);
  }
});

productModalContent?.addEventListener('click', event => {
  const button = event.target.closest('[data-add-to-cart]');
  if (!button) return;
  addToCart(button.dataset.id, button.dataset.name);
  closeProductModal();
});

document.querySelector('[data-cart-checkout]')?.addEventListener('click', () => {
  if (!cart.length) {
    window.atplusToast?.('Ajoutez d’abord un article à votre sélection.');
    return;
  }
  const details = cart.map(item => `- ${item.name} (quantité : ${item.qty})`).join('\n');
  const subject = encodeURIComponent('AT+ Shop — Demande de réservation');
  const body = encodeURIComponent(`Bonjour,\n\nJe souhaite obtenir des informations et réserver les articles suivants :\n${details}\n\nMerci de me confirmer les prix et disponibilités.\n\nNom :\nTéléphone :\n\nEnvoyé depuis le site AT+.`);
  window.location.href = `mailto:toujoursplus1000@gmail.com?subject=${subject}&body=${body}`;
  window.atplusToast?.('Votre demande est prête dans votre messagerie.');
});

renderCart();
