const products = [
  { id: 'ai-kit', name: 'AI & breeding equipment', category: 'AI & Breeding', description: 'Equipment and accessories for artificial insemination work.', image: 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=900&q=82', tag: 'Breeding essentials' },
  { id: 'genetics', name: 'Genetics & semen', category: 'Genetics & Semen', description: 'Conventional and sexed semen options for your breeding plans.', image: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=900&q=82', tag: 'Genetics' },
  { id: 'vet-tools', name: 'Veterinary equipment', category: 'Veterinary Equipment', description: 'Practical veterinary tools for routine farm care.', image: 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=900&q=82', tag: 'Animal health' },
  { id: 'dairy-care', name: 'Dairy farm solutions', category: 'Dairy Farm Solutions', description: 'Hygiene, udder care and farm management supplies.', image: 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=900&q=82', tag: 'Dairy care' },
  { id: 'ln2-tanks', name: 'LN₂ storage tanks', category: 'AI & Breeding', description: 'Ask about tank sizes and accessories for your operation.', image: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=900&q=82', tag: 'Storage' },
  { id: 'insemination', name: 'Insemination accessories', category: 'AI & Breeding', description: 'Browse accessories for artificial insemination procedures.', image: 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=900&q=82', tag: 'Equipment' },
  { id: 'vet-supplies', name: 'Veterinary tools & supplies', category: 'Veterinary Equipment', description: 'Tell us which tools or animal health items you need.', image: 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=900&q=82', tag: 'Farm essentials' },
  { id: 'hygiene', name: 'Udder care & hygiene', category: 'Dairy Farm Solutions', description: 'Explore hygiene supplies for dairy routines.', image: 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=900&q=82', tag: 'Farm hygiene' }
];

const grid = document.querySelector('#product-grid');
const filterButtons = [...document.querySelectorAll('.filter-tab')];
const searchInput = document.querySelector('#search-input');
const searchResults = document.createElement('div');
searchResults.className = 'search-results';
searchResults.id = 'search-results';
searchResults.setAttribute('aria-live', 'polite');
document.querySelector('.search-panel').append(searchResults);
const basketOverlay = document.querySelector('.basket-overlay');
const searchOverlay = document.querySelector('.search-overlay');
const toast = document.querySelector('.toast');
let selectedCategory = 'All';
let searchTerm = '';
let basket = readBasket();
let toastTimer;

function readBasket() {
  try { return JSON.parse(localStorage.getItem('bonnet-enquiry-basket') || '{}'); }
  catch { return {}; }
}

function saveBasket() {
  localStorage.setItem('bonnet-enquiry-basket', JSON.stringify(basket));
  renderBasket();
}

function notify(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

function productCard(product) {
  return `<article class="product-card">
    <div class="product-image"><img src="${product.image}" alt="${product.name}" loading="lazy" /><span class="product-tag">${product.tag}</span></div>
    <div class="product-info"><span class="product-category">${product.category}</span><h3>${product.name}</h3><p>${product.description}</p>
      <div class="product-bottom"><span class="quote-label">Request pricing</span><button class="add-button" data-add="${product.id}" aria-label="Add ${product.name} to enquiry basket" title="Add to enquiry basket">+</button></div>
    </div>
  </article>`;
}

function renderProducts() {
  const sort = document.querySelector('#sort-select').value;
  let filtered = products.filter(product => {
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    const matchesSearch = `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });
  if (sort === 'name') filtered = filtered.toSorted((a, b) => a.name.localeCompare(b.name));
  grid.innerHTML = filtered.length ? filtered.map(productCard).join('') : '<div class="empty-products">No products match that search. Try another term or <a href="#contact">ask our team</a>.</div>';
}

function renderSearchResults() {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) {
    searchResults.innerHTML = '<div class="search-empty">Browse AI & breeding, genetics, veterinary and dairy farm supplies.</div>';
    return;
  }
  const matches = products.filter(product => `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query));
  searchResults.innerHTML = matches.length ? matches.map(product => `<button class="search-result" data-search-product="${product.id}"><span><strong>${product.name}</strong><small>${product.category} · pricing on request</small></span><span aria-hidden="true">→</span></button>`).join('') : '<div class="search-empty">No matching products. Try another term or contact our team.</div>';
}

function renderBasket() {
  const entries = Object.entries(basket).filter(([, quantity]) => quantity > 0);
  const count = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  document.querySelector('.cart-count').textContent = count;
  document.querySelector('.basket-heading-count').textContent = `(${count})`;
  basketOverlay.classList.toggle('empty', entries.length === 0);
  document.querySelector('.basket-items').innerHTML = entries.map(([id, quantity]) => {
    const product = products.find(item => item.id === id);
    if (!product) return '';
    return `<div class="basket-item"><img src="${product.image}" alt="" /><div><h4>${product.name}</h4><small>${product.category} · pricing on request</small><div class="quantity-control"><button data-quantity="${id}" data-change="-1" aria-label="Remove one ${product.name}">−</button><span>${quantity}</span><button data-quantity="${id}" data-change="1" aria-label="Add one ${product.name}">+</button></div></div><button class="remove-item" data-remove="${id}">Remove</button></div>`;
  }).join('');
}

function openOverlay(overlay) {
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
}

function closeOverlay(overlay) {
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  if (![searchOverlay, basketOverlay].some(item => item.classList.contains('open'))) document.body.classList.remove('modal-open');
}

filterButtons.forEach(button => button.addEventListener('click', () => {
  selectedCategory = button.dataset.filter;
  filterButtons.forEach(item => item.classList.toggle('selected', item === button));
  renderProducts();
}));

document.querySelectorAll('[data-category-link]').forEach(link => link.addEventListener('click', () => {
  selectedCategory = link.dataset.categoryLink;
  filterButtons.forEach(button => button.classList.toggle('selected', button.dataset.filter === selectedCategory));
  renderProducts();
}));

document.querySelector('#sort-select').addEventListener('change', renderProducts);
grid.addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (!button) return;
  basket[button.dataset.add] = (basket[button.dataset.add] || 0) + 1;
  saveBasket();
  notify('Added to your enquiry basket');
});

document.querySelector('.cart-button').addEventListener('click', () => { renderBasket(); openOverlay(basketOverlay); });
document.querySelector('.basket-close').addEventListener('click', () => closeOverlay(basketOverlay));
document.querySelector('.search-open').addEventListener('click', () => { renderSearchResults(); openOverlay(searchOverlay); searchInput.focus(); });
document.querySelector('.search-close').addEventListener('click', () => closeOverlay(searchOverlay));
document.querySelector('.continue-shopping').addEventListener('click', () => closeOverlay(basketOverlay));

searchInput.addEventListener('input', () => {
  searchTerm = searchInput.value.trim();
  selectedCategory = 'All';
  filterButtons.forEach(button => button.classList.toggle('selected', button.dataset.filter === 'All'));
  renderProducts();
  renderSearchResults();
});

searchResults.addEventListener('click', event => {
  const result = event.target.closest('[data-search-product]');
  if (!result) return;
  const product = products.find(item => item.id === result.dataset.searchProduct);
  selectedCategory = product.category;
  searchTerm = product.name;
  searchInput.value = product.name;
  filterButtons.forEach(button => button.classList.toggle('selected', button.dataset.filter === selectedCategory));
  renderProducts();
  closeOverlay(searchOverlay);
  document.querySelector('#shop').scrollIntoView({ behavior: 'smooth' });
});

document.querySelector('.basket-items').addEventListener('click', event => {
  const quantityButton = event.target.closest('[data-quantity]');
  const removeButton = event.target.closest('[data-remove]');
  if (removeButton) delete basket[removeButton.dataset.remove];
  if (quantityButton) {
    const id = quantityButton.dataset.quantity;
    basket[id] = (basket[id] || 0) + Number(quantityButton.dataset.change);
    if (basket[id] <= 0) delete basket[id];
  }
  saveBasket();
});

document.querySelector('.basket-enquire').addEventListener('click', () => {
  const names = Object.entries(basket).map(([id, quantity]) => `${products.find(product => product.id === id)?.name} (qty ${quantity})`).join(', ');
  closeOverlay(basketOverlay);
  document.querySelector('#contact-form [name="message"]').value = names ? `I'm interested in: ${names}. Please share pricing and availability.` : '';
  document.querySelector('#contact').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => document.querySelector('#contact-form [name="name"]').focus({ preventScroll: true }), 500);
});

document.querySelector('#contact-form').addEventListener('submit', event => {
  event.preventDefault();
  document.querySelector('.form-status').textContent = 'Preview only: your enquiry has not been sent. Connect a business email or order system to receive enquiries.';
});

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
menuButton.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeOverlay(searchOverlay);
    closeOverlay(basketOverlay);
  }
});
searchOverlay.addEventListener('click', event => { if (event.target === searchOverlay) closeOverlay(searchOverlay); });
basketOverlay.addEventListener('click', event => { if (event.target === basketOverlay) closeOverlay(basketOverlay); });
document.querySelector('#year').textContent = new Date().getFullYear();
renderProducts();
renderBasket();
renderSearchResults();

