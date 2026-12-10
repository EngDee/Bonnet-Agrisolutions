namespace BonnetCms {
  export type Role = 'buyer' | 'seller' | 'admin';

  export interface LocalSession {
    id: string;
    role: Role;
    displayName: string;
  }

  export interface SiteCopy {
    announcement: string;
    heroHeadline: string;
    heroDescription: string;
    shopIntro: string;
    solutionsIntro: string;
    aiBreedingDescription: string;
    geneticsDescription: string;
    veterinaryDescription: string;
    dairyDescription: string;
    aboutStory: string;
    deliveryDescription: string;
    contactIntro: string;
    supportIntro: string;
  }

  export interface ProductRecord extends BonnetStore.Product {
    imageKey?: string;
  }

  export interface BuyerProfile {
    name: string;
    email: string;
    phone: string;
    farmName: string;
    county: string;
  }

  export interface BuyerDocument {
    id: string;
    name: string;
    mediaKey: string;
    uploadedAt: string;
  }

  const sessionKey = 'bonnet-cms-local-session';
  const productKey = 'bonnet-cms-local-products';
  const copyKey = 'bonnet-cms-local-copy';
  const profileKey = 'bonnet-cms-local-profile';
  const documentsKey = 'bonnet-cms-local-documents';
  const databaseName = 'bonnet-agrisolutions-local-content';
  const mediaStore = 'uploads';
  const localMediaPrefix = 'local-media:';

  export const localModeNotice = 'Local preview only: roles and uploads are stored in this browser. They are not secure accounts or shared between devices. Connect this project to Lovable before accepting real users or private information.';

  export const defaultCopy: SiteCopy = {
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

  function parseJson<T>(key: string, fallback: T): T {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
      return value as T ?? fallback;
    } catch {
      return fallback;
    }
  }

  export function getSession(): LocalSession | null {
    const value = parseJson<LocalSession | null>(sessionKey, null);
    if (!value || !['buyer', 'seller', 'admin'].includes(value.role) || typeof value.id !== 'string') return null;
    return value;
  }

  export function setLocalRole(role: Role, displayName = ''): LocalSession {
    const name = displayName.trim().slice(0, 80) || `${role[0].toUpperCase()}${role.slice(1)} preview`;
    const identity = name.toLocaleLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'preview';
    const session: LocalSession = {
      role,
      id: `local:${role}:${identity}`,
      displayName: name
    };
    localStorage.setItem(sessionKey, JSON.stringify(session));
    return session;
  }

  export function signOut(): void {
    localStorage.removeItem(sessionKey);
  }

  function readProductRecords(): ProductRecord[] {
    const rows = parseJson<unknown>(productKey, []);
    if (!Array.isArray(rows)) return [];
    return rows.filter((row): row is ProductRecord => {
      if (!row || typeof row !== 'object') return false;
      const product = row as Partial<ProductRecord>;
      return typeof product.id === 'string'
        && typeof product.name === 'string'
        && BonnetStore.categories.includes(product.category as BonnetStore.Category)
        && typeof product.description === 'string'
        && typeof product.image === 'string'
        && typeof product.tag === 'string'
        && (product.status === undefined || ['draft', 'published', 'archived'].includes(product.status));
    });
  }

  function writeProductRecords(rows: ProductRecord[]): void {
    localStorage.setItem(productKey, JSON.stringify(rows));
  }

  export async function getPublicProducts(): Promise<BonnetStore.Product[]> {
    const products = BonnetStore.products.map(product => ({ ...product }));
    for (const override of readProductRecords()) {
      const index = products.findIndex(product => product.id === override.id);
      if (override.status === 'archived') {
        if (index >= 0) products.splice(index, 1);
        continue;
      }
      if (override.status === 'draft') continue;
      const { imageKey: _mediaKey, ...publicProduct } = override;
      const resolved = await resolveProductImage(publicProduct, override.imageKey);
      if (index >= 0) products[index] = resolved;
      else products.push(resolved);
    }
    return products;
  }

  export function getSellerProducts(): ProductRecord[] {
    const session = getSession();
    if (!session || session.role !== 'seller') return [];
    return readProductRecords().filter(product => product.sellerId === session.id && product.status !== 'archived');
  }

  export function getAdminProducts(): ProductRecord[] {
    const session = getSession();
    if (!session || session.role !== 'admin') return [];
    const overrides = new Map(readProductRecords().map(product => [product.id, product]));
    return [...BonnetStore.products.map(product => overrides.get(product.id) ?? product),
      ...readProductRecords().filter(product => !BonnetStore.products.some(seed => seed.id === product.id))];
  }

  export async function saveProduct(input: Omit<ProductRecord, 'image'> & { image?: string }, file?: File): Promise<void> {
    const session = getSession();
    if (!session || !['seller', 'admin'].includes(session.role)) throw new Error('Choose the seller or admin preview role to edit products.');
    if (!input.name.trim() || !input.description.trim() || !input.tag.trim()) throw new Error('Complete the product name, description and label.');
    if (!BonnetStore.categories.includes(input.category)) throw new Error('Choose a valid product category.');

    const records = readProductRecords();
    const existing = records.find(product => product.id === input.id);
    const isSeed = BonnetStore.products.some(product => product.id === input.id);
    if (session.role === 'seller' && ((existing && existing.sellerId !== session.id) || (!existing && isSeed))) {
      throw new Error('Sellers can edit only products they added in this local preview.');
    }
    const imageKey = file ? await saveMedia(file, ['image/jpeg', 'image/png', 'image/webp']) : existing?.imageKey;
    const image = imageKey ? `${localMediaPrefix}${imageKey}` : input.image ?? existing?.image ?? '';
    if (!image) throw new Error('Add a product photo or image URL before publishing.');

    const record: ProductRecord = {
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

  export function removeProduct(id: string): void {
    const session = getSession();
    if (!session || !['seller', 'admin'].includes(session.role)) throw new Error('Choose the seller or admin preview role to edit products.');
    const records = readProductRecords();
    const existing = records.find(product => product.id === id);
    const isSeed = BonnetStore.products.some(product => product.id === id);
    if (session.role === 'seller' && (!existing || existing.sellerId !== session.id)) throw new Error('Sellers can remove only their own listings.');
    if (isSeed && session.role === 'admin') {
      writeProductRecords([...records.filter(product => product.id !== id), { ...BonnetStore.products.find(product => product.id === id)!, status: 'archived' }]);
    } else {
      writeProductRecords(records.filter(product => product.id !== id));
    }
  }

  export function getSiteCopy(): SiteCopy {
    const value = parseJson<Partial<SiteCopy>>(copyKey, {});
    return { ...defaultCopy, ...value };
  }

  export function applyHomeCopy(): void {
    const copy = getSiteCopy();
    document.querySelectorAll<HTMLElement>('[data-cms-copy]').forEach(element => {
      const key = element.dataset.cmsCopy as keyof SiteCopy | undefined;
      if (key && key in copy) {
        element.textContent = copy[key];
        if (key === 'heroHeadline') element.style.whiteSpace = 'pre-line';
      }
    });
  }

  export function getPublicProductIds(): string[] {
    return readProductRecords().filter(product => product.status !== 'draft' && product.status !== 'archived').map(product => product.id);
  }

  export function saveSiteCopy(copy: SiteCopy): void {
    const session = getSession();
    if (!session || session.role !== 'admin') throw new Error('Choose the admin preview role to manage site content.');
    const next: SiteCopy = {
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

  export function getBuyerProfile(): BuyerProfile {
    const session = getSession();
    if (!session || session.role !== 'buyer') return { name: '', email: '', phone: '', farmName: '', county: '' };
    return parseJson<BuyerProfile>(`${profileKey}:${session.id}`, { name: session.displayName, email: '', phone: '', farmName: '', county: '' });
  }

  export function saveBuyerProfile(profile: BuyerProfile): void {
    const session = getSession();
    if (!session || session.role !== 'buyer') throw new Error('Choose the buyer preview role to manage a profile.');
    localStorage.setItem(`${profileKey}:${session.id}`, JSON.stringify({
      name: profile.name.trim().slice(0, 80), email: profile.email.trim().slice(0, 120),
      phone: profile.phone.trim().slice(0, 40), farmName: profile.farmName.trim().slice(0, 100), county: profile.county.trim().slice(0, 100)
    }));
  }

  export function getBuyerDocuments(): BuyerDocument[] {
    const session = getSession();
    if (!session || session.role !== 'buyer') return [];
    return parseJson<BuyerDocument[]>(`${documentsKey}:${session.id}`, []);
  }

  export async function addBuyerDocument(file: File): Promise<void> {
    const session = getSession();
    if (!session || session.role !== 'buyer') throw new Error('Choose the buyer preview role to add an attachment.');
    const mediaKey = await saveMedia(file, ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
    const docs = getBuyerDocuments();
    docs.unshift({ id: crypto.randomUUID(), name: file.name.slice(0, 160), mediaKey, uploadedAt: new Date().toISOString() });
    localStorage.setItem(`${documentsKey}:${session.id}`, JSON.stringify(docs.slice(0, 20)));
  }

  export async function readBuyerDocument(mediaKey: string): Promise<Blob | undefined> {
    return getMedia(mediaKey);
  }

  export async function resolveProductImage(product: BonnetStore.Product, mediaKey?: string): Promise<BonnetStore.Product> {
    if (!mediaKey) return product;
    const blob = await getMedia(mediaKey);
    return blob ? { ...product, image: URL.createObjectURL(blob) } : product;
  }

  async function saveMedia(file: File, allowedTypes: string[]): Promise<string> {
    if (!allowedTypes.includes(file.type)) throw new Error(allowedTypes.includes('application/pdf') ? 'Use a JPG, PNG, WebP image or PDF file.' : 'Use a JPG, PNG or WebP image.');
    if (file.size > 5 * 1024 * 1024) throw new Error('Keep each uploaded file under 5 MB in this local preview.');
    const db = await openDatabase();
    const id = crypto.randomUUID();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(mediaStore, 'readwrite');
      transaction.objectStore(mediaStore).put(file, id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error('Could not save the upload.'));
    });
    db.close();
    return id;
  }

  async function getMedia(id: string): Promise<Blob | undefined> {
    if (typeof indexedDB === 'undefined') return undefined;
    const db = await openDatabase();
    const result = await new Promise<Blob | undefined>((resolve, reject) => {
      const transaction = db.transaction(mediaStore, 'readonly');
      const request = transaction.objectStore(mediaStore).get(id) as IDBRequest<Blob | undefined>;
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('Could not read the upload.'));
    });
    db.close();
    return result;
  }

  function openDatabase(): Promise<IDBDatabase> {
    if (typeof indexedDB === 'undefined') return Promise.reject(new Error('Use a local web server to enable browser file storage.'));
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(mediaStore);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('Could not open local file storage.'));
    });
  }
}

