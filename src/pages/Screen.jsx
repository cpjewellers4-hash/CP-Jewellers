import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { AnimatePresence, motion } from 'framer-motion';
import { Maximize, Pause, Phone, WifiOff } from 'lucide-react';
import { useScreenData } from '../ads/useScreenData';
import { INTRO_VIDEO, INTRO_VIDEO_WIDE, adStatus, buildPlaylist, imageRef, localDate, videoSrc } from '../ads/defaults';
import { Showroom, ScreenChrome, hasRateBoard } from '../ads/AdSlide';
import { img } from '../data/images';
import { products as liveProducts } from '../data/products';
import { STORE, phoneList } from '../data/store';

/**
 * Full-screen video: everything else fades away while the clip plays, then
 * comes back when it ends (the screen moves on to the next ad).
 */
/** Store phone numbers over a full-screen video (editable in the ad, no need to re-edit the clip). */
function PhoneStrip({ text, top }) {
  if (!text) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: top ? -20 : 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className={`absolute inset-x-0 z-10 flex items-center justify-center gap-[1.6vmin] px-[4vmin] py-[2.4vmin] ${top ? 'top-0 bg-gradient-to-b' : 'bottom-0 bg-gradient-to-t'} from-[#080504] via-[#080504]/90 to-[#080504]/0`}
    >
      <span className="grid h-[6vmin] w-[6vmin] shrink-0 place-items-center rounded-full bg-[#D9B56F] text-[#2a1d16]"><Phone className="h-[3vmin] w-[3vmin]" /></span>
      <p className="font-display text-[4.6vmin] leading-tight tracking-[0.02em] text-[#F6EFE6]">
        <span className="mr-[1.4vmin] font-label text-[2vmin] uppercase tracking-[0.3em] text-[#D9B56F]">Call</span>
        {text}
      </p>
    </motion.div>
  );
}

function FullScreenVideo({ src, poster, loop, paused, onEnded, phones = '', phonesTop = false }) {
  const ref = useRef(null);
  // the brand intro has a landscape cut that fills a normal TV edge to edge
  const landscape = typeof window !== 'undefined' && window.innerWidth > window.innerHeight;
  const file = src === INTRO_VIDEO && landscape ? INTRO_VIDEO_WIDE : src;
  const fills = file === INTRO_VIDEO_WIDE;
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (paused) v.pause?.();
    else v.play?.().catch(() => {});
  }, [paused]);
  return (
    <motion.div
      className="absolute inset-0 z-40 grid place-items-center overflow-hidden bg-[#080504]"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* any other clip: its photo, softly blurred, fills the screen behind it — no black bars */}
      {!fills && poster && (
        <img src={poster} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover" style={{ filter: 'blur(36px) brightness(.45) saturate(1.1)' }} />
      )}
      {!fills && <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 55% 75% at 50% 50%, rgba(217,181,111,.14), rgba(8,5,4,.55) 75%)' }} />}
      <motion.video
        ref={ref} src={file} poster={fills ? undefined : poster} muted playsInline autoPlay loop={loop}
        onEnded={onEnded} onError={onEnded}
        initial={{ scale: fills ? 1.03 : 0.96 }} animate={{ scale: 1 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className={fills ? 'absolute inset-0 h-full w-full object-cover' : 'relative h-full max-w-full object-contain shadow-[0_0_120px_-20px_rgba(217,181,111,.35)]'}
      />
      <PhoneStrip text={phones} top={phonesTop} />
    </motion.div>
  );
}

/* ---------- "play once" ads ----------
 * playMode 'start': plays one time each time the screen is opened.
 * playMode 'daily': plays one time a day on this TV (remembered in localStorage).
 */
const isOnce = (ad) => ad?.playMode === 'start' || ad?.playMode === 'daily';
const DAILY_KEY = 'cp-screen-played-today';
function readDaily(today) {
  try { const d = JSON.parse(localStorage.getItem(DAILY_KEY)); return d?.date === today && Array.isArray(d.ids) ? d.ids : []; } catch { return []; }
}
function writeDaily(today, id) {
  try { localStorage.setItem(DAILY_KEY, JSON.stringify({ date: today, ids: [...new Set([...readDaily(today), id])] })); } catch { /* storage blocked */ }
}

/** Decode the next ad's photo ahead of time (smooth slide changes). */
function preloadAd(ad) {
  let ref = imageRef(ad?.image);
  if (ad?.kind === 'product') ref = liveProducts.find((p) => p.id === ad.productId)?.images?.[0] || ref;
  const i = new Image();
  i.src = img(ref, { marked: ad?.kind === 'product' }).src;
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
  const [playedNow, setPlayedNow] = useState(() => new Set()); // 'start' ads already shown since the screen opened
  const [dailyTick, setDailyTick] = useState(0); // re-read the daily list after writing to it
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
  const today = localDate(now);
  const playedToday = useMemo(() => new Set(readDaily(today)), [today, dailyTick]); // eslint-disable-line react-hooks/exhaustive-deps
  const played = useCallback((a) => (a.playMode === 'start' && playedNow.has(a.id)) || (a.playMode === 'daily' && playedToday.has(a.id)), [playedNow, playedToday]);
  const live = useMemo(() => {
    const all = ads.filter((a) => adStatus(a, now) === 'live' && !played(a));
    const noRates = all.filter((a) => a.kind !== 'rates'); // the board already shows them
    return buildPlaylist(board && noRates.length ? noRates : all); // repeats / every Nth round / play-after rules
  }, [ads, now, board, played]);
  const safeIndex = live.length ? ((pos % live.length) + live.length) % live.length : 0;
  const current = live[safeIndex];
  const duration = Math.min(120, Math.max(3, Number(current?.duration) || 8));
  // video ads play full screen by default (turn off per ad in the editor)
  const fullVideo = !!(current && videoSrc(current.video) && current.fullVideo !== false);

  const go = useCallback((dir = 1) => {
    if (!live.length) return;
    if (current && isOnce(current)) {
      // this ad is done: drop it, and land on the ad that came after it (the stand keeps turning forward)
      const restLen = live.filter((a) => a.id !== current.id).length;
      const before = live.slice(0, safeIndex).filter((a) => a.id === current.id).length;
      if (current.playMode === 'daily') { writeDaily(today, current.id); setDailyTick((t) => t + 1); }
      else setPlayedNow((s) => new Set(s).add(current.id));
      if (restLen) {
        const target = (((safeIndex - before + (dir > 0 ? 0 : -1)) % restLen) + restLen) % restLen;
        setPos((p) => { let n = p + 1; while (((n % restLen) + restLen) % restLen !== target) n++; return n; });
      } else setPos((p) => p + 1);
      setCycle((c) => c + 1);
      return;
    }
    setPos((p) => p + dir);
    setCycle((c) => c + 1);
  }, [live, current, safeIndex, today]);

  // advance after the current ad's duration (full-screen videos move on when they end;
  // the long timer is only a safety net in case the clip never reports "ended")
  useEffect(() => {
    if (!current || paused || live.length < 2) return;
    const t = setTimeout(() => go(1), (fullVideo ? Math.max(duration, 90) : duration) * 1000);
    return () => clearTimeout(t);
  }, [current, paused, live.length, duration, go, cycle, fullVideo]);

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

      <div className={`absolute inset-0 transition-opacity duration-700 ${fullVideo ? 'opacity-0' : 'opacity-100'}`} aria-hidden={fullVideo || undefined}>
      <ScreenChrome settings={settings} rates={rates} store={data.store} now={now} progressKey={`${cycle}-${current?.id}`} duration={live.length > 1 && !fullVideo ? duration : 0} paused={paused} light={current?.theme === 'light'} hideRates={board || current?.kind === 'rates'} reviewQr={!board}>
        <Showroom ads={live} data={{ ...data, rates }} pos={pos} cycle={cycle} board={board} videoOff={fullVideo} />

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
      </div>

      <AnimatePresence>
        {fullVideo && (
          <FullScreenVideo key={`${current.id}-${cycle}`} src={videoSrc(current.video)} poster={img(imageRef(current.image)).src}
            loop={live.length < 2 && !isOnce(current)} paused={paused} onEnded={() => go(1)}
            phones={current.phoneStrip ? (String(current.phoneText || '').trim() || phoneList(data.store).join('  ·  ')) : ''} phonesTop={current.phonePos === 'top'} />
        )}
      </AnimatePresence>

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
