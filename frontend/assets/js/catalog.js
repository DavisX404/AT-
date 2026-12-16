const grid = document.querySelector('#product-grid');
const search = document.querySelector('[data-shop-search]');
const sort = document.querySelector('[data-shop-sort]');
const results = document.querySelector('[data-shop-results]');
const pagination = document.querySelector('[data-shop-pagination]');

if (grid && search && sort && results && pagination) {
  const pageSize = 8;
  let page = 1;

  function applyCatalogFilters() {
    const category = document.querySelector('[data-shop-filter].active')?.dataset.shopFilter || 'all';
    const query = search.value.trim().toLocaleLowerCase('fr');
    const products = [...grid.querySelectorAll('[data-product]')];
    const filtered = products.filter(product => {
      const matchesCategory = category === 'all' || product.dataset.category === category;
      const searchable = `${product.dataset.name || ''} ${product.dataset.category || ''} ${product.dataset.description || ''}`
        .toLocaleLowerCase('fr');
      return matchesCategory && searchable.includes(query);
    });

    filtered.sort((left, right) => {
      if (sort.value.startsWith('price')) {
        const leftPrice = left.dataset.price === '' ? Number.POSITIVE_INFINITY : Number(left.dataset.price || 0);
        const rightPrice = right.dataset.price === '' ? Number.POSITIVE_INFINITY : Number(right.dataset.price || 0);
        return sort.value === 'price-asc' ? leftPrice - rightPrice : rightPrice - leftPrice;
      }
      const comparison = (left.dataset.name || '').localeCompare(right.dataset.name || '', 'fr');
      return sort.value === 'name-asc' ? comparison : -comparison;
    });

    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, pageCount);
    const visibleProducts = new Set(filtered.slice((page - 1) * pageSize, page * pageSize));
    products.forEach(product => {
      product.hidden = !visibleProducts.has(product);
      product.classList.toggle('is-hidden', !filtered.includes(product));
    });
    results.textContent = `${filtered.length} article${filtered.length === 1 ? '' : 's'}`;
    renderPagination(pageCount);
  }

  function renderPagination(pageCount) {
    pagination.replaceChildren();
    if (pageCount <= 1) return;
    const previous = document.createElement('button');
    previous.type = 'button';
    previous.textContent = 'Précédent';
    previous.disabled = page === 1;
    previous.addEventListener('click', () => {
      page -= 1;
      applyCatalogFilters();
    });
    pagination.append(previous);
    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = String(pageNumber);
      if (pageNumber === page) button.setAttribute('aria-current', 'page');
      button.addEventListener('click', () => {
        page = pageNumber;
        applyCatalogFilters();
      });
      pagination.append(button);
    }
    const next = document.createElement('button');
    next.type = 'button';
    next.textContent = 'Suivant';
    next.disabled = page === pageCount;
    next.addEventListener('click', () => {
      page += 1;
      applyCatalogFilters();
    });
    pagination.append(next);
  }

  document.querySelectorAll('[data-shop-filter]').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-shop-filter]').forEach(filter => {
        filter.classList.toggle('active', filter === button);
      });
      page = 1;
      applyCatalogFilters();
    });
  });
  search.addEventListener('input', () => {
    page = 1;
    applyCatalogFilters();
  });
  sort.addEventListener('change', () => {
    page = 1;
    applyCatalogFilters();
  });
  window.addEventListener('atplus:catalog-updated', applyCatalogFilters);
  applyCatalogFilters();
}
