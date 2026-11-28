import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import './animations/gsapConfig';
import { ScrollTrigger, lockScroll, scrollToTop } from './animations/gsapConfig';
import { curtainVariants } from './animations/pageTransitions';
import { useUI } from './store/cartStore';
import SmoothScroll from './components/SmoothScroll';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import RateBand from './components/RateBand';
import CartDrawer from './components/CartDrawer';
import SearchOverlay from './components/SearchOverlay';
import Toast from './components/Toast';
import BackToTop from './components/BackToTop';
import Home from './pages/Home';

const loadCollection = () => import('./pages/Collection');
const loadProduct = () => import('./pages/ProductDetails');
const loadAbout = () => import('./pages/About');
const loadEditorial = () => import('./pages/Editorial');
const loadContact = () => import('./pages/Contact');
const loadAccount = () => import('./pages/Account');
const loadCheckout = () => import('./pages/Checkout');
const loadNotFound = () => import('./pages/NotFound');
const PAGE_IMPORTS = [loadCollection, loadProduct, loadAbout, loadEditorial, loadContact, loadAccount, loadCheckout, loadNotFound];

const Collection = lazy(loadCollection);
const ProductDetails = lazy(loadProduct);
const About = lazy(loadAbout);
const Editorial = lazy(loadEditorial);
const Contact = lazy(loadContact);
const Account = lazy(loadAccount);
const Checkout = lazy(loadCheckout);
const NotFound = lazy(loadNotFound);
// Standalone tools (no site chrome, loader or smooth scroll)
const Screen = lazy(() => import('./pages/Screen'));
const Admin = lazy(() => import('./pages/Admin'));
const isStandalone = (path) => /^\/(screen|admin)(\/|$)/.test(path);

export default function App() {
  const location = useLocation();
  const standalone = isStandalone(location.pathname);
  const [loading, setLoading] = useState(() => !isStandalone(window.location.pathname));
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

  // Recalculate trigger positions once late images/fonts settle
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    return () => window.removeEventListener('load', refresh);
  }, []);

  const onExitComplete = () => {
    if (location.hash) {
      requestAnimationFrame(() => document.querySelector(location.hash)?.scrollIntoView());
    } else {
      scrollToTop(true);
    }
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  if (standalone) {
    return (
      <Suspense fallback={<div className="fixed inset-0 bg-cocoa" />}>
        <Routes location={location}>
          <Route path="/screen" element={<Screen />} />
          <Route path="/admin/*" element={<Admin />} />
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
            <Route path="/account" element={<Account />} />
            <Route path="/checkout" element={<Checkout />} />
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
