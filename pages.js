"use strict";
(() => {
    const root = document.querySelector('#page-root');
    const pageName = document.body.dataset.page;
    if (!root || !pageName)
        return;
    const categories = [
        { page: 'ai-breeding', title: 'AI & breeding equipment', copyKey: 'aiBreedingDescription', category: 'AI & Breeding' },
        { page: 'genetics-semen', title: 'Genetics & semen', copyKey: 'geneticsDescription', category: 'Genetics & Semen' },
        { page: 'veterinary-supplies', title: 'Veterinary supplies', copyKey: 'veterinaryDescription', category: 'Veterinary Equipment' },
        { page: 'dairy-solutions', title: 'Dairy farm solutions', copyKey: 'dairyDescription', category: 'Dairy Farm Solutions' }
    ];
    function esc(value) { return BonnetStore.escapeHtml(value); }
    function anchor(href, label, className = 'button button-green') {
        return `<a class="${className}" href="${href}">${label}</a>`;
    }
    function header() {
        const count = Object.values(readBasket()).reduce((sum, quantity) => sum + quantity, 0);
        return `<div class="announcement"><span class="announcement-dot"></span>${esc(BonnetCms.getSiteCopy().announcement)} <span>·</span> <a href="contact.html">Talk to our team ↗</a></div>
      <header class="site-header page-site-header">
        <a class="brand" href="index.html" aria-label="Bonnet Agrisolutions Limited home"><span class="brand-mark" aria-hidden="true">✳</span><span class="brand-copy"><strong>bonnet</strong><small>AGRISOLUTIONS LIMITED</small></span></a>
        <button class="menu-toggle" aria-label="Open navigation" aria-expanded="false"><span></span><span></span><span></span></button>
        <nav class="main-nav" aria-label="Main navigation"><a class="nav-link" href="index.html">Home</a><a class="nav-link" href="shop.html">Shop</a><a class="nav-link" href="solutions.html">Solutions</a><a class="nav-link" href="about.html">About us</a><a class="nav-link" href="delivery.html">Delivery</a><a class="nav-link" href="contact.html">Contact</a></nav>
        <div class="header-actions"><a class="icon-button" aria-label="Search products" href="search.html">⌕</a><a class="cart-button" aria-label="Open enquiry basket" href="cart.html">Enquiry basket <b class="cart-count">${count}</b></a><a class="account-link" href="sign-in.html">Account</a></div>
      </header>`;
    }
    function footer() {
        return `<footer class="site-footer page-footer"><div class="footer-main"><a class="brand footer-brand" href="index.html"><span class="brand-mark" aria-hidden="true">✳</span><span class="brand-copy"><strong>bonnet</strong><small>AGRISOLUTIONS LIMITED</small></span></a><p>Practical solutions for the people who keep us growing.</p><div class="footer-links"><div><small>SHOP</small><a href="shop.html">All products</a><a href="solutions.html">Farm solutions</a><a href="delivery.html">Delivery information</a></div><div><small>YOUR WORKSPACE</small><a href="sign-in.html?role=buyer">Buyer account</a><a href="seller-apply.html">Seller workspace</a><a href="sign-in.html?role=admin">Admin CMS</a></div><div><small>SUPPORT</small><a href="about.html">About us</a><a href="support.html">Product support</a><a href="contact.html">Contact our team</a></div></div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} Bonnet Agrisolutions Limited</span><span>Farm focused · Kenya wide</span><a href="index.html">Home</a></div></footer>`;
    }
    function frame(view) {
        return `${header()}<main class="page-main"><section class="page-hero"><div class="eyebrow"><span class="eyebrow-line"></span>${esc(view.eyebrow)}</div><h1>${esc(view.title)}</h1><p>${esc(view.intro)}</p></section>${view.content}</main>${footer()}<div class="toast" role="status" aria-live="polite"></div>`;
    }
    function productCard(product) {
        const name = esc(product.name);
        return `<article class="product-card"><a class="page-product-link" href="product.html?id=${encodeURIComponent(product.id)}"><div class="product-image"><img src="${esc(product.image)}" alt="${name}" loading="lazy"><span class="product-tag">${esc(product.tag)}</span></div><div class="product-info"><span class="product-category">${esc(product.category)}</span><h2>${name}</h2><p>${esc(product.description)}</p></div></a><div class="product-bottom"><span class="quote-label">Request pricing</span><button class="add-button" type="button" data-page-add="${esc(product.id)}" aria-label="Add ${name} to enquiry basket">+</button></div></article>`;
    }
    function productGrid(products) {
        return products.length
            ? `<div class="product-grid page-product-grid">${products.map(productCard).join('')}</div>`
            : '<div class="page-empty"><h2>No products are listed here yet</h2><p>Contact our team and we can help you find the right option.</p><a class="button button-green" href="contact.html">Ask about this category</a></div>';
    }
    function categoryTiles(copy) {
        return `<div class="page-category-grid">${categories.map((item, index) => `<a class="page-category-card" href="${item.page}.html"><span class="category-number">0${index + 1} / 04</span><span class="category-icon">✳</span><h2>${esc(item.title)}</h2><p>${esc(copy[item.copyKey])}</p><span class="text-link dark-link">Explore category ↗</span></a>`).join('')}</div>`;
    }
    function shopControls(products) {
        return `<section class="shop-browser"><div class="page-shop-controls"><nav class="page-filter-links" aria-label="Product categories"><a class="selected" href="shop.html" aria-current="page">All products</a>${categories.map(item => `<a href="${item.page}.html">${esc(item.title)}</a>`).join('')}</nav><label class="page-sort-label">Sort by<select id="shop-sort"><option value="featured">Featured</option><option value="name">Name A–Z</option><option value="category">Category</option></select></label></div><div id="shop-results">${productGrid(products)}</div></section>`;
    }
    function textField(label, name, value = '', type = 'text', required = true) {
        return `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${required ? 'required' : ''}></label>`;
    }
    function storageBasket() {
        try {
            const value = JSON.parse(localStorage.getItem('bonnet-enquiry-basket') ?? '{}');
            if (!value || typeof value !== 'object' || Array.isArray(value))
                return {};
            return Object.fromEntries(Object.entries(value).filter(([, quantity]) => Number.isInteger(quantity) && Number(quantity) > 0).map(([id, quantity]) => [id, Math.min(Number(quantity), 99)]));
        }
        catch {
            return {};
        }
    }
    function readBasket() { return storageBasket(); }
    async function getCopy() { return BonnetCms.getSiteCopy(); }
    async function render() {
        const products = await BonnetCms.getPublicProducts();
        const siteCopy = BonnetCms.getSiteCopy();
        const category = categories.find(item => item.page === pageName);
        let view;
        if (pageName === 'shop') {
            view = { eyebrow: 'THE FARM SHOP', title: 'Find the right kit for your farm.', intro: siteCopy.shopIntro, content: shopControls(products) };
        }
        else if (pageName === 'solutions') {
            view = { eyebrow: 'WHAT YOUR FARM NEEDS', title: 'Solutions for every stage of the journey.', intro: siteCopy.solutionsIntro, content: categoryTiles(siteCopy) };
        }
        else if (category) {
            const matches = products.filter(product => product.category === category.category);
            view = { eyebrow: 'FARM SHOP · CATEGORY', title: category.title, intro: siteCopy[category.copyKey], content: productGrid(matches) };
        }
        else if (pageName === 'product') {
            const product = products.find(item => item.id === new URLSearchParams(location.search).get('id'));
            if (!product)
                view = { eyebrow: 'PRODUCT DETAILS', title: 'We could not find that product.', intro: 'Browse the shop to view available products.', content: anchor('shop.html', 'Browse products') };
            else
                view = { eyebrow: esc(product.category), title: product.name, intro: product.description, content: `<section class="product-detail"><img src="${esc(product.image)}" alt="${esc(product.name)}"><div><span class="product-tag-static">${esc(product.tag)}</span><h2>${esc(product.name)}</h2><p>${esc(product.description)}</p><p class="quote-label">Pricing and availability on request</p><button class="button button-green" type="button" data-page-add="${esc(product.id)}">Add to enquiry basket →</button><a class="text-link dark-link" href="${(categories.find(item => item.category === product.category)?.page ?? 'shop')}.html">More in ${esc(product.category)} ↗</a></div></section>` };
        }
        else if (pageName === 'about') {
            const copy = await getCopy();
            view = { eyebrow: 'A PARTNER IN YOUR PROGRESS', title: 'For the people who keep us growing.', intro: copy.aboutStory, content: `<section class="page-feature"><h2>Farming is built on practical decisions.</h2><p>Bonnet Agrisolutions Limited brings together products for breeding, animal health and dairy care. Our team can help you explore the options for your farm.</p>${anchor('contact.html', 'Talk with our team')}</section>` };
        }
        else if (pageName === 'delivery') {
            const copy = await getCopy();
            view = { eyebrow: 'FROM OUR TEAM TO YOUR FARM', title: 'Delivery information', intro: copy.deliveryDescription, content: `<section class="page-feature"><h2>Check delivery for your location</h2><p>Share your county and the items you need. We will confirm the available delivery arrangement, cost and timing with you.</p>${anchor('contact.html', 'Ask about delivery')}</section>` };
        }
        else if (pageName === 'contact') {
            view = { eyebrow: 'LET’S TALK FARMING', title: 'How can we help you grow?', intro: siteCopy.contactIntro, content: enquiryForm(false, products) };
        }
        else if (pageName === 'support') {
            view = { eyebrow: 'PRODUCT SUPPORT', title: 'Help choosing the right farm supplies.', intro: siteCopy.supportIntro, content: `<section class="page-feature"><h2>Share your question with us</h2><p>We can help with product information, category guidance and delivery questions. Product specifications are confirmed before purchase.</p>${anchor('contact.html', 'Contact product support')}</section>` };
        }
        else if (pageName === 'search') {
            view = { eyebrow: 'FIND WHAT YOU NEED', title: 'Search the farm shop', intro: 'Search products by name, category or description.', content: `<section class="page-search"><label for="page-search-input">Search products</label><input id="page-search-input" type="search" placeholder="Try breeding equipment or dairy care"><div id="page-search-results">${productGrid(products)}</div></section>` };
        }
        else if (pageName === 'cart') {
            view = { eyebrow: 'YOUR SHORTLIST', title: 'Enquiry basket', intro: 'Review the products you are interested in. There is no payment at this stage; pricing and availability are confirmed by the team.', content: `<section id="page-cart-items"></section>` };
        }
        else if (pageName === 'enquiry') {
            view = { eyebrow: 'YOUR PRODUCT SHORTLIST', title: 'Prepare your enquiry', intro: 'Share your contact details and product list. This local preview does not transmit your information.', content: enquiryForm(true, products) };
        }
        else if (pageName === 'sign-in') {
            view = renderSignIn();
        }
        else if (pageName === 'buyer-dashboard') {
            view = renderBuyerDashboard();
        }
        else if (pageName === 'seller-dashboard') {
            view = await renderSellerDashboard();
        }
        else if (pageName === 'admin-cms') {
            view = await renderAdminCms();
        }
        else if (pageName === 'seller-apply') {
            view = { eyebrow: 'SELL WITH BONNET', title: 'Manage your product listings.', intro: 'The local preview lets you try seller tools in this browser. Seller approval and secure accounts will be connected in Lovable.', content: `<section class="cms-panel"><p class="local-mode-notice">${esc(BonnetCms.localModeNotice)}</p><h2>Seller tools</h2><p>Local sellers can add product details and upload product images from the seller workspace.</p>${anchor('sign-in.html?role=seller', 'Open seller preview')}</section>` };
        }
        else {
            view = { eyebrow: 'BONNET AGRISOLUTIONS', title: 'Page not found', intro: 'The page you requested is not available.', content: anchor('shop.html', 'Browse the shop') };
        }
        root.innerHTML = frame(view);
        root.setAttribute('aria-busy', 'false');
        if (pageName === 'cart')
            await renderCart(products);
        bindPageEvents();
    }
    function enquiryForm(includeBasket = false, products = BonnetStore.products) {
        return `<form class="page-form" id="page-enquiry-form">${textField('Your name', 'name')}${textField('Email or phone', 'contact', '', 'text')}<label>What are you looking for?<select name="interest" required><option value="" disabled selected>Select a category</option>${BonnetStore.categories.map(value => `<option>${esc(value)}</option>`).join('')}<option>Something else</option></select></label><label>Your message<textarea name="message" rows="5" placeholder="Tell us what you need..." required>${includeBasket ? esc(Object.entries(readBasket()).map(([id, qty]) => `${products.find(product => product.id === id)?.name ?? id} (qty ${qty})`).join(', ')) : ''}</textarea></label><button class="button button-green" type="submit">Prepare enquiry →</button><p class="form-disclaimer">Preview only: nothing is sent or stored. Enquiries will be connected to the business system in a future setup step.</p><p class="form-status" role="status" aria-live="polite"></p></form>`;
    }
    function renderSignIn() {
        const role = new URLSearchParams(location.search).get('role');
        const roles = [
            { id: 'buyer', title: 'Buyer workspace', description: 'Manage a local profile and enquiry attachments.', href: 'buyer-dashboard.html' },
            { id: 'seller', title: 'Seller workspace', description: 'Create and manage your local product listings.', href: 'seller-dashboard.html' },
            { id: 'admin', title: 'Admin content manager', description: 'Edit local site copy and manage the product catalogue.', href: 'admin-cms.html' }
        ];
        const selected = roles.find(item => item.id === role);
        return {
            eyebrow: 'YOUR BONNET WORKSPACE',
            title: selected ? `Open ${selected.title.toLowerCase()}` : 'Choose your workspace',
            intro: 'This local preview uses a role selector instead of secure sign-in. Do not enter a real password or private customer data.',
            content: `<section class="local-login"><p class="local-mode-notice">${esc(BonnetCms.localModeNotice)}</p>${selected ? `<form class="page-form" id="local-role-form"><label>Your display name<input name="displayName" maxlength="80" placeholder="Enter a preview name" required></label><button class="button button-green" type="submit" data-role="${selected.id}">Continue to ${selected.title} →</button></form>` : `<div class="page-role-grid">${roles.map(item => `<a class="page-role-card" href="sign-in.html?role=${item.id}"><span>✳</span><h2>${item.title}</h2><p>${item.description}</p><b>Open local preview →</b></a>`).join('')}</div>`}</section>`
        };
    }
    function roleGate(role, title) {
        const session = BonnetCms.getSession();
        if (!session || session.role !== role)
            return `<section class="cms-panel"><p class="local-mode-notice">${esc(BonnetCms.localModeNotice)}</p><h2>${title} is role-gated in this preview.</h2><p>Choose the ${role} local preview role to open these tools.</p>${anchor(`sign-in.html?role=${role}`, `Choose ${role} preview role`)}</section>`;
        return `<div class="local-session-bar"><span>Local ${role} preview · ${esc(session.displayName)}</span><button type="button" class="text-link dark-link" data-local-signout>Switch role</button></div>`;
    }
    function renderBuyerDashboard() {
        const session = BonnetCms.getSession();
        const profile = BonnetCms.getBuyerProfile();
        const docs = BonnetCms.getBuyerDocuments();
        const panel = !session || session.role !== 'buyer' ? roleGate('buyer', 'Buyer workspace') : `<div class="dashboard-layout"><section class="cms-panel"><h2>Buyer profile</h2><form id="buyer-profile-form" class="page-form">${textField('Name', 'buyerName', profile.name)}${textField('Email', 'buyerEmail', profile.email, 'email', false)}${textField('Phone', 'buyerPhone', profile.phone, 'tel', false)}${textField('Farm name', 'farmName', profile.farmName, 'text', false)}${textField('County', 'county', profile.county, 'text', false)}<button class="button button-green" type="submit">Save local profile →</button><p class="form-status" role="status"></p></form></section><section class="cms-panel"><h2>Enquiry attachments</h2><p>Attach a reference image or PDF to a local enquiry. Keep private documents out of this preview.</p><form id="buyer-upload-form" class="page-form"><label>Choose an image or PDF<input name="attachment" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required></label><button class="button button-green" type="submit">Upload to this browser →</button><p class="form-status" role="status"></p></form><ul class="upload-list">${docs.map(doc => `<li>${esc(doc.name)} <small>${new Date(doc.uploadedAt).toLocaleDateString()}</small></li>`).join('') || '<li>No local attachments yet.</li>'}</ul></section></div>`;
        return { eyebrow: 'BUYER WORKSPACE', title: 'Your farm account', intro: 'Manage profile details and local enquiry attachments.', content: `${panel}<section class="page-feature"><h2>Product enquiries</h2><p>Your saved product shortlist is available in this browser.</p>${anchor('cart.html', 'View enquiry basket')}</section>` };
    }
    function productForm(admin) {
        return `<form id="cms-product-form" class="page-form cms-product-form"><input type="hidden" name="id"><input type="hidden" name="imageUrl"><h3 id="cms-product-form-title">${admin ? 'Add or edit any product' : 'Add a product listing'}</h3>${textField('Product name', 'productName')}<label>Category<select name="category" required>${BonnetStore.categories.map(value => `<option>${esc(value)}</option>`).join('')}</select></label><label>Short description<textarea name="description" rows="3" required></textarea></label>${textField('Product label', 'tag')}<label>Product image<input name="productImage" type="file" accept="image/jpeg,image/png,image/webp"></label><button class="button button-green" type="submit">Save listing →</button><button class="text-link dark-link" type="button" data-cms-cancel hidden>Cancel edit</button><p class="form-status" role="status"></p></form>`;
    }
    function cmsProductRows(rows) {
        return rows.length ? `<div class="cms-list">${rows.map(product => `<article class="cms-list-row"><img src="${esc(product.image)}" alt=""><div><strong>${esc(product.name)}</strong><small>${esc(product.category)} · ${esc(product.status ?? 'published')}</small></div><button type="button" class="text-link dark-link" data-edit-product="${esc(product.id)}">Edit</button><button type="button" class="text-link danger-link" data-delete-product="${esc(product.id)}">Remove</button></article>`).join('')}</div>` : '<p>No listings yet. Add your first product above.</p>';
    }
    async function renderSellerDashboard() {
        const session = BonnetCms.getSession();
        const products = BonnetCms.getSellerProducts();
        const resolvedProducts = await Promise.all(products.map(product => BonnetCms.resolveProductImage(product, product.imageKey)));
        const panel = !session || session.role !== 'seller' ? roleGate('seller', 'Seller workspace') : `<section class="cms-panel"><p class="local-mode-notice">${esc(BonnetCms.localModeNotice)}</p>${productForm(false)}<h2>Your product listings</h2>${cmsProductRows(resolvedProducts)}</section>`;
        return { eyebrow: 'SELLER WORKSPACE', title: 'Manage your product listings', intro: 'Add product descriptions, choose a category and upload product images without changing code.', content: `${panel}<section class="page-feature"><h2>Seller access</h2><p>For this local preview, seller access is simulated. Seller verification and shared product publishing will be set up when this is connected to Lovable.</p>${anchor('seller-apply.html', 'Seller workspace information')}</section>` };
    }
    async function renderAdminCms() {
        const session = BonnetCms.getSession();
        const copy = BonnetCms.getSiteCopy();
        const records = session?.role === 'admin' ? BonnetCms.getAdminProducts() : [];
        const allProducts = await Promise.all(records.map(product => BonnetCms.resolveProductImage(product, product.imageKey)));
        const panel = !session || session.role !== 'admin' ? roleGate('admin', 'Admin content manager') : `<div class="local-mode-notice">${esc(BonnetCms.localModeNotice)}</div><section class="cms-panel"><h2>Page content</h2><p>Edit the public page introductions and category copy without changing code.</p><form id="site-copy-form" class="page-form">${textField('Announcement strip', 'announcement', copy.announcement)}${textField('Homepage headline', 'heroHeadline', copy.heroHeadline)}<label>Homepage introduction<textarea name="heroDescription" rows="3" required>${esc(copy.heroDescription)}</textarea></label><label>Shop introduction<textarea name="shopIntro" rows="3" required>${esc(copy.shopIntro)}</textarea></label><label>Solutions introduction<textarea name="solutionsIntro" rows="3" required>${esc(copy.solutionsIntro)}</textarea></label>${textField('AI & breeding category description', 'aiBreedingDescription', copy.aiBreedingDescription)}${textField('Genetics & semen category description', 'geneticsDescription', copy.geneticsDescription)}${textField('Veterinary category description', 'veterinaryDescription', copy.veterinaryDescription)}${textField('Dairy category description', 'dairyDescription', copy.dairyDescription)}<label>About story<textarea name="aboutStory" rows="5" required>${esc(copy.aboutStory)}</textarea></label><label>Delivery information<textarea name="deliveryDescription" rows="3" required>${esc(copy.deliveryDescription)}</textarea></label><label>Contact page introduction<textarea name="contactIntro" rows="3" required>${esc(copy.contactIntro)}</textarea></label><label>Support page introduction<textarea name="supportIntro" rows="3" required>${esc(copy.supportIntro)}</textarea></label><button class="button button-green" type="submit">Save page content →</button><p class="form-status" role="status"></p></form></section><section class="cms-panel"><h2>Product catalogue</h2><p>Upload approved product details and photos. Prices remain quote-first until verified.</p>${productForm(true)}${cmsProductRows(allProducts)}</section>`;
        return { eyebrow: 'ADMIN CMS', title: 'Manage storefront content', intro: 'Edit public copy and product information from this content manager.', content: panel };
    }
    async function renderCart(products) {
        const target = document.querySelector('#page-cart-items');
        if (!target)
            return;
        const basket = readBasket();
        const entries = Object.entries(basket).map(([id, quantity]) => ({ product: products.find(item => item.id === id), quantity })).filter((item) => Boolean(item.product));
        target.innerHTML = entries.length ? `<div class="cart-list">${entries.map(({ product, quantity }) => `<article class="cart-line"><img src="${esc(product.image)}" alt=""><div><h2>${esc(product.name)}</h2><p>${esc(product.category)} · pricing on request</p><div class="quantity-control"><button type="button" data-page-quantity="${esc(product.id)}" data-step="-1" aria-label="Remove one">−</button><span>${quantity}</span><button type="button" data-page-quantity="${esc(product.id)}" data-step="1" aria-label="Add one">+</button></div></div><button type="button" class="danger-link" data-page-remove="${esc(product.id)}">Remove</button></article>`).join('')}</div><div class="cart-summary"><span>${entries.reduce((sum, item) => sum + item.quantity, 0)} items · No payment required</span><a class="button button-green" href="enquiry.html">Prepare product enquiry →</a></div>` : `<div class="page-empty"><h2>Your enquiry basket is empty.</h2><p>Add products to create a shortlist for the team.</p>${anchor('shop.html', 'Browse products')}</div>`;
    }
    function bindPageEvents() {
        const menu = document.querySelector('.menu-toggle');
        const nav = document.querySelector('.main-nav');
        menu?.addEventListener('click', () => {
            const open = nav?.classList.toggle('open') ?? false;
            menu.setAttribute('aria-expanded', String(open));
            menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
        });
        const toast = document.querySelector('.toast');
        const notify = (message) => { if (toast) {
            toast.textContent = message;
            toast.classList.add('show');
            window.setTimeout(() => toast.classList.remove('show'), 2600);
        } };
        document.querySelectorAll('[data-page-add]').forEach(button => button.addEventListener('click', () => {
            const id = button.dataset.pageAdd;
            if (!id)
                return;
            const basket = readBasket();
            if ((basket[id] ?? 0) >= 99)
                return notify('You can add up to 99 of each item.');
            basket[id] = (basket[id] ?? 0) + 1;
            localStorage.setItem('bonnet-enquiry-basket', JSON.stringify(basket));
            const count = Object.values(basket).reduce((sum, quantity) => sum + quantity, 0);
            document.querySelectorAll('.cart-count').forEach(element => element.textContent = String(count));
            notify('Added to your enquiry basket');
        }));
        document.querySelector('#page-enquiry-form')?.addEventListener('submit', event => {
            event.preventDefault();
            const status = document.querySelector('#page-enquiry-form .form-status');
            if (status)
                status.textContent = 'Preview only: this enquiry has not been sent. Connect the storefront to Lovable to receive enquiries.';
        });
        document.querySelector('#page-search-input')?.addEventListener('input', async (event) => {
            const input = event.currentTarget;
            const products = await BonnetCms.getPublicProducts();
            const query = input.value.trim().toLocaleLowerCase();
            const matches = products.filter(product => `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase().includes(query));
            const results = document.querySelector('#page-search-results');
            if (results)
                results.innerHTML = productGrid(matches);
            bindPageAddButtons(notify);
        });
        document.querySelector('#shop-sort')?.addEventListener('change', async (event) => {
            const select = event.currentTarget;
            const products = await BonnetCms.getPublicProducts();
            const sorted = [...products];
            if (select.value === 'name')
                sorted.sort((left, right) => left.name.localeCompare(right.name));
            if (select.value === 'category')
                sorted.sort((left, right) => left.category.localeCompare(right.category) || left.name.localeCompare(right.name));
            const results = document.querySelector('#shop-results');
            if (results)
                results.innerHTML = productGrid(sorted);
            bindPageAddButtons(notify);
        });
        bindCartControls();
        document.querySelector('#local-role-form')?.addEventListener('submit', event => {
            event.preventDefault();
            const form = event.currentTarget;
            const submit = form.querySelector('[data-role]');
            const role = submit?.dataset.role;
            if (role !== 'admin' && role !== 'seller' && role !== 'buyer')
                return;
            const name = new FormData(form).get('displayName')?.toString() ?? '';
            BonnetCms.setLocalRole(role, name);
            location.href = role === 'admin' ? 'admin-cms.html' : `${role}-dashboard.html`;
        });
        document.querySelector('[data-local-signout]')?.addEventListener('click', () => {
            BonnetCms.signOut();
            location.href = 'sign-in.html';
        });
        document.querySelector('#buyer-profile-form')?.addEventListener('submit', event => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            try {
                BonnetCms.saveBuyerProfile({ name: String(form.get('buyerName') ?? ''), email: String(form.get('buyerEmail') ?? ''), phone: String(form.get('buyerPhone') ?? ''), farmName: String(form.get('farmName') ?? ''), county: String(form.get('county') ?? '') });
                const status = document.querySelector('#buyer-profile-form .form-status');
                if (status)
                    status.textContent = 'Profile saved in this browser.';
            }
            catch (error) {
                notify(error instanceof Error ? error.message : 'Could not save this profile.');
            }
        });
        document.querySelector('#buyer-upload-form')?.addEventListener('submit', async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const file = new FormData(form).get('attachment');
            const status = form.querySelector('.form-status');
            if (!(file instanceof File))
                return;
            try {
                await BonnetCms.addBuyerDocument(file);
                location.reload();
            }
            catch (error) {
                if (status)
                    status.textContent = error instanceof Error ? error.message : 'Upload failed.';
            }
        });
        document.querySelector('#site-copy-form')?.addEventListener('submit', event => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            try {
                BonnetCms.saveSiteCopy({ announcement: String(data.get('announcement') ?? ''), heroHeadline: String(data.get('heroHeadline') ?? ''), heroDescription: String(data.get('heroDescription') ?? ''), shopIntro: String(data.get('shopIntro') ?? ''), solutionsIntro: String(data.get('solutionsIntro') ?? ''), aiBreedingDescription: String(data.get('aiBreedingDescription') ?? ''), geneticsDescription: String(data.get('geneticsDescription') ?? ''), veterinaryDescription: String(data.get('veterinaryDescription') ?? ''), dairyDescription: String(data.get('dairyDescription') ?? ''), aboutStory: String(data.get('aboutStory') ?? ''), deliveryDescription: String(data.get('deliveryDescription') ?? ''), contactIntro: String(data.get('contactIntro') ?? ''), supportIntro: String(data.get('supportIntro') ?? '') });
                const status = document.querySelector('#site-copy-form .form-status');
                if (status)
                    status.textContent = 'Storefront copy saved in this browser.';
            }
            catch (error) {
                notify(error instanceof Error ? error.message : 'Could not save storefront copy.');
            }
        });
        document.querySelector('#cms-product-form')?.addEventListener('submit', async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(form);
            const name = String(data.get('productName') ?? '').trim();
            const originalId = String(data.get('id') ?? '');
            const id = originalId || `${name.toLocaleLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 42)}-${crypto.randomUUID().slice(0, 8)}`;
            const category = String(data.get('category') ?? '');
            const imageUrl = String(data.get('imageUrl') ?? '');
            const imageFile = data.get('productImage');
            const status = form.querySelector('.form-status');
            try {
                await BonnetCms.saveProduct({ id, name, category, description: String(data.get('description') ?? ''), tag: String(data.get('tag') ?? ''), image: imageUrl }, imageFile instanceof File && imageFile.size ? imageFile : undefined);
                location.reload();
            }
            catch (error) {
                if (status)
                    status.textContent = error instanceof Error ? error.message : 'Could not save this product.';
            }
        });
        document.querySelectorAll('[data-edit-product]').forEach(button => button.addEventListener('click', async () => {
            const products = BonnetCms.getSession()?.role === 'admin' ? BonnetCms.getAdminProducts() : BonnetCms.getSellerProducts();
            const product = products.find(item => item.id === button.dataset.editProduct);
            const form = document.querySelector('#cms-product-form');
            if (!product || !form)
                return;
            form.elements.namedItem('id').value = product.id;
            form.elements.namedItem('productName').value = product.name;
            form.elements.namedItem('category').value = product.category;
            form.elements.namedItem('description').value = product.description;
            form.elements.namedItem('tag').value = product.tag;
            form.elements.namedItem('imageUrl').value = product.image;
            const title = document.querySelector('#cms-product-form-title');
            if (title)
                title.textContent = `Edit ${product.name}`;
            const cancel = form.querySelector('[data-cms-cancel]');
            if (cancel) {
                cancel.hidden = false;
                cancel.onclick = () => location.reload();
            }
            form.scrollIntoView({ behavior: 'smooth' });
        }));
        document.querySelectorAll('[data-delete-product]').forEach(button => button.addEventListener('click', () => {
            const id = button.dataset.deleteProduct;
            if (!id)
                return;
            try {
                BonnetCms.removeProduct(id);
                location.reload();
            }
            catch (error) {
                notify(error instanceof Error ? error.message : 'Could not remove this listing.');
            }
        }));
    }
    function bindPageAddButtons(notify) {
        document.querySelectorAll('[data-page-add]').forEach(button => {
            if (button.dataset.bound === 'true')
                return;
            button.dataset.bound = 'true';
            button.addEventListener('click', () => {
                const id = button.dataset.pageAdd;
                if (!id)
                    return;
                const basket = readBasket();
                if ((basket[id] ?? 0) >= 99)
                    return notify('You can add up to 99 of each item.');
                basket[id] = (basket[id] ?? 0) + 1;
                localStorage.setItem('bonnet-enquiry-basket', JSON.stringify(basket));
                notify('Added to your enquiry basket');
            });
        });
    }
    function bindCartControls() {
        document.querySelectorAll('[data-page-quantity]').forEach(button => button.addEventListener('click', async () => {
            const id = button.dataset.pageQuantity;
            if (!id)
                return;
            const basket = readBasket();
            const next = (basket[id] ?? 0) + Number(button.dataset.step);
            if (next <= 0)
                delete basket[id];
            else
                basket[id] = Math.min(next, 99);
            localStorage.setItem('bonnet-enquiry-basket', JSON.stringify(basket));
            await renderCart(await BonnetCms.getPublicProducts());
            bindCartControls();
        }));
        document.querySelectorAll('[data-page-remove]').forEach(button => button.addEventListener('click', async () => {
            const basket = readBasket();
            const id = button.dataset.pageRemove;
            if (id)
                delete basket[id];
            localStorage.setItem('bonnet-enquiry-basket', JSON.stringify(basket));
            await renderCart(await BonnetCms.getPublicProducts());
            bindCartControls();
        }));
    }
    render().catch(error => {
        if (root) {
            root.innerHTML = `${header()}<main class="page-main"><section class="page-empty"><h1>This page could not be loaded.</h1><p>${esc(error instanceof Error ? error.message : 'Please reload and try again.')}</p><a class="button button-green" href="shop.html">Browse the shop</a></section></main>${footer()}`;
            root.setAttribute('aria-busy', 'false');
        }
    });
})();

