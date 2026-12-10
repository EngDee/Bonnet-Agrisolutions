"use strict";
(() => {
    if (document.body.dataset.page !== 'home')
        return;
    const { products, escapeHtml } = BonnetStore;
    const required = (selector) => {
        const element = document.querySelector(selector);
        if (!element)
            throw new Error(`Required storefront element is missing: ${selector}`);
        return element;
    };
    const grid = required('#product-grid');
    const filterButtons = [...document.querySelectorAll('.filter-tab')];
    const searchInput = required('#search-input');
    const searchResults = document.createElement('div');
    searchResults.className = 'search-results';
    searchResults.id = 'search-results';
    searchResults.setAttribute('aria-live', 'polite');
    required('.search-panel').append(searchResults);
    const basketOverlay = required('.basket-overlay');
    const searchOverlay = required('.search-overlay');
    const basketItems = required('.basket-items');
    const toast = required('.toast');
    const contactForm = required('#contact-form');
    const basketStorageKey = 'bonnet-enquiry-basket';
    let selectedCategory = 'All';
    let searchTerm = '';
    let basket = readBasket();
    let toastTimer = 0;
    let lastFocusedElement = null;
    function readBasket() {
        try {
            const stored = JSON.parse(localStorage.getItem(basketStorageKey) ?? '{}');
            if (!stored || typeof stored !== 'object' || Array.isArray(stored))
                return {};
            const validIds = new Set([...products.map(product => product.id), ...BonnetCms.getPublicProductIds()]);
            return Object.fromEntries(Object.entries(stored)
                .filter(([id, quantity]) => validIds.has(id) && Number.isInteger(quantity) && Number(quantity) > 0)
                .map(([id, quantity]) => [id, Math.min(Number(quantity), 99)]));
        }
        catch {
            return {};
        }
    }
    function saveBasket() {
        try {
            localStorage.setItem(basketStorageKey, JSON.stringify(basket));
        }
        catch {
            notify('Your browser could not save this basket for later.');
        }
        renderBasket();
    }
    function notify(message) {
        toast.textContent = message;
        toast.classList.add('show');
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2400);
    }
    function productCard(product) {
        const name = escapeHtml(product.name);
        return `<article class="product-card">
      <div class="product-image"><img src="${escapeHtml(product.image)}" alt="${name}" loading="lazy" /><span class="product-tag">${escapeHtml(product.tag)}</span></div>
    <div class="product-info"><span class="product-category">${escapeHtml(product.category)}</span><h3><a href="product.html?id=${encodeURIComponent(product.id)}">${name}</a></h3><p>${escapeHtml(product.description)}</p>
        <div class="product-bottom"><span class="quote-label">Request pricing</span><button class="add-button" data-add="${escapeHtml(product.id)}" aria-label="Add ${name} to enquiry basket" title="Add to enquiry basket">+</button></div>
      </div>
    </article>`;
    }
    function renderProducts() {
        const sort = required('#sort-select').value;
        const query = searchTerm.toLocaleLowerCase();
        let filtered = products.filter(product => {
            const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
            const searchable = `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase();
            return matchesCategory && searchable.includes(query);
        });
        if (sort === 'name')
            filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
        grid.innerHTML = filtered.length
            ? filtered.map(productCard).join('')
            : '<div class="empty-products">No products match that search. Try another term or <a href="#contact">ask our team</a>.</div>';
    }
    function renderSearchResults() {
        const query = searchInput.value.trim().toLocaleLowerCase();
        if (!query) {
            searchResults.innerHTML = '<div class="search-empty">Browse AI &amp; breeding, genetics, veterinary and dairy farm supplies.</div>';
            return;
        }
        const matches = products.filter(product => `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase().includes(query));
        searchResults.innerHTML = matches.length
            ? matches.map(product => `<button class="search-result" data-search-product="${escapeHtml(product.id)}"><span><strong>${escapeHtml(product.name)}</strong><small>${escapeHtml(product.category)} · pricing on request</small></span><span aria-hidden="true">→</span></button>`).join('')
            : '<div class="search-empty">No matching products. Try another term or contact our team.</div>';
    }
    function renderBasket() {
        const entries = Object.entries(basket).filter(([, quantity]) => quantity > 0);
        const count = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
        required('.cart-count').textContent = String(count);
        required('.cart-button').setAttribute('aria-label', `Open enquiry basket, ${count} ${count === 1 ? 'item' : 'items'}`);
        required('.basket-heading-count').textContent = `(${count})`;
        basketOverlay.classList.toggle('empty', entries.length === 0);
        basketItems.innerHTML = entries.map(([id, quantity]) => {
            const product = products.find(item => item.id === id);
            if (!product)
                return '';
            const name = escapeHtml(product.name);
            return `<div class="basket-item"><img src="${escapeHtml(product.image)}" alt="" /><div><h4>${name}</h4><small>${escapeHtml(product.category)} · pricing on request</small><div class="quantity-control"><button data-quantity="${id}" data-change="-1" aria-label="Remove one ${name}">−</button><span>${quantity}</span><button data-quantity="${id}" data-change="1" aria-label="Add one ${name}">+</button></div></div><button class="remove-item" data-remove="${id}" aria-label="Remove ${name} from basket">Remove</button></div>`;
        }).join('');
    }
    function openOverlay(overlay) {
        lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        overlay.classList.add('open');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        overlay.querySelector('button, input, select, textarea, a[href]')?.focus();
    }
    function closeOverlay(overlay) {
        if (!overlay.classList.contains('open'))
            return;
        overlay.classList.remove('open');
        overlay.setAttribute('aria-hidden', 'true');
        if (![searchOverlay, basketOverlay].some(item => item.classList.contains('open'))) {
            document.body.classList.remove('modal-open');
            lastFocusedElement?.focus();
            lastFocusedElement = null;
        }
    }
    function setSelectedCategory(category) {
        selectedCategory = category;
        filterButtons.forEach(button => {
            const selected = button.dataset.filter === category;
            button.classList.toggle('selected', selected);
            button.setAttribute('aria-pressed', String(selected));
        });
        renderProducts();
    }
    filterButtons.forEach(button => button.addEventListener('click', () => {
        const category = button.dataset.filter;
        if (category === 'All' || (category !== undefined && BonnetStore.categories.includes(category)))
            setSelectedCategory(category);
    }));
    document.querySelectorAll('[data-category-link]').forEach(link => link.addEventListener('click', () => {
        const category = link.dataset.categoryLink;
        if (category && BonnetStore.categories.includes(category))
            setSelectedCategory(category);
    }));
    required('#sort-select').addEventListener('change', renderProducts);
    grid.addEventListener('click', event => {
        if (!(event.target instanceof Element))
            return;
        const button = event.target.closest('[data-add]');
        const id = button?.dataset.add;
        if (!id || !products.some(product => product.id === id))
            return;
        if ((basket[id] ?? 0) >= 99)
            return notify('You can add up to 99 of each item.');
        basket[id] = (basket[id] ?? 0) + 1;
        saveBasket();
        notify('Added to your enquiry basket');
    });
    required('.basket-close').addEventListener('click', () => closeOverlay(basketOverlay));
    required('.search-close').addEventListener('click', () => closeOverlay(searchOverlay));
    required('.continue-shopping').addEventListener('click', () => closeOverlay(basketOverlay));
    searchInput.addEventListener('input', () => {
        searchTerm = searchInput.value.trim();
        setSelectedCategory('All');
        renderSearchResults();
    });
    searchResults.addEventListener('click', event => {
        if (!(event.target instanceof Element))
            return;
        const result = event.target.closest('[data-search-product]');
        const product = products.find(item => item.id === result?.dataset.searchProduct);
        if (!product)
            return;
        searchTerm = product.name;
        searchInput.value = product.name;
        setSelectedCategory(product.category);
        closeOverlay(searchOverlay);
        required('#shop').scrollIntoView({ behavior: 'smooth' });
    });
    basketItems.addEventListener('click', event => {
        if (!(event.target instanceof Element))
            return;
        const quantityButton = event.target.closest('[data-quantity]');
        const removeButton = event.target.closest('[data-remove]');
        if (removeButton?.dataset.remove)
            delete basket[removeButton.dataset.remove];
        if (quantityButton?.dataset.quantity) {
            const id = quantityButton.dataset.quantity;
            const change = Number(quantityButton.dataset.change);
            const nextQuantity = (basket[id] ?? 0) + change;
            if (nextQuantity <= 0)
                delete basket[id];
            else
                basket[id] = Math.min(nextQuantity, 99);
        }
        saveBasket();
    });
    required('.basket-enquire').addEventListener('click', () => {
        const names = Object.entries(basket).map(([id, quantity]) => {
            const product = products.find(item => item.id === id);
            return product ? `${product.name} (qty ${quantity})` : '';
        }).filter(Boolean).join(', ');
        closeOverlay(basketOverlay);
        required('#contact-form [name="message"]').value = names
            ? `I'm interested in: ${names}. Please share pricing and availability.`
            : '';
        required('#contact').scrollIntoView({ behavior: 'smooth' });
        window.setTimeout(() => required('#contact-form [name="name"]').focus({ preventScroll: true }), 500);
    });
    contactForm.addEventListener('submit', event => {
        event.preventDefault();
        required('.form-status').textContent = 'Preview only: your enquiry has not been sent. Connect a business email or order system to receive enquiries.';
    });
    const menuButton = required('.menu-toggle');
    const nav = required('.main-nav');
    menuButton.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('open');
        menuButton.setAttribute('aria-expanded', String(isOpen));
        menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
        nav.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Open navigation');
    }));
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closeOverlay(searchOverlay);
            closeOverlay(basketOverlay);
        }
    });
    searchOverlay.addEventListener('click', event => { if (event.target === searchOverlay)
        closeOverlay(searchOverlay); });
    basketOverlay.addEventListener('click', event => { if (event.target === basketOverlay)
        closeOverlay(basketOverlay); });
    required('#year').textContent = String(new Date().getFullYear());
    renderProducts();
    renderBasket();
    renderSearchResults();
    BonnetCms.applyHomeCopy();
    void BonnetCms.getPublicProducts().then(localProducts => {
        products.splice(0, products.length, ...localProducts);
        renderProducts();
        renderBasket();
    });
})();

