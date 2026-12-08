"use strict";
var BonnetCms;
(function (BonnetCms) {
    const sessionKey = 'bonnet-cms-local-session';
    const productKey = 'bonnet-cms-local-products';
    const copyKey = 'bonnet-cms-local-copy';
    const profileKey = 'bonnet-cms-local-profile';
    const documentsKey = 'bonnet-cms-local-documents';
    const databaseName = 'bonnet-agrisolutions-local-content';
    const mediaStore = 'uploads';
    const localMediaPrefix = 'local-media:';
    BonnetCms.localModeNotice = 'Local preview only: roles and uploads are stored in this browser. They are not secure accounts or shared between devices. Connect this project to Lovable before accepting real users or private information.';
    BonnetCms.defaultCopy = {
        announcement: 'Supporting productive farms across Kenya',
        heroHeadline: 'Better tools. Stronger farms.',
        heroDescription: 'Practical agricultural, dairy and veterinary solutions to help your farm move forward.',
        shopIntro: 'Browse farm supplies by category. Product prices and availability are confirmed by our team.',
        solutionsIntro: 'Explore breeding, animal health and dairy care supplies for the work you do every day.',
        aiBreedingDescription: 'Equipment, storage tanks and accessories for artificial insemination work.',
        geneticsDescription: 'Conventional and sexed semen options for your breeding plans.',
        veterinaryDescription: 'Practical veterinary tools and animal health supplies for farm routines.',
        dairyDescription: 'Udder care, hygiene and farm management supplies for dairy operations.',
        aboutStory: 'Good farming takes knowledge, care and the right equipment. Bonnet Agrisolutions Limited brings together practical products for breeding, animal health and dairy care — so you can focus on building a healthier, more productive farm.',
        deliveryDescription: 'Tell us what you are looking for and where you farm. Our team can help you explore the delivery options.',
        contactIntro: 'Tell us what your farm needs. Product prices and delivery arrangements can be confirmed by our team.',
        supportIntro: 'Tell us what you are working on and our team can help you explore suitable products.'
    };
    function parseJson(key, fallback) {
        try {
            const value = JSON.parse(localStorage.getItem(key) ?? 'null');
            return value ?? fallback;
        }
        catch {
            return fallback;
        }
    }
    function getSession() {
        const value = parseJson(sessionKey, null);
        if (!value || !['buyer', 'seller', 'admin'].includes(value.role) || typeof value.id !== 'string')
            return null;
        return value;
    }
    BonnetCms.getSession = getSession;
    function setLocalRole(role, displayName = '') {
        const name = displayName.trim().slice(0, 80) || `${role[0].toUpperCase()}${role.slice(1)} preview`;
        const identity = name.toLocaleLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'preview';
        const session = {
            role,
            id: `local:${role}:${identity}`,
            displayName: name
        };
        localStorage.setItem(sessionKey, JSON.stringify(session));
        return session;
    }
    BonnetCms.setLocalRole = setLocalRole;
    function signOut() {
        localStorage.removeItem(sessionKey);
    }
    BonnetCms.signOut = signOut;
    function readProductRecords() {
        const rows = parseJson(productKey, []);
        if (!Array.isArray(rows))
            return [];
        return rows.filter((row) => {
            if (!row || typeof row !== 'object')
                return false;
            const product = row;
            return typeof product.id === 'string'
                && typeof product.name === 'string'
                && BonnetStore.categories.includes(product.category)
                && typeof product.description === 'string'
                && typeof product.image === 'string'
                && typeof product.tag === 'string'
                && (product.status === undefined || ['draft', 'published', 'archived'].includes(product.status));
        });
    }
    function writeProductRecords(rows) {
        localStorage.setItem(productKey, JSON.stringify(rows));
    }
    async function getPublicProducts() {
        const products = BonnetStore.products.map(product => ({ ...product }));
        for (const override of readProductRecords()) {
            const index = products.findIndex(product => product.id === override.id);
            if (override.status === 'archived') {
                if (index >= 0)
                    products.splice(index, 1);
                continue;
            }
            if (override.status === 'draft')
                continue;
            const { imageKey: _mediaKey, ...publicProduct } = override;
            const resolved = await resolveProductImage(publicProduct, override.imageKey);
            if (index >= 0)
                products[index] = resolved;
            else
                products.push(resolved);
        }
        return products;
    }
    BonnetCms.getPublicProducts = getPublicProducts;
    function getSellerProducts() {
        const session = getSession();
        if (!session || session.role !== 'seller')
            return [];
        return readProductRecords().filter(product => product.sellerId === session.id && product.status !== 'archived');
    }
    BonnetCms.getSellerProducts = getSellerProducts;
    function getAdminProducts() {
        const session = getSession();
        if (!session || session.role !== 'admin')
            return [];
        const overrides = new Map(readProductRecords().map(product => [product.id, product]));
        return [...BonnetStore.products.map(product => overrides.get(product.id) ?? product),
            ...readProductRecords().filter(product => !BonnetStore.products.some(seed => seed.id === product.id))];
    }
    BonnetCms.getAdminProducts = getAdminProducts;
    async function saveProduct(input, file) {
        const session = getSession();
        if (!session || !['seller', 'admin'].includes(session.role))
            throw new Error('Choose the seller or admin preview role to edit products.');
        if (!input.name.trim() || !input.description.trim() || !input.tag.trim())
            throw new Error('Complete the product name, description and label.');
        if (!BonnetStore.categories.includes(input.category))
            throw new Error('Choose a valid product category.');
        const records = readProductRecords();
        const existing = records.find(product => product.id === input.id);
        const isSeed = BonnetStore.products.some(product => product.id === input.id);
        if (session.role === 'seller' && ((existing && existing.sellerId !== session.id) || (!existing && isSeed))) {
            throw new Error('Sellers can edit only products they added in this local preview.');
        }
        const imageKey = file ? await saveMedia(file, ['image/jpeg', 'image/png', 'image/webp']) : existing?.imageKey;
        const image = imageKey ? `${localMediaPrefix}${imageKey}` : input.image ?? existing?.image ?? '';
        if (!image)
            throw new Error('Add a product photo or image URL before publishing.');
        const record = {
            id: input.id,
            name: input.name.trim().slice(0, 120),
            category: input.category,
            description: input.description.trim().slice(0, 1000),
            tag: input.tag.trim().slice(0, 60),
            image,
            imageKey,
            sellerId: existing?.sellerId ?? (session.role === 'seller' ? session.id : undefined),
            status: 'published'
        };
        writeProductRecords([...records.filter(product => product.id !== record.id), record]);
    }
    BonnetCms.saveProduct = saveProduct;
    function removeProduct(id) {
        const session = getSession();
        if (!session || !['seller', 'admin'].includes(session.role))
            throw new Error('Choose the seller or admin preview role to edit products.');
        const records = readProductRecords();
        const existing = records.find(product => product.id === id);
        const isSeed = BonnetStore.products.some(product => product.id === id);
        if (session.role === 'seller' && (!existing || existing.sellerId !== session.id))
            throw new Error('Sellers can remove only their own listings.');
        if (isSeed && session.role === 'admin') {
            writeProductRecords([...records.filter(product => product.id !== id), { ...BonnetStore.products.find(product => product.id === id), status: 'archived' }]);
        }
        else {
            writeProductRecords(records.filter(product => product.id !== id));
        }
    }
    BonnetCms.removeProduct = removeProduct;
    function getSiteCopy() {
        const value = parseJson(copyKey, {});
        return { ...BonnetCms.defaultCopy, ...value };
    }
    BonnetCms.getSiteCopy = getSiteCopy;
    function applyHomeCopy() {
        const copy = getSiteCopy();
        document.querySelectorAll('[data-cms-copy]').forEach(element => {
            const key = element.dataset.cmsCopy;
            if (key && key in copy) {
                element.textContent = copy[key];
                if (key === 'heroHeadline')
                    element.style.whiteSpace = 'pre-line';
            }
        });
    }
    BonnetCms.applyHomeCopy = applyHomeCopy;
    function getPublicProductIds() {
        return readProductRecords().filter(product => product.status !== 'draft' && product.status !== 'archived').map(product => product.id);
    }
    BonnetCms.getPublicProductIds = getPublicProductIds;
    function saveSiteCopy(copy) {
        const session = getSession();
        if (!session || session.role !== 'admin')
            throw new Error('Choose the admin preview role to manage site content.');
        const next = {
            announcement: copy.announcement.trim().slice(0, 140),
            heroHeadline: copy.heroHeadline.trim().slice(0, 120),
            heroDescription: copy.heroDescription.trim().slice(0, 300),
            shopIntro: copy.shopIntro.trim().slice(0, 400),
            solutionsIntro: copy.solutionsIntro.trim().slice(0, 400),
            aiBreedingDescription: copy.aiBreedingDescription.trim().slice(0, 400),
            geneticsDescription: copy.geneticsDescription.trim().slice(0, 400),
            veterinaryDescription: copy.veterinaryDescription.trim().slice(0, 400),
            dairyDescription: copy.dairyDescription.trim().slice(0, 400),
            aboutStory: copy.aboutStory.trim().slice(0, 1500),
            deliveryDescription: copy.deliveryDescription.trim().slice(0, 500),
            contactIntro: copy.contactIntro.trim().slice(0, 500),
            supportIntro: copy.supportIntro.trim().slice(0, 500)
        };
        localStorage.setItem(copyKey, JSON.stringify(next));
    }
    BonnetCms.saveSiteCopy = saveSiteCopy;
    function getBuyerProfile() {
        const session = getSession();
        if (!session || session.role !== 'buyer')
            return { name: '', email: '', phone: '', farmName: '', county: '' };
        return parseJson(`${profileKey}:${session.id}`, { name: session.displayName, email: '', phone: '', farmName: '', county: '' });
    }
    BonnetCms.getBuyerProfile = getBuyerProfile;
    function saveBuyerProfile(profile) {
        const session = getSession();
        if (!session || session.role !== 'buyer')
            throw new Error('Choose the buyer preview role to manage a profile.');
        localStorage.setItem(`${profileKey}:${session.id}`, JSON.stringify({
            name: profile.name.trim().slice(0, 80), email: profile.email.trim().slice(0, 120),
            phone: profile.phone.trim().slice(0, 40), farmName: profile.farmName.trim().slice(0, 100), county: profile.county.trim().slice(0, 100)
        }));
    }
    BonnetCms.saveBuyerProfile = saveBuyerProfile;
    function getBuyerDocuments() {
        const session = getSession();
        if (!session || session.role !== 'buyer')
            return [];
        return parseJson(`${documentsKey}:${session.id}`, []);
    }
    BonnetCms.getBuyerDocuments = getBuyerDocuments;
    async function addBuyerDocument(file) {
        const session = getSession();
        if (!session || session.role !== 'buyer')
            throw new Error('Choose the buyer preview role to add an attachment.');
        const mediaKey = await saveMedia(file, ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
        const docs = getBuyerDocuments();
        docs.unshift({ id: crypto.randomUUID(), name: file.name.slice(0, 160), mediaKey, uploadedAt: new Date().toISOString() });
        localStorage.setItem(`${documentsKey}:${session.id}`, JSON.stringify(docs.slice(0, 20)));
    }
    BonnetCms.addBuyerDocument = addBuyerDocument;
    async function readBuyerDocument(mediaKey) {
        return getMedia(mediaKey);
    }
    BonnetCms.readBuyerDocument = readBuyerDocument;
    async function resolveProductImage(product, mediaKey) {
        if (!mediaKey)
            return product;
        const blob = await getMedia(mediaKey);
        return blob ? { ...product, image: URL.createObjectURL(blob) } : product;
    }
    BonnetCms.resolveProductImage = resolveProductImage;
    async function saveMedia(file, allowedTypes) {
        if (!allowedTypes.includes(file.type))
            throw new Error(allowedTypes.includes('application/pdf') ? 'Use a JPG, PNG, WebP image or PDF file.' : 'Use a JPG, PNG or WebP image.');
        if (file.size > 5 * 1024 * 1024)
            throw new Error('Keep each uploaded file under 5 MB in this local preview.');
        const db = await openDatabase();
        const id = crypto.randomUUID();
        await new Promise((resolve, reject) => {
            const transaction = db.transaction(mediaStore, 'readwrite');
            transaction.objectStore(mediaStore).put(file, id);
            transaction.oncomplete = () => resolve();
            transaction.onerror = () => reject(transaction.error ?? new Error('Could not save the upload.'));
        });
        db.close();
        return id;
    }
    async function getMedia(id) {
        if (typeof indexedDB === 'undefined')
            return undefined;
        const db = await openDatabase();
        const result = await new Promise((resolve, reject) => {
            const transaction = db.transaction(mediaStore, 'readonly');
            const request = transaction.objectStore(mediaStore).get(id);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error ?? new Error('Could not read the upload.'));
        });
        db.close();
        return result;
    }
    function openDatabase() {
        if (typeof indexedDB === 'undefined')
            return Promise.reject(new Error('Use a local web server to enable browser file storage.'));
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(databaseName, 1);
            request.onupgradeneeded = () => request.result.createObjectStore(mediaStore);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error ?? new Error('Could not open local file storage.'));
        });
    }
})(BonnetCms || (BonnetCms = {}));

