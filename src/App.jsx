import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigationType } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import './animations/gsapConfig';
import { ScrollTrigger, lockScroll, scrollToTop, scrollToY } from './animations/gsapConfig';
import { curtainVariants } from './animations/pageTransitions';
import { useUI } from './store/cartStore';
import SmoothScroll from './components/SmoothScroll';
import Preloader from './components/Preloader';
import { useAutoUpdate, wasAutoReloaded } from './hooks/useAutoUpdate';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import RateBand from './components/RateBand';
import CartDrawer from './components/CartDrawer';
import SearchOverlay from './components/SearchOverlay';
import Toast from './components/Toast';
import BackToTop from './components/BackToTop';
import ContentGuard from './components/ContentGuard';
import Home from './pages/Home';

const loadCollection = () => import('./pages/Collection');
const loadProduct = () => import('./pages/ProductDetails');
const loadAbout = () => import('./pages/About');
const loadEditorial = () => import('./pages/Editorial');
const loadContact = () => import('./pages/Contact');
const loadNotFound = () => import('./pages/NotFound');
const loadRates = () => import('./pages/Rates');
const PAGE_IMPORTS = [loadCollection, loadProduct, loadAbout, loadEditorial, loadContact, loadNotFound, loadRates];

const Collection = lazy(loadCollection);
const ProductDetails = lazy(loadProduct);
const About = lazy(loadAbout);
const Editorial = lazy(loadEditorial);
const Contact = lazy(loadContact);
const NotFound = lazy(loadNotFound);
const Rates = lazy(loadRates);
// Standalone tools (no site chrome, loader or smooth scroll)
const Screen = lazy(() => import('./pages/Screen'));
const WaRedirect = lazy(() => import('./pages/WaRedirect'));
const ReviewRedirect = lazy(() => import('./pages/ReviewRedirect'));
const Admin = lazy(() => import('./pages/Admin'));
/* ---- scroll positions per history entry (kept for the browser session) ---- */
const POS_KEY = 'cp-scroll-positions';
const positions = (() => { try { return JSON.parse(sessionStorage.getItem(POS_KEY)) || {}; } catch { return {}; } })();
let persistTimer = 0;
function savePosition(key, y, now = true) {
  if (!key) return;
  positions[key] = Math.round(y);
  const persist = () => {
    const keys = Object.keys(positions);
    if (keys.length > 60) delete positions[keys[0]]; // keep it small
    try { sessionStorage.setItem(POS_KEY, JSON.stringify(positions)); } catch { /* storage blocked */ }
  };
  clearTimeout(persistTimer);
  if (now) persist(); else persistTimer = setTimeout(persist, 300);
}
const readPosition = (key) => (key && Number.isFinite(positions[key]) ? positions[key] : null);

/**
 * Scroll back to y. The page grows while images and sections mount, and
 * ScrollTrigger refreshes can nudge the scroll, so keep re-checking for a
 * moment — and stop as soon as the visitor scrolls themselves.
 */
let cancelRestore = null;
function restorePosition(y, onDone) {
  cancelRestore?.();
  const start = performance.now();
  let measured = false;
  let timer = 0;
  const stop = () => {
    clearTimeout(timer);
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => window.removeEventListener(e, stop));
    cancelRestore = null;
    onDone?.();
  };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => window.addEventListener(e, stop, { passive: true }));
  cancelRestore = stop;
  const check = () => {
    const tallEnough = document.documentElement.scrollHeight - window.innerHeight >= y - 2;
    if (tallEnough && !measured) { measured = true; ScrollTrigger.refresh(); }
    if (Math.abs(window.scrollY - y) > 30) scrollToY(y);
    if (performance.now() - start < 2500) timer = setTimeout(check, 150);
    else stop();
  };
  scrollToY(y);
  timer = setTimeout(check, 50);
}

const isStandalone = (path) => /^\/(screen|admin|w|review)(\/|$)/.test(path);

export default function App() {
  const location = useLocation();
  const navType = useNavigationType(); // 'POP' = browser back / forward
  const standalone = isStandalone(location.pathname);
  // after an automatic refresh (new content / new version) skip the intro animation
  const [skipIntro] = useState(() => wasAutoReloaded());
  const [loading, setLoading] = useState(() => !isStandalone(window.location.pathname) && !skipIntro);
  const setReady = useUI((s) => s.setReady);
  const ready = useUI((s) => s.ready);
  const overlayOpen = useUI((s) => s.cartOpen || s.searchOpen || s.menuOpen);
  const firstRoute = useRef(true);
  const [curtainKey, setCurtainKey] = useState(0);

  // Loader starts fading → hero animates in underneath.
  const onReveal = useCallback(() => {
    setReady();
    ScrollTrigger.refresh();
  }, [setReady]);
  useEffect(() => { if (skipIntro) onReveal(); }, [skipIntro, onReveal]);
  // keep the open site up to date by itself (no manual reload)
  useAutoUpdate(!standalone);
  // Loader fully gone → unmount it and unlock scrolling.
  const onLoaded = useCallback(() => setLoading(false), []);

  // Warm up the other route chunks when the browser is idle, so the first
  // navigation never shows an empty frame while code downloads.
  useEffect(() => {
    if (loading || standalone) return;
    const warm = () => PAGE_IMPORTS.forEach((load) => load().catch(() => {}));
    const id = 'requestIdleCallback' in window ? window.requestIdleCallback(warm, { timeout: 4000 }) : setTimeout(warm, 2500);
    return () => ('cancelIdleCallback' in window ? window.cancelIdleCallback(id) : clearTimeout(id));
  }, [loading, standalone]);

  // One place decides whether page scrolling is locked.
  useEffect(() => { lockScroll(!standalone && (overlayOpen || loading)); }, [overlayOpen, loading, standalone]);

  // Curtain sweep on route change (not on first paint)
  useEffect(() => {
    if (firstRoute.current || standalone) { firstRoute.current = false; return; }
    setCurtainKey((k) => k + 1);
  }, [location.pathname]);

  // Remember where each history entry was scrolled to, so Back / Forward
  // returns to the same spot instead of the top of the page.
  // The first render with a new location happens before any scroll reset or
  // restore, so that is where the old position is saved and the target read.
  const lastKey = useRef(location.key);
  const nav = useRef({ target: null, busy: false });
  if (lastKey.current !== location.key) {
    savePosition(lastKey.current, window.scrollY);
    nav.current = { target: navType === 'POP' ? readPosition(location.key) : null, busy: true };
    lastKey.current = location.key;
  }
  const settle = useCallback(() => { nav.current.busy = false; }, []);
  // safety net: never stay "busy" if no page transition runs (e.g. same page)
  useEffect(() => {
    const t = setTimeout(settle, 4000);
    return () => clearTimeout(t);
  }, [location.key, settle]);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; if (!nav.current.busy) savePosition(lastKey.current, window.scrollY, false); });
    };
    const onHide = () => savePosition(lastKey.current, window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', onHide);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('pagehide', onHide); };
  }, []);

  // Recalculate trigger positions once late images/fonts settle
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    return () => window.removeEventListener('load', refresh);
  }, []);

  const onExitComplete = () => {
    const { target } = nav.current;
    if (target != null) {
      restorePosition(target, settle);
    } else {
      if (location.hash) requestAnimationFrame(() => document.querySelector(location.hash)?.scrollIntoView());
      else scrollToTop(true);
      setTimeout(settle, 400);
    }
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  if (standalone) {
    return (
      <Suspense fallback={<div className="fixed inset-0 bg-cocoa" />}>
        <Routes location={location}>
          <Route path="/screen" element={<Screen />} />
          <Route path="/admin/*" element={<Admin />} />
          <Route path="/w/:id" element={<WaRedirect />} />
          <Route path="/review/:n" element={<ReviewRedirect />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <>
      <a href="#main" className="label fixed left-4 top-4 z-[1001] -translate-y-24 bg-cocoa px-4 py-3 text-cream focus:translate-y-0">Skip to content</a>
      <SmoothScroll />
      {loading && <Preloader onReveal={onReveal} onDone={onLoaded} />}

      <RateBand />
      <Navbar ready={ready} />
      <div style={{ paddingTop: 'var(--band-h, 0px)' }}>
      <AnimatePresence mode="wait" onExitComplete={onExitComplete}>
        <Suspense key={location.pathname} fallback={<div className="min-h-screen" />}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/jewellery" element={<Collection />} />
            <Route path="/collections" element={<Collection />} />
            <Route path="/collections/:slug" element={<Collection />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/our-story" element={<About />} />
            <Route path="/editorial" element={<Editorial />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/rates" element={<Rates />} />
            <Route path="/account" element={<Navigate to="/" replace />} />
            <Route path="/checkout" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AnimatePresence>
      </div>
      <Footer />

      <CartDrawer />
      <SearchOverlay />
      <Toast />
      <BackToTop />
      <ContentGuard />

      {curtainKey > 0 && (
        <motion.div
          key={curtainKey}
          aria-hidden
          variants={curtainVariants}
          initial="initial"
          animate="animate"
          className="pointer-events-none fixed inset-0 z-[80] bg-cocoa"
        />
      )}
    </>
  );
}
