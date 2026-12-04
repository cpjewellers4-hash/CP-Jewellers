import { useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { AnimatePresence, motion } from 'framer-motion';
import { Coins, Home, LayoutDashboard, LayoutGrid, Loader2, LogOut, MonitorPlay, Package, Settings, Store, Check, ExternalLink } from 'lucide-react';
import Login from '../admin/Login';
import { api } from '../admin/api';
import OverviewTab from '../admin/tabs/OverviewTab';
import StoreTab from '../admin/tabs/StoreTab';
import HomeTab from '../admin/tabs/HomeTab';
import ProductsTab from '../admin/tabs/ProductsTab';
import CollectionsTab from '../admin/tabs/CollectionsTab';
import RatesTab from '../admin/tabs/RatesTab';
import ScreenTab from '../admin/tabs/ScreenTab';
import SettingsTab from '../admin/tabs/SettingsTab';
import { defaultContent } from '../content';
import { defaultRates, defaultSettings, sampleScreen, withGold20 } from '../ads/defaults';
import { cleanAuto, computeLiveItems } from '../../server/liveRates.js';
import { STORE, refreshStoreDerived } from '../data/store';

const TABS = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'store', label: 'Store info', Icon: Store },
  { id: 'home', label: 'Home page', Icon: Home },
  { id: 'products', label: 'Products', Icon: Package },
  { id: 'collections', label: 'Collections', Icon: LayoutGrid },
  { id: 'rates', label: 'Gold rates', Icon: Coins },
  { id: 'screen', label: 'Screen ads', Icon: MonitorPlay },
  { id: 'settings', label: 'Settings', Icon: Settings },
];
const DOC_LABEL = { content: 'Website', screen: 'Screen ads', rates: 'Gold rates' };

/** Merge published docs over defaults so newly added fields always exist. */
function normalize(payload) {
  const base = defaultContent();
  const c = payload?.content || {};
  const current = c.catalog === base.catalog; // older catalogue → start from the new built-in products
  const content = {
    ...base,
    ...c,
    store: { ...base.store, ...(c.store || {}) },
    hero: { ...base.hero, ...(c.hero || {}), slides: Array.isArray(c.hero?.slides) && c.hero.slides.length ? c.hero.slides : base.hero.slides },
    texts: { ...base.texts, ...(c.texts || {}) },
    collections: current && Array.isArray(c.collections) && c.collections.length ? c.collections : base.collections,
    products: current && Array.isArray(c.products) ? c.products : base.products,
    catalog: base.catalog,
  };
  const s = payload?.screen || sampleScreen();
  const screen = { settings: { ...defaultSettings(), ...(s.settings || {}) }, ads: Array.isArray(s.ads) ? s.ads : [] };
  let rates = defaultRates();
  if (payload?.rates) {
    // in auto mode the server sends live rows; edit the stored manual rows instead
    const { manualItems, live, ...stored } = payload.rates;
    rates = { ...rates, ...stored, items: manualItems || stored.items, auto: cleanAuto(stored.auto) };
  }
  return { content, screen, rates };
}
const serialize = (docs) => Object.fromEntries(Object.entries(docs).map(([k, v]) => [k, JSON.stringify(v)]));

export default function Admin() {
  const [session, setSession] = useState(null); // { authed, setupRequired, database }
  const [error, setError] = useState('');

  const check = useCallback(() => api.session().then(setSession).catch((e) => setError(e.message)), []);
  useEffect(() => { check(); }, [check]);

  const head = <Helmet><title>{`Admin — ${STORE.name}`}</title><meta name="robots" content="noindex, nofollow" /></Helmet>;
  if (error) return <div className="grid min-h-screen place-items-center bg-ivory p-6 text-center">{head}<div><p className="font-display text-3xl">Admin unavailable</p><p className="mt-2 text-sm text-muted">{error}</p><button type="button" onClick={() => { setError(''); check(); }} className="btn btn-dark mt-6">Try again</button></div></div>;
  if (!session) return <div className="grid min-h-screen place-items-center bg-ivory">{head}<Loader2 className="animate-spin text-muted" /></div>;
  if (!session.authed) return <>{head}<Login setupRequired={session.setupRequired} onDone={check} /></>;
  return <>{head}<Dashboard database={session.database} onSignedOut={check} /></>;
}

function Dashboard({ database, onSignedOut }) {
  const [docs, setDocs] = useState(null);
  const [saved, setSaved] = useState(null);
  const [versions, setVersions] = useState({});
  const [tab, setTab] = useState(() => (location.hash.slice(1) && TABS.some((t) => t.id === location.hash.slice(1)) ? location.hash.slice(1) : 'overview'));
  const [publishing, setPublishing] = useState(false);
  const [toast, setToast] = useState('');
  const [loadError, setLoadError] = useState('');

  const load = useCallback(async () => {
    setLoadError('');
    try {
      const payload = await api.content();
      const d = normalize(payload);
      setSaved(serialize(d));
      // new 20K row shows up as an unpublished change, so the shop checks it before it goes live
      setDocs({ ...d, rates: withGold20(d.rates) });
      setVersions(payload.versions || {});
    } catch (e) { setLoadError(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  // Live market prices (for the Auto rate mode and previews)
  const [spot, setSpot] = useState(null);
  const [spotState, setSpotState] = useState({ loading: false, error: '' });
  const loadSpot = useCallback(async (force = false) => {
    setSpotState({ loading: true, error: '' });
    try { const r = await api.liveRates(force); setSpot(r.spot); setSpotState({ loading: false, error: '' }); }
    catch (e) { setSpotState({ loading: false, error: e.message }); }
  }, []);
  useEffect(() => { loadSpot(); }, [loadSpot]);

  const go = (id) => { setTab(id); history.replaceState(null, '', `#${id}`); window.scrollTo({ top: 0 }); };

  const dirty = useMemo(() => {
    if (!docs || !saved) return [];
    return Object.keys(docs).filter((k) => JSON.stringify(docs[k]) !== saved[k]);
  }, [docs, saved]);

  // warn before leaving with unpublished changes
  useEffect(() => {
    if (!dirty.length) return undefined;
    const onBefore = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', onBefore);
    return () => window.removeEventListener('beforeunload', onBefore);
  }, [dirty.length]);

  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(''), 3000); return () => clearTimeout(t); }, [toast]);

  const setDoc = (name) => (fn) => setDocs((d) => ({ ...d, [name]: typeof fn === 'function' ? fn(d[name]) : fn }));

  const publish = async () => {
    setPublishing(true);
    const next = { ...versions };
    try {
      for (const name of dirty) {
        let value = docs[name];
        if (name === 'rates') value = { ...value, updatedAt: Date.now(), auto: cleanAuto(value.auto), items: value.items.map((r) => ({ ...r, price: Number(r.price) || 0 })) };
        if (name === 'content') value = { ...value, products: value.products.map((p) => ({ ...p, price: Number(p.price) || 0 })) };
        const r = await api.saveDoc(name, value, versions[name] ?? 0);
        next[name] = r.version;
        setDocs((d) => ({ ...d, [name]: value }));
        setSaved((s) => ({ ...s, [name]: JSON.stringify(value) }));
      }
      setVersions(next);
      setToast('Published — live on the website and TV');
    } catch (e) {
      if (e.status === 401) { window.alert('Your session expired. Please sign in again — your edits are kept in this tab until you reload.'); onSignedOut(); }
      else if (e.status === 409) { if (window.confirm(`${e.message}\n\nLoad the latest version now? (Your unpublished edits will be lost.)`)) load(); }
      else window.alert(e.message);
    }
    setPublishing(false);
  };

  const discard = () => { if (window.confirm('Discard all unpublished changes?')) { setDocs(Object.fromEntries(Object.entries(saved).map(([k, v]) => [k, JSON.parse(v)]))); } };
  const logout = async () => {
    if (dirty.length && !window.confirm('You have unpublished changes. Sign out anyway?')) return;
    await api.logout().catch(() => {});
    onSignedOut();
  };

  if (loadError) return <div className="grid min-h-screen place-items-center bg-ivory p-6 text-center"><div><p className="font-display text-3xl">Could not load content</p><p className="mt-2 text-sm text-muted">{loadError}</p><button type="button" onClick={load} className="btn btn-dark mt-6">Try again</button></div></div>;
  if (!docs) return <div className="grid min-h-screen place-items-center bg-ivory"><Loader2 className="animate-spin text-muted" /></div>;

  // Data for previews (what the TV / site will show after publishing)
  const previewData = {
    products: docs.content.products.filter((p) => !p.hidden),
    collections: docs.content.collections,
    store: refreshStoreDerived({ ...STORE, ...docs.content.store }),
    rates: docs.rates.mode === 'auto' && spot
      ? { ...docs.rates, live: true, updatedAt: spot.fetchedAt, items: computeLiveItems(spot, docs.rates.auto) }
      : { ...docs.rates, items: docs.rates.items.map((r) => ({ ...r, price: Number(r.price) || 0 })) },
  };

  const props = { docs, versions, database, go };
  const page = {
    overview: <OverviewTab {...props} />,
    store: <StoreTab content={docs.content} setContent={setDoc('content')} />,
    home: <HomeTab content={docs.content} setContent={setDoc('content')} />,
    products: <ProductsTab content={docs.content} setContent={setDoc('content')} />,
    collections: <CollectionsTab content={docs.content} setContent={setDoc('content')} />,
    rates: <RatesTab rates={docs.rates} setRates={setDoc('rates')} settings={docs.screen.settings} data={previewData} spot={spot} spotState={spotState} refreshSpot={() => loadSpot(true)} />,
    screen: <ScreenTab screen={docs.screen} setScreen={setDoc('screen')} data={previewData} />,
    settings: <SettingsTab docs={docs} database={database} onLogout={logout}
      replaceDocs={(d) => setDocs(normalize(d))}
      resetDocs={() => setDocs({ content: defaultContent(), screen: sampleScreen(), rates: defaultRates() })} />,
  }[tab];

  return (
    <div className="min-h-screen bg-ivory text-cocoa lg:grid lg:grid-cols-[260px_1fr]">
      {/* Sidebar / top bar */}
      <aside className="sticky top-0 z-30 border-b border-line bg-ivory/95 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:block lg:px-5 lg:py-6">
          <div>
            <p className="font-display text-lg tracking-[0.12em]">{STORE.wordmark}</p>
            <p className="text-xs text-muted">Admin panel</p>
          </div>
          <div className="flex items-center gap-1 lg:hidden">
            <a href="/" target="_blank" rel="noopener" aria-label="View website" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand"><ExternalLink size={16} /></a>
            <button type="button" onClick={logout} aria-label="Sign out" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand"><LogOut size={16} /></button>
          </div>
        </div>
        <nav aria-label="Admin sections" className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0">
          {TABS.map(({ id, label, Icon }) => {
            const changed = (id === 'rates' && dirty.includes('rates')) || (id === 'screen' && dirty.includes('screen')) || (['store', 'home', 'products', 'collections'].includes(id) && dirty.includes('content'));
            return (
              <button key={id} type="button" onClick={() => go(id)} aria-current={tab === id ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-3 rounded-2xl px-4 py-2.5 text-sm transition-colors ${tab === id ? 'bg-cocoa text-cream' : 'hover:bg-sand'}`}>
                <Icon size={16} /> {label}
                {changed && <span className="ml-auto h-2 w-2 rounded-full bg-gold" title="Unpublished changes" />}
              </button>
            );
          })}
        </nav>
        <div className="absolute inset-x-3 bottom-5 hidden gap-1 lg:grid">
          <a href="/" target="_blank" rel="noopener" className="flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm hover:bg-sand"><ExternalLink size={16} /> View website</a>
          <button type="button" onClick={logout} className="flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm hover:bg-sand"><LogOut size={16} /> Sign out</button>
        </div>
      </aside>

      <main className="min-w-0 px-4 pb-32 pt-6 sm:px-6 lg:px-10 lg:pt-10">
        <div className="mx-auto max-w-6xl">{page}</div>
      </main>

      {/* Publish bar */}
      <AnimatePresence>
        {dirty.length > 0 && (
          <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}
            className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-[22px] bg-cocoa px-5 py-3 text-cream shadow-2xl lg:left-[276px]">
            <p className="text-sm"><span className="mr-2 inline-block h-2 w-2 rounded-full bg-gold" />Unpublished changes: {dirty.map((d) => DOC_LABEL[d]).join(', ')}</p>
            <div className="flex gap-2">
              <button type="button" onClick={discard} disabled={publishing} className="rounded-full px-4 py-2 text-xs font-medium text-champagne hover:bg-champagne/10">Discard</button>
              <button type="button" onClick={publish} disabled={publishing} className="btn btn-light min-h-10 px-6 text-xs disabled:opacity-60">
                {publishing ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Publish
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div role="status" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="fixed left-1/2 top-4 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full bg-emerald-700 px-5 py-3 text-sm text-white shadow-xl">
            <Check size={15} /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
