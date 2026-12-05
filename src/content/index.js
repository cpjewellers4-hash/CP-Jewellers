// Published content: fetched from /api/content and applied over the built-in
// defaults *before* the site renders (see main.jsx). Every field is validated
// so bad data can never break the page; anything missing keeps its default.
import { STORE, STORE_FIELDS, refreshStoreDerived } from '../data/store';
import { products, CATALOG_VERSION, isKarat } from '../data/products';
import { collections } from '../data/collections';
import { SITE } from '../data/site';

const clone = (v) => JSON.parse(JSON.stringify(v));

/** Built-in content (captured before anything is overridden). */
const DEFAULTS = clone({
  store: Object.fromEntries(STORE_FIELDS.map((k) => [k, STORE[k]])),
  hero: SITE.hero,
  texts: SITE.texts,
  collections,
  products,
  showPrices: SITE.showPrices,
  catalog: CATALOG_VERSION,
});
export const defaultContent = () => clone(DEFAULTS);

const str = (v, max = 400) => (typeof v === 'string' ? v.slice(0, max) : undefined);
const isRef = (v) => typeof v === 'string' && v.length > 0 && v.length < 600;

const LOCATION_FIELDS = ['label', 'addressLines', 'area', 'plusCode', 'hours', 'phone', 'phone2', 'rating', 'reviews', 'reviewUrl'];
function cleanFields(s, fields) {
  const out = {};
  for (const k of fields) {
    if (k === 'addressLines') { if (Array.isArray(s[k])) out[k] = s[k].map((x) => str(x, 120)).filter(Boolean).slice(0, 4); }
    else if (k === 'reviews') { if (Number.isFinite(Number(s[k]))) out[k] = Math.max(0, Math.round(Number(s[k]))); }
    else if (k === 'branches') {
      if (Array.isArray(s[k])) out[k] = s[k].filter((x) => x && typeof x === 'object').map((x) => cleanFields(x, LOCATION_FIELDS)).filter((x) => x.addressLines?.length).slice(0, 4);
    }
    else if (k === 'reviewUrl') { const u = str(s[k], 500); if (u !== undefined) out[k] = u.startsWith('https://') ? u : ''; }
    else if (str(s[k], 120) !== undefined) out[k] = str(s[k], 120);
  }
  return out;
}
const cleanStore = (s = {}) => cleanFields(s, STORE_FIELDS);

function cleanProduct(p) {
  if (!p || typeof p.id !== 'string' || !/^[a-z0-9-]{1,80}$/.test(p.id) || !str(p.name)) return null;
  const images = Array.isArray(p.images) ? p.images.filter(isRef).slice(0, 6) : [];
  return {
    id: p.id,
    name: str(p.name, 100),
    category: str(p.category, 60) || '',
    price: Number.isFinite(Number(p.price)) ? Math.max(0, Number(p.price)) : 0,
    badge: str(p.badge, 30) || '',
    karat: isKarat(p.karat) ? p.karat : '',
    tag: (str(p.tag, 20) || '').trim().toUpperCase(),
    alt: str(p.alt, 200) || str(p.name, 100),
    description: str(p.description, 800) || '',
    materials: str(p.materials, 300) || '',
    care: str(p.care, 400) || '',
    shipping: str(p.shipping, 400) || '',
    images: images.length ? images : ['placeholder'],
    featured: !!p.featured,
    hidden: !!p.hidden,
    showPrice: p.showPrice !== false,
  };
}

function cleanCollection(c) {
  if (!c || typeof c.slug !== 'string' || !/^[a-z0-9-]{1,60}$/.test(c.slug) || !str(c.name)) return null;
  return {
    slug: c.slug,
    name: str(c.name, 60),
    title: str(c.title, 80) || str(c.name, 60),
    image: isRef(c.image) ? c.image : 'neckLayers',
    alt: str(c.alt, 200) || str(c.name, 60),
    caption: str(c.caption, 200) || '',
    intro: str(c.intro, 400) || '',
  };
}

function cleanHero(h = {}) {
  const out = {};
  for (const k of ['script', 'tagline', 'intro']) if (str(h[k]) !== undefined) out[k] = str(h[k], 200);
  if (Array.isArray(h.slides)) {
    const slides = h.slides
      .filter((s) => s && isRef(s.image))
      .map((s) => ({ image: s.image, alt: str(s.alt, 200) || '', position: /^\d{1,3}% \d{1,3}%$/.test(s.position || '') ? s.position : '50% 55%' }))
      .slice(0, 8);
    if (slides.length) out.slides = slides;
  }
  return out;
}

function cleanRates(r) {
  if (!r || !Array.isArray(r.items)) return null;
  return {
    showOnSite: !!r.showOnSite,
    mode: r.mode === 'auto' ? 'auto' : 'manual',
    live: !!r.live,
    note: str(r.note, 160) || '',
    updatedAt: Number(r.updatedAt) || 0,
    items: r.items
      .filter((i) => i && str(i.label))
      .map((i) => ({ label: str(i.label, 40), unit: str(i.unit, 20) || '', price: Number.isFinite(Number(i.price)) ? Math.max(0, Number(i.price)) : 0 }))
      .slice(0, 8),
  };
}

const replaceArray = (target, items) => { target.length = 0; target.push(...items); };

/** Apply a /api/content payload (content + rates) onto the live site data. */
export function applyContent(payload) {
  const c = payload?.content;
  const base = defaultContent();

  Object.assign(STORE, base.store, c ? cleanStore(c.store) : {});
  // a store published without a review link keeps the built-in one (matched by plus code)
  STORE.branches = (STORE.branches || []).map((b) => (b.reviewUrl ? b : { ...b, reviewUrl: (base.store.branches || []).find((d) => d.plusCode && d.plusCode === b.plusCode)?.reviewUrl || '' }));
  refreshStoreDerived();

  Object.assign(SITE.hero, base.hero, c ? cleanHero(c.hero) : {});
  Object.assign(SITE.texts, base.texts);
  if (c?.texts && typeof c.texts === 'object') {
    for (const k of Object.keys(base.texts)) { const v = str(c.texts[k], 1000); if (v !== undefined && v.trim()) SITE.texts[k] = v; }
  }

  // products/collections published against an older built-in catalogue are replaced by the new one
  const current = c?.catalog === base.catalog;
  const cols = current && Array.isArray(c?.collections) ? c.collections.map(cleanCollection).filter(Boolean) : null;
  replaceArray(collections, cols && cols.length ? cols : base.collections);

  const prods = current && Array.isArray(c?.products) ? c.products.map(cleanProduct).filter(Boolean) : null;
  replaceArray(products, prods ? prods : base.products);
  SITE.showPrices = typeof c?.showPrices === 'boolean' ? c.showPrices : base.showPrices;

  const rates = cleanRates(payload?.rates);
  Object.assign(SITE.rates, rates || { showOnSite: false, mode: 'manual', live: false, items: [], updatedAt: 0, note: '' });
}

/* ---------- boot ---------- */
const CACHE_KEY = 'cp-content-cache';
const readCache = () => { try { return JSON.parse(localStorage.getItem(CACHE_KEY)); } catch { return null; } };
const writeCache = (d) => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch { /* quota/blocked */ } };

export async function fetchContent(timeoutMs = 2500) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch('/api/content', { signal: ctrl.signal, cache: 'no-store' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}

/** Load published content before first render; fall back to cache, then defaults. */
let bootVersions = null;
/** Versions of the published docs this page was rendered with (for auto-update checks). */
export const getBootVersions = () => bootVersions;

export async function bootContent() {
  try {
    const data = await fetchContent();
    applyContent(data);
    writeCache(data);
    bootVersions = data?.versions || null;
    return data;
  } catch {
    const cached = readCache();
    if (cached) applyContent(cached);
    bootVersions = cached?.versions || null;
    return cached;
  }
}
