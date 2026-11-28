import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { AnimatePresence, motion } from 'framer-motion';
import { Maximize, Pause, WifiOff } from 'lucide-react';
import { useScreenData } from '../ads/useScreenData';
import { adStatus, imageRef } from '../ads/defaults';
import { Showroom, ScreenChrome, hasRateBoard } from '../ads/AdSlide';
import { img } from '../data/images';
import { products as liveProducts } from '../data/products';
import { STORE } from '../data/store';

/** Decode the next ad's photo ahead of time (smooth slide changes). */
function preloadAd(ad) {
  let ref = imageRef(ad?.image);
  if (ad?.kind === 'product') ref = liveProducts.find((p) => p.id === ad.productId)?.images?.[0] || ref;
  const i = new Image();
  i.src = img(ref).src;
  i.decode?.().catch(() => {});
}

/** Keep the TV awake while the screen is showing (where supported). */
function useWakeLock() {
  useEffect(() => {
    let lock = null;
    const request = async () => {
      try { if ('wakeLock' in navigator && document.visibilityState === 'visible') lock = await navigator.wakeLock.request('screen'); } catch { /* not allowed */ }
    };
    request();
    const onVis = () => { if (document.visibilityState === 'visible') request(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { document.removeEventListener('visibilitychange', onVis); lock?.release?.().catch(() => {}); };
  }, []);
}

/** Hide the mouse cursor after a few idle seconds. */
function useIdleCursor(ms = 2500) {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    let t;
    const wake = () => { setIdle(false); clearTimeout(t); t = setTimeout(() => setIdle(true), ms); };
    wake();
    window.addEventListener('mousemove', wake);
    window.addEventListener('pointerdown', wake);
    return () => { clearTimeout(t); window.removeEventListener('mousemove', wake); window.removeEventListener('pointerdown', wake); };
  }, [ms]);
  return idle;
}

/**
 * /screen — full-screen ad loop for the in-store TV.
 * Shows live ads (enabled + inside their date window) in order, each for its
 * own duration. Updates instantly when the admin saves (same device), and
 * re-checks schedules every minute.
 */
export default function Screen() {
  const { ads, settings, rates, data, loading, offline } = useScreenData();
  const [now, setNow] = useState(() => new Date());
  const [pos, setPos] = useState(0); // grows forever so the stand always turns forward
  const [cycle, setCycle] = useState(0); // bumps on every slide change (restarts progress)
  const [paused, setPaused] = useState(false);
  const [hint, setHint] = useState(true);
  const rootRef = useRef(null);
  const idle = useIdleCursor();
  useWakeLock();

  // clock + schedule refresh
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);

  const board = hasRateBoard(settings, rates); // rates always on the left, ads on the right
  const live = useMemo(() => {
    const all = ads.filter((a) => adStatus(a, now) === 'live');
    const noRates = all.filter((a) => a.kind !== 'rates'); // the board already shows them
    return board && noRates.length ? noRates : all;
  }, [ads, now, board]);
  const safeIndex = live.length ? ((pos % live.length) + live.length) % live.length : 0;
  const current = live[safeIndex];
  const duration = Math.min(120, Math.max(3, Number(current?.duration) || 8));

  const go = useCallback((dir = 1) => {
    if (!live.length) return;
    setPos((p) => p + dir);
    setCycle((c) => c + 1);
  }, [live.length]);

  // advance after the current ad's duration
  useEffect(() => {
    if (!current || paused || live.length < 2) return;
    const t = setTimeout(() => go(1), duration * 1000);
    return () => clearTimeout(t);
  }, [current, paused, live.length, duration, go, cycle]);

  // decode the next ad's photo ahead of time
  useEffect(() => {
    if (live.length > 1) preloadAd(live[(safeIndex + 1) % live.length]);
  }, [live, safeIndex]);

  // hide the "tap for full screen" hint after a while
  useEffect(() => { const t = setTimeout(() => setHint(false), 6000); return () => clearTimeout(t); }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else rootRef.current?.requestFullscreen?.().catch(() => {});
    setHint(false);
  }, []);

  // keyboard: ← → navigate, space pause, F fullscreen
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === ' ') { e.preventDefault(); setPaused((p) => !p); }
      else if (e.key.toLowerCase() === 'f') toggleFullscreen();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, toggleFullscreen]);

  return (
    <div
      ref={rootRef}
      onClick={toggleFullscreen}
      className={`fixed inset-0 select-none overflow-hidden bg-cocoa ${idle ? 'cursor-none' : 'cursor-pointer'}`}
    >
      <Helmet>
        <title>{`Screen — ${STORE.name}`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <ScreenChrome settings={settings} rates={rates} store={data.store} now={now} progressKey={`${cycle}-${current?.id}`} duration={live.length > 1 ? duration : 0} paused={paused} light={current?.theme === 'light'} hideRates={board || current?.kind === 'rates'} reviewQr={!board}>
        <Showroom ads={live} data={{ ...data, rates }} pos={pos} cycle={cycle} board={board} />

        {!loading && !current && !board && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-cocoa text-center text-champagne">
            <p className="text-goldfoil font-script text-[5cqw]">Timeless Elegance</p>
            <p className="font-display text-[7cqw] font-semibold text-cream">{STORE.name}</p>
            <p className="mt-[1cqw] font-label text-[1.3cqw] uppercase tracking-[0.25em] text-champagne/70">
              {offline ? 'Waiting for connection…' : 'No live ads — add or enable ads in Admin → Screen ads'}
            </p>
          </div>
        )}
      </ScreenChrome>

      {offline && (
        <div className="pointer-events-none absolute right-6 top-28 z-30 flex items-center gap-2 rounded-full bg-cocoa/90 px-3 py-1.5 text-xs text-champagne" title="Showing the last saved ads">
          <WifiOff size={13} /> Offline — showing saved ads
        </div>
      )}
      {paused && (
        <div className="pointer-events-none absolute left-6 top-6 z-30 flex items-center gap-2 rounded-full bg-cream/90 px-4 py-2 text-sm text-cocoa">
          <Pause size={14} /> Paused — press Space
        </div>
      )}
      <AnimatePresence>
        {hint && (
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="pointer-events-none absolute bottom-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-cream/95 px-5 py-2.5 text-sm text-cocoa shadow-lg"
          >
            <Maximize size={14} /> Click anywhere for full screen · ← → to change · Space to pause
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
