// "Showroom" — the in-store TV design: every slide is a card on a 3D rotating
// display stand under a spotlight, reflected on a glossy floor. The card in
// front is described in large type on the left. Sized in container units
// (cqw / cqh) so admin previews and the TV match; transform/opacity only.
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone } from 'lucide-react';
import { img } from '../data/images';
import { STORE, phoneList, reviewShortLink, storeLocations, whatsappUrl } from '../data/store';
import { formatPrice } from '../data/products';
import { imageRef, isStdKind, videoSrc } from './defaults';
import Qr from './Qr';
import ImageMark from '../components/ImageMark';

const EASE = [0.22, 1, 0.36, 1];
const fmtTime = (ts) => (ts ? new Date(ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '');
const GOLD = '#d9b56f';

/** Resolve product spotlights into a normal ad (title, photo, price…). */
export function resolveAd(ad, data = {}) {
  if (ad.kind !== 'product') return ad;
  const p = (data.products || []).find((x) => x.id === ad.productId);
  if (!p) return { ...ad, title: ad.productId ? 'Product not found' : 'Choose a product', subtitle: 'Pick a product for this spotlight in the editor.', _missing: true };
  const col = (data.collections || []).find((c) => c.slug === p.category);
  const desc = p.description && p.description.length > 120 ? `${p.description.slice(0, 117)}…` : p.description;
  return { ...ad, title: p.name, subtitle: ad.subtitle || desc, image: p.images?.[0], badge: ad.badge || col?.name || '', price: ad.price || '' };
}

/** WhatsApp link for an ad: "I'd like to know about …" (+ product link). */
export function adWhatsApp(ad, data = {}) {
  if (!ad || !isStdKind(ad.kind) || ad.waQr === false) return '';
  const s = data.store || STORE;
  const a = resolveAd(ad, data);
  const link = ad.kind === 'product' && ad.productId && typeof window !== 'undefined' ? `\n${window.location.origin}/product/${ad.productId}` : '';
  const p = ad.kind === 'product' ? (data.products || []).find((x) => x.id === ad.productId) : null;
  const meta = p ? [p.karat && `Carat: ${p.karat}`, p.tag && `Tag no.: ${p.tag}`].filter(Boolean).join('  |  ') : '';
  const text = (ad.waText || '').trim() || `Namaste ${s.name},\n\nMujhe *${a.title || 'aapki jewellery'}* ke baare mein jaanna hai.${meta ? `\n${meta}` : ''}\n\nKripya details aur aaj ka price bhejiye.${link}\n\nDhanyavaad!`;
  return whatsappUrl(text, s);
}

/** Short link printed in the QR (keeps the code big and easy to scan from afar). */
const adQrLink = (ad) => (typeof window !== 'undefined' ? `${window.location.origin}/w/${ad.id || 'new'}` : '');

function useCountdown(to) {
  const end = to ? new Date(to).getTime() : NaN;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!Number.isFinite(end)) return undefined;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [end]);
  if (!Number.isFinite(end)) return null;
  const left = Math.max(0, end - now);
  return { d: Math.floor(left / 864e5), h: Math.floor(left / 36e5) % 24, m: Math.floor(left / 6e4) % 60, s: Math.floor(left / 1e3) % 60, over: left === 0 };
}

/** Days / hours / minutes / seconds tiles. */
function Countdown({ to, size = 'sm', light = false, align = 'center' }) {
  const c = useCountdown(to);
  if (!c) return null;
  const soft = light ? 'text-[#6e5f52]' : 'text-[#cdbfae]';
  if (c.over) return <p className={`font-label text-[calc(1*var(--u))] font-semibold uppercase tracking-[0.28em] ${soft}`}>Offer ended</p>;
  const big = size === 'lg';
  return (
    <div className={`flex items-center gap-[calc(0.6*var(--u))] ${align === 'start' ? 'justify-start' : 'justify-center'}`}>
      <span className={`mr-[calc(0.4*var(--u))] font-label font-semibold uppercase tracking-[0.24em] ${big ? 'text-[calc(0.85*var(--u))]' : 'text-[calc(0.7*var(--u))]'} ${soft}`}>Ends in</span>
      {[[c.d, 'Days'], [c.h, 'Hrs'], [c.m, 'Min'], [c.s, 'Sec']].map(([v, l]) => (
        <div key={l} className={`flex flex-col items-center rounded-[calc(0.6*var(--u))] ${big ? 'min-w-[calc(5.4*var(--u))] px-[calc(0.8*var(--u))] py-[calc(0.6*var(--u))]' : 'min-w-[calc(4*var(--u))] px-[calc(0.55*var(--u))] py-[calc(0.4*var(--u))]'}`}
          style={{ background: 'linear-gradient(160deg, rgba(217,181,111,.24), rgba(217,181,111,.08))', boxShadow: 'inset 0 0 0 1px rgba(217,181,111,.5)' }}>
          <span className={`font-display tabular-nums leading-none ${big ? 'text-[calc(2.6*var(--u))]' : 'text-[calc(1.6*var(--u))]'}`} style={{ color: GOLD }}>{String(v).padStart(2, '0')}</span>
          <span className={`mt-[calc(0.25*var(--u))] font-label uppercase tracking-[0.18em] ${big ? 'text-[calc(0.68*var(--u))]' : 'text-[calc(0.56*var(--u))]'} ${soft}`}>{l}</span>
        </div>
      ))}
    </div>
  );
}

/** Muted looping clip; only the card in front actually plays. */
function AdVideo({ src, poster, play }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (play) v.play?.().catch(() => {});
    else v.pause?.();
  }, [play, src]);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline autoPlay={play} preload={play ? 'auto' : 'metadata'} className="absolute inset-0 h-full w-full object-cover" />;
}

/** White QR tile on the front card: scan → WhatsApp chat about this piece. */
function WaTile({ ad }) {
  return (
    <div className="absolute bottom-[calc(0.9*var(--u))] right-[calc(0.9*var(--u))] z-10 flex flex-col items-center rounded-[calc(0.8*var(--u))] bg-white p-[calc(0.5*var(--u))] shadow-[0_calc(0.6*var(--u))_calc(1.4*var(--u))_-calc(0.5*var(--u))_rgba(0,0,0,.65)]">
      <Qr value={adQrLink(ad)} className="aspect-square w-[calc(6.4*var(--u))]" />
      <span className="mt-[calc(0.3*var(--u))] flex items-center gap-[calc(0.3*var(--u))] font-label text-[calc(0.56*var(--u))] font-semibold uppercase tracking-[0.12em] text-[#1f8f4e]">
        <span className="h-[calc(0.45*var(--u))] w-[calc(0.45*var(--u))] rounded-full bg-[#25d366]" /> Ask on WhatsApp
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stage                                                               */
/* ------------------------------------------------------------------ */

function Stage({ light, cx = '71%' }) {
  return (
    <div className={`absolute inset-0 overflow-hidden ${light ? 'bg-[#f3ece3]' : 'bg-[#0b0908]'}`}>
      {/* spotlight cone */}
      <div data-tv="cx" className="absolute top-[-20cqh] h-[120cqh] w-[calc(60*var(--u))] -translate-x-1/2"
        style={{ left: cx, background: light
          ? 'radial-gradient(ellipse 50% 70% at 50% 0%, rgba(255,255,255,.95), rgba(255,255,255,0) 70%)'
          : 'radial-gradient(ellipse 50% 70% at 50% 0%, rgba(255,236,200,.22), rgba(255,236,200,0) 70%)' }} />
      {/* floor */}
      <div className="absolute inset-x-0 bottom-0 h-[34cqh]"
        style={{ background: light
          ? 'linear-gradient(180deg, rgba(220,205,186,0) 0%, rgba(220,205,186,.55) 100%)'
          : 'linear-gradient(180deg, rgba(40,30,24,0) 0%, rgba(40,30,24,.85) 100%)' }} />
      {/* floor glow under the stand */}
      <div data-tv="glow" className="absolute top-[66cqh] h-[14cqh] w-[calc(40*var(--u))] -translate-x-1/2 rounded-[50%]"
        style={{ left: cx, background: light ? 'radial-gradient(ellipse at center, rgba(255,255,255,.9), rgba(255,255,255,0) 70%)' : 'radial-gradient(ellipse at center, rgba(217,181,111,.18), rgba(217,181,111,0) 70%)' }} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Cards                                                               */
/* ------------------------------------------------------------------ */

function CardFace({ ad, data, front, near = false, hideTitle = false, videoOff = false }) {
  if (ad.kind === 'rates') {
    const r = (data.rates?.items || []).find((x) => x.price > 0) || data.rates?.items?.[0];
    return (
      <div className="flex h-full flex-col items-center justify-center bg-[linear-gradient(150deg,#f6e2b0,#d4a85a_55%,#9c7231)] p-[calc(1.6*var(--u))] text-center text-[#2a1d12]">
        <p className="font-label text-[calc(0.9*var(--u))] font-semibold uppercase tracking-[0.3em]">Today</p>
        <p className="mt-[calc(0.6*var(--u))] text-[calc(1.6*var(--u))]">आज का भाव</p>
        <p className="mt-[calc(1.4*var(--u))] font-display text-[calc(3.2*var(--u))] font-semibold leading-none">{r?.label || 'Gold'}</p>
        <p className="mt-[calc(0.8*var(--u))] font-display text-[calc(2.4*var(--u))]">{r?.price ? formatPrice(r.price) : '—'}</p>
        {r?.unit && <p className="mt-[calc(0.3*var(--u))] text-[calc(0.9*var(--u))] uppercase tracking-[0.2em]">per {r.unit}</p>}
      </div>
    );
  }
  if (ad.kind === 'visit') {
    const s = data.store || STORE;
    return (
      <div className="relative flex h-full flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top,#fffaf2,#f1e6d6)] p-[calc(1.6*var(--u))] text-center text-[#2a1d12]">
        <div className="pointer-events-none absolute inset-[calc(0.9*var(--u))] rounded-[calc(0.7*var(--u))] border border-[#b8904e]/45" />
        <p className="font-display text-[calc(1.5*var(--u))] tracking-[0.12em]">{s.wordmark || s.name}</p>
        <p className="mt-[calc(0.2*var(--u))] text-[calc(0.85*var(--u))] text-[#6e5f52]">{s.hindiName}</p>
        <div className="mt-[calc(1.2*var(--u))] rounded-[calc(0.8*var(--u))] bg-white p-[calc(0.7*var(--u))] shadow-[0_calc(0.6*var(--u))_calc(1.6*var(--u))_-calc(0.8*var(--u))_rgba(60,40,20,.45)]">
          <Qr value={s.mapsUrl} className="aspect-square w-[calc(12.5*var(--u))]" />
        </div>
        <p className="mt-[calc(1.1*var(--u))] font-label text-[calc(0.85*var(--u))] font-semibold uppercase tracking-[0.3em] text-[#9a7436]">Scan to visit</p>
      </div>
    );
  }
  const a = resolveAd(ad, data);
  return (
    <div className="relative h-full overflow-hidden bg-[#1a1411]">
      {videoSrc(a.video) && front && !videoOff ? (
        <AdVideo src={videoSrc(a.video)} poster={img(imageRef(a.image)).src} play={front} />
      ) : (
        <img src={img(imageRef(a.image), { marked: ad.kind === 'product' }).src} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover"
          style={front ? { animation: `ad-kenburns ${Math.max(5, (ad.duration || 8) + 2)}s linear forwards` } : undefined} />
      )}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(180deg,transparent,rgba(0,0,0,.55))]" />
      {ad.kind === 'product' && <ImageMark photos={[imageRef(a.image)]} store={data.store || STORE} passThrough />}
      {a.badge && (ad.kind === 'offer'
        ? <span className="absolute left-[calc(1*var(--u))] top-[calc(1*var(--u))] rounded-full bg-[linear-gradient(135deg,#f6e3b4,#c99a52)] px-[calc(1*var(--u))] py-[calc(0.4*var(--u))] font-label text-[calc(0.75*var(--u))] font-bold uppercase tracking-[0.24em] text-[#2a1d12] shadow-[0_calc(0.4*var(--u))_calc(1*var(--u))_-calc(0.3*var(--u))_rgba(0,0,0,.6)]">{a.badge}</span>
        : <span className="absolute left-[calc(1*var(--u))] top-[calc(1*var(--u))] rounded-full bg-[#120d09]/70 px-[calc(0.9*var(--u))] py-[calc(0.35*var(--u))] font-label text-[calc(0.7*var(--u))] font-semibold uppercase tracking-[0.24em] text-[#e9cf98] ring-1 ring-[#d9b56f]/40 backdrop-blur-sm">{a.badge}</span>)}
      {!hideTitle && <p className="absolute inset-x-[calc(1.2*var(--u))] bottom-[calc(1*var(--u))] truncate font-display text-[calc(1.25*var(--u))] text-white/90">{a.title}</p>}
    </div>
  );
}

function Card({ ad, data, front, near = false, light, softReflect = false, dim = 0, videoOff = false }) {
  return (
    <div className={`h-full w-full rounded-[calc(1.4*var(--u))] p-[calc(0.32*var(--u))] ${light ? 'shadow-[0_3cqh_5cqh_-2cqh_rgba(80,60,40,.45)]' : 'shadow-[0_3cqh_6cqh_-2cqh_rgba(0,0,0,.9)]'}`}
      style={{
        background: 'linear-gradient(145deg, #f6e3b4 0%, #b8894a 28%, #f1d9a0 52%, #8f6630 78%, #e6c788 100%)',
        // a live reflection of a playing video is costly on TV hardware — skip it there
        WebkitBoxReflect: videoSrc(ad.video) && front ? undefined : `below 1.4cqh linear-gradient(transparent ${softReflect ? '86%' : '62%'}, ${light ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.22)'})`,
      }}>
      <div className="relative h-full w-full overflow-hidden rounded-[calc(1.1*var(--u))]">
        <CardFace ad={ad} data={data} front={front} near={near} hideTitle={softReflect && front} videoOff={videoOff} />
        {front && isStdKind(ad.kind) && ad.waQr !== false && <WaTile ad={ad} />}
        {/* glass gloss */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,.16)_0%,rgba(255,255,255,0)_38%)]" />
        {/* light sweep across the card that comes to the front */}
        {front && (
          <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.28),rgba(255,255,255,0))]"
            style={{ animation: 'ad-sheen 2.6s cubic-bezier(.4,0,.2,1) 1.5s both' }} />
        )}
        {/* side cards sit in shadow (no see-through grey) */}
        <div className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-[1200ms]" style={{ opacity: dim }} />
      </div>
    </div>
  );
}

// Card size follows the screen shape so it never crowds the caption on wide/short windows.
const CARD_W = 'var(--card-w)'; // see .tv-scope in index.css
const CARD_H = 'var(--card-h)';

/** 3D ring of cards. `pos` grows forever so the stand never spins backwards on wrap. */
function Carousel({ ads, data, pos, light, still = false, cx = '71%', top = '17cqh', softReflect = false, videoOff = false }) {
  // A ring of 6–8 positions. Each position shows the playlist item nearest to
  // it, so the card in front is always ads[pos] (what the info panel describes)
  // and long playlists (repeats) never make the ring huge — cards out of view
  // change quietly behind the stand.
  const len = ads.length;
  if (!len) return null;
  const n = Math.min(len * Math.ceil(6 / len), 8);
  const slots = Array.from({ length: n }, (_, s) => {
    let d = (((s - pos) % n) + n) % n;
    if (d >= n / 2) d -= n; // offset from the front: … -2 -1 0 1 2 …
    const p = pos + d;
    return ads[((p % len) + len) % len];
  });
  const angle = 360 / n;
  const radius = Math.max(26, 11 / Math.tan(Math.PI / n) + 4); // cqw
  const frontSlot = ((pos % n) + n) % n;
  return (
    <div data-tv="carousel" className="absolute h-[44cqh] w-0" style={{ left: cx, top, perspective: 'calc(var(--card-w) * 5)', perspectiveOrigin: '50% 30%' }}>
      <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d', transform: `translateZ(calc(var(--card-w) * -${(radius / 22).toFixed(3)})) rotateY(${-pos * angle}deg)`, transition: still ? 'none' : 'transform 1.6s cubic-bezier(.65,0,.25,1)' }}>
        {slots.map((ad, i) => {
          const dist = Math.abs((((i - frontSlot) % n) + n + n / 2) % n - n / 2); // 0 = front
          const front = dist === 0;
          return (
            <div key={`${ad.id}-${i}`} className="absolute top-0"
              style={{
                width: CARD_W, height: CARD_H, left: `calc(${CARD_W} / -2)`,
                transform: `rotateY(${i * angle}deg) translateZ(calc(var(--card-w) * ${(radius / 22).toFixed(3)}))`,
                backfaceVisibility: 'hidden',
                opacity: dist <= 2 ? 1 : 0,
                transition: still ? 'none' : 'opacity 1.2s ease',
              }}>
              <Card ad={ad} data={data} front={front} near={dist === 1} light={light} softReflect={softReflect} videoOff={videoOff} dim={front ? 0 : dist === 1 ? 0.5 : 0.78} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Info panel (the card in front, described in big type)               */
/* ------------------------------------------------------------------ */

const parent = { hidden: {}, show: { transition: { staggerChildren: 0.1, delayChildren: 0.5 } } };
const child = { hidden: { opacity: 0, y: 34 }, show: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE } } };

function CountUp({ value, motionOn, delay = 0 }) {
  const [n, setN] = useState(motionOn ? 0 : value);
  useEffect(() => {
    if (!motionOn || !value) { setN(value); return undefined; }
    let raf; let last = 0;
    const start = performance.now() + delay * 1000;
    const tick = (t) => {
      const p = Math.min(1, Math.max(0, (t - start) / 1600));
      if (t - last > 33 || p === 1) { setN(Math.round(value * (1 - (1 - p) ** 3))); last = t; } // ~30fps updates
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, motionOn, delay]);
  return <>{value > 0 ? formatPrice(n) : '—'}</>;
}

function InfoPanel({ ad, data, motionOn, light, index, total }) {
  const W = motionOn ? motion.div : 'div';
  const I = motionOn ? motion.div : 'div';
  const w = motionOn ? { variants: parent, initial: 'hidden', animate: 'show' } : {};
  const it = motionOn ? { variants: child } : {};
  const ink = light ? 'text-[#21170f]' : 'text-[#f6efe6]';
  const soft = light ? 'text-[#6e5f52]' : 'text-[#cdbfae]';
  const s = data.store || STORE;
  const a = resolveAd(ad, data);
  const label = ad.kind === 'rates' ? 'Gold rate' : ad.kind === 'visit' ? 'Visit' : a.badge || 'Featured';
  const counter = total > 1 ? `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}` : '';

  return (
    <W {...w} data-tv="info" className="absolute bottom-[12cqh] left-[calc(6*var(--u))] top-[16cqh] flex w-[calc(36*var(--u))] flex-col justify-center">
      <I {...it} className={`flex items-center gap-[calc(1.2*var(--u))] font-label text-[calc(1*var(--u))] font-semibold uppercase tracking-[0.32em] ${soft}`}>
        {counter && <span style={{ color: GOLD }}>{counter}</span>}
        <span className="h-px w-[calc(3*var(--u))]" style={{ background: GOLD }} />
        <span>{label}</span>
      </I>

      {ad.kind === 'rates' ? (
        <>
          <I {...it}><h2 className={`mt-[2.4cqh] font-display text-[calc(5.2*var(--u))] font-medium leading-[1.02] tracking-[-0.02em] ${ink}`}>{ad.title || 'Today’s rates'}</h2></I>
          <I {...it}><p className={`mt-[0.6cqh] text-[calc(2*var(--u))] ${soft}`}>आज का भाव</p></I>
          <div className="mt-[3.6cqh] space-y-[1.4cqh]">
            {(data.rates?.items || []).filter((r) => r.label).slice(0, 5).map((r, i) => (
              <I {...it} key={r.label} className={`flex items-baseline justify-between gap-[calc(2*var(--u))] border-b pb-[1.2cqh] ${light ? 'border-[#21170f]/15' : 'border-white/10'}`}>
                <span className={`font-display text-[calc(2*var(--u))] ${ink}`}>{r.label}<span className={`ml-[calc(0.8*var(--u))] font-sans text-[calc(0.95*var(--u))] ${soft}`}>/ {r.unit}</span></span>
                <span className="font-display text-[calc(2.8*var(--u))] font-medium tabular-nums" style={{ color: GOLD }}><CountUp value={Number(r.price) || 0} motionOn={motionOn} delay={0.6 + i * 0.15} /></span>
              </I>
            ))}
          </div>
          <I {...it}><p className={`mt-[2.4cqh] text-[calc(1.05*var(--u))] ${soft}`}>{[data.rates?.note, data.rates?.updatedAt ? `Updated ${fmtTime(data.rates.updatedAt)}` : ''].filter(Boolean).join(' · ')}</p></I>
        </>
      ) : ad.kind === 'visit' ? (
        <>
          {ad.tagline && <I {...it}><p className="mt-[2.4cqh] font-script text-[calc(3.4*var(--u))] leading-none" style={{ color: GOLD }}>{ad.tagline}</p></I>}
          <I {...it}><h2 className={`mt-[1.2cqh] font-display text-[calc(5.4*var(--u))] font-medium leading-[1.02] tracking-[-0.02em] ${ink}`}>{ad.title || 'Visit us today'}</h2></I>
          {storeLocations(s).slice(0, 2).map((l, i) => (
            <I key={l.address} {...it}><div className={`${i ? 'mt-[2cqh]' : 'mt-[3cqh]'} flex gap-[calc(1*var(--u))] ${soft}`}><MapPin className="mt-[calc(0.3*var(--u))] h-[calc(1.8*var(--u))] w-[calc(1.8*var(--u))] shrink-0" style={{ color: GOLD }} /><div><p className="font-label text-[calc(0.8*var(--u))] font-semibold uppercase tracking-[0.28em]" style={{ color: GOLD }}>{l.label}{l.rating ? ` · ${l.rating} ★` : ''}</p><p className="mt-[calc(0.4*var(--u))] text-[calc(1.5*var(--u))] leading-snug">{l.addressLines.join(', ')}</p></div></div></I>
          ))}
          <I {...it}><p className={`mt-[2.4cqh] flex items-center gap-[calc(1*var(--u))] font-display text-[calc(3.6*var(--u))] ${ink}`}><Phone className="h-[calc(2.4*var(--u))] w-[calc(2.4*var(--u))]" style={{ color: GOLD }} />{phoneList(s).join("  ·  ") || s.phone}</p></I>
        </>
      ) : (
        <>
          {a.tagline && <I {...it}><p className="mt-[2.4cqh] font-script text-[calc(3.4*var(--u))] leading-none" style={{ color: GOLD }}>{a.tagline}</p></I>}
          <I {...it}><h2 className={`mt-[1.2cqh] font-display text-[calc(5.4*var(--u))] font-medium leading-[1.02] tracking-[-0.02em] ${ink}`}>{a.title || 'Untitled ad'}</h2></I>
          {a.subtitle && <I {...it}><p className={`mt-[2.4cqh] max-w-[calc(32*var(--u))] text-[calc(1.55*var(--u))] leading-[1.55] ${soft}`}>{a.subtitle}</p></I>}
          {ad.kind === 'offer' && ad.offerEnds && <I {...it}><div className="mt-[3cqh]"><Countdown to={ad.offerEnds} size="lg" light={light} align="start" /></div></I>}
          {a.price && <I {...it}><p className="mt-[3cqh] font-display text-[calc(3.2*var(--u))] font-medium" style={{ color: GOLD }}>{a.price}</p></I>}
          {a.cta && <I {...it}><p className={`mt-[2cqh] inline-flex items-center gap-[calc(1*var(--u))] rounded-full px-[calc(1.8*var(--u))] py-[1cqh] font-label text-[calc(1*var(--u))] font-semibold uppercase tracking-[0.24em] ${light ? 'bg-[#21170f] text-[#f6efe6]' : 'bg-[#f6efe6] text-[#21170f]'}`}>{a.cta}</p></I>}
        </>
      )}
    </W>
  );
}

/* ------------------------------------------------------------------ */
/* Rate board (always on the left) + caption under the stand           */
/* ------------------------------------------------------------------ */

const BOARD_CX = '69%';

/** Google review QR with a short prompt. */
function ReviewQr({ store, size = 'calc(6.2*var(--u))', light = false, compact = false }) {
  const s = store || STORE;
  return (
    <div className="flex items-center gap-[calc(1.2*var(--u))]">
      <div className="shrink-0 rounded-[calc(0.7*var(--u))] bg-[#f8f3ed] p-[calc(0.4*var(--u))]" style={{ width: size }}><Qr value={typeof window !== 'undefined' ? reviewShortLink(1) : (s.reviewLink || s.mapsUrl)} className="aspect-square w-full" /></div>
      <div className="leading-tight">
        <p className="font-label text-[calc(0.72*var(--u))] font-semibold uppercase tracking-[0.28em]" style={{ color: GOLD }}>Scan &amp; review us</p>
        <p className={`mt-[calc(0.35*var(--u))] font-display ${compact ? 'text-[calc(1.1*var(--u))]' : 'text-[calc(1.35*var(--u))]'} ${light ? 'text-[#21170f]' : 'text-[#f6efe6]'}`}>Loved it? Tell others on Google</p>
        {s.rating && <p className={`mt-[calc(0.35*var(--u))] text-[calc(0.85*var(--u))] ${light ? 'text-[#6e5f52]' : 'text-[#cdbfae]'}`}>★ {s.rating} · {s.reviews} reviews</p>}
      </div>
    </div>
  );
}
export { ReviewQr };

function RateBoard({ rates, store }) {
  const items = (rates?.items || []).filter((r) => Number(r.price) > 0).slice(0, 5);
  const tight = items.length > 4; // 5 rows (24K, 22K, 20K, 18K, silver) need slimmer rows to fit
  const updated = rates?.updatedAt ? new Date(rates.updatedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';
  return (
    <div data-tv="board" className="absolute bottom-[12.5cqh] left-[calc(5*var(--u))] top-[16.5cqh] z-10 flex w-[calc(34*var(--u))] flex-col overflow-hidden rounded-[calc(1.6*var(--u))] p-[calc(2.2*var(--u))] text-[#f6efe6]"
      style={{ background: 'linear-gradient(160deg, rgba(38,27,19,.97), rgba(16,11,8,.97))', boxShadow: 'inset 0 0 0 1px rgba(217,181,111,.35), 0 4cqh 8cqh -3cqh rgba(0,0,0,.8)' }}>
      <div className="pointer-events-none absolute -right-[calc(8*var(--u))] -top-[calc(8*var(--u))] h-[calc(22*var(--u))] w-[calc(22*var(--u))] rounded-full" style={{ background: 'radial-gradient(circle, rgba(217,181,111,.16), rgba(217,181,111,0) 70%)' }} />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="flex items-center gap-[calc(0.6*var(--u))] font-label text-[calc(0.8*var(--u))] font-semibold uppercase tracking-[0.32em]" style={{ color: GOLD }}>
            <span className="relative flex h-[calc(0.55*var(--u))] w-[calc(0.55*var(--u))]">
              {rates?.live && <span className="absolute inset-0 animate-ping rounded-full" style={{ background: GOLD, opacity: 0.6 }} />}
              <span className="relative h-full w-full rounded-full" style={{ background: GOLD }} />
            </span>
            {rates?.live ? 'Live rate' : 'Today\u2019s rate'}
          </p>
          <p className="mt-[calc(0.8*var(--u))] font-display text-[calc(2.5*var(--u))] leading-none">Gold &amp; Silver</p>
        </div>
        <p className="text-[calc(1.7*var(--u))] leading-none" style={{ color: GOLD }}>आज का भाव</p>
      </div>

      <div data-tv="rows" className="relative mt-[calc(1.6*var(--u))] flex flex-1 flex-col justify-around">
        {items.map((r, i) => (
          <div key={r.label} className={`flex items-baseline justify-between gap-[calc(1.5*var(--u))] ${tight ? 'py-[calc(0.35*var(--u))]' : 'py-[calc(0.6*var(--u))]'} ${i ? 'border-t border-white/10' : ''}`}>
            <p className={`font-display leading-none ${tight ? 'text-[calc(1.6*var(--u))]' : 'text-[calc(1.75*var(--u))]'}`}>{r.label}<span className="ml-[calc(0.6*var(--u))] font-sans text-[calc(0.85*var(--u))] text-[#cdbfae]">/ {r.unit}</span></p>
            <p className={`font-display font-medium leading-none tabular-nums ${tight ? 'text-[calc(2.45*var(--u))]' : 'text-[calc(2.9*var(--u))]'}`} style={{ color: GOLD }}><CountUp value={Number(r.price) || 0} motionOn delay={0.2 + i * 0.12} /></p>
          </div>
        ))}
      </div>

      <p className="relative mt-[calc(0.6*var(--u))] text-[calc(0.8*var(--u))] text-[#cdbfae]/80">{[updated && `Updated ${updated}`, rates?.note].filter(Boolean).join(' · ')}</p>
      <div className="relative mt-[calc(1.2*var(--u))] border-t border-white/10 pt-[calc(1.2*var(--u))]">
        <ReviewQr store={store} size="calc(5.4*var(--u))" compact />
      </div>
    </div>
  );
}

/** Short description of the card in front, under the stand (board layout). */
function AdCaption({ ad, data, light, motionOn }) {
  const W = motionOn ? motion.div : 'div';
  const anim = motionOn ? { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: 0.9, ease: EASE } } : {};
  const ink = light ? 'text-[#21170f]' : 'text-[#f6efe6]';
  const soft = light ? 'text-[#6e5f52]' : 'text-[#cdbfae]';
  const s = data.store || STORE;
  const a = resolveAd(ad, data);
  const kicker = ad.kind === 'visit' ? 'Visit us' : [a.badge, a.tagline].filter(Boolean).join(' · ') || (ad.kind === 'offer' ? 'Offer' : 'Featured');
  return (
    <div data-tv="caption" className="absolute z-10 w-[calc(50*var(--u))] -translate-x-1/2 text-center" style={{ left: BOARD_CX, top: `calc(15cqh + ${CARD_H} + 3.5cqh)` }}>
      <W {...anim}>
        <p className="font-label text-[calc(0.85*var(--u))] font-semibold uppercase tracking-[0.32em]" style={{ color: GOLD }}>{kicker}</p>
        <h2 className={`mt-[calc(0.6*var(--u))] truncate font-display text-[calc(2.6*var(--u))] font-medium leading-[1.1] ${ink}`}>{ad.kind === 'visit' ? (ad.title || 'Visit us today') : (a.title || 'Untitled ad')}</h2>
        {ad.kind === 'visit' ? (
          <p className={`mt-[calc(0.6*var(--u))] truncate text-[calc(1.1*var(--u))] ${soft}`}>{storeLocations(s).slice(0, 2).map((l) => `${l.label}: ${l.addressLines[0]}`).join('   ·   ')}   ·   {s.phone}</p>
        ) : ad.kind === 'offer' && ad.offerEnds ? (
          <div className="mt-[calc(0.8*var(--u))]"><Countdown to={ad.offerEnds} light={light} /></div>
        ) : (a.price || a.cta) ? (
          <div className="mt-[calc(0.8*var(--u))] flex items-center justify-center gap-[calc(1.4*var(--u))]">
            {a.price && <span className="font-display text-[calc(2*var(--u))]" style={{ color: GOLD }}>{a.price}</span>}
            {a.cta && <span className={`rounded-full px-[calc(1.4*var(--u))] py-[calc(0.5*var(--u))] font-label text-[calc(0.8*var(--u))] font-semibold uppercase tracking-[0.22em] ${light ? 'bg-[#21170f] text-[#f6efe6]' : 'bg-[#f6efe6] text-[#21170f]'}`}>{a.cta}</span>}
          </div>
        ) : a.subtitle ? <p className={`mt-[calc(0.6*var(--u))] truncate text-[calc(1.1*var(--u))] ${soft}`}>{a.subtitle}</p> : null}
      </W>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Public components                                                   */
/* ------------------------------------------------------------------ */

/** Static single-slide composition (admin previews). */
export function AdSlide({ ad, data = {}, board = false }) {
  const light = ad.theme === 'light';
  if (board) {
    return (
      <div className="absolute inset-0 overflow-hidden">
        <Stage light={light} cx={BOARD_CX} />
        <Carousel ads={[ad]} data={data} pos={0} light={light} still cx={BOARD_CX} top="15cqh" softReflect />
        <AdCaption ad={ad} data={data} light={light} />
        <RateBoard rates={data.rates} store={data.store} />
      </div>
    );
  }
  return (
    <div className="absolute inset-0 overflow-hidden">
      <Stage light={light} />
      <Carousel ads={[ad]} data={data} pos={0} light={light} still />
      <InfoPanel ad={ad} data={data} light={light} index={0} total={1} />
    </div>
  );
}

/** The live TV showroom: rotating stand + animated info for the card in front. */
/** True when the screen should show the permanent rate board. */
export const hasRateBoard = (settings, rates) => settings?.showRates !== false && (rates?.items || []).some((r) => Number(r.price) > 0);

export function Showroom({ ads, data, pos, cycle, board = false, videoOff = false }) {
  const n = ads.length;
  if (!n) return board ? <div className="absolute inset-0"><Stage light={false} cx={BOARD_CX} /><RateBoard rates={data.rates} store={data.store} /></div> : null;
  const index = ((pos % n) + n) % n;
  const ad = ads[index];
  const light = ad.theme === 'light';
  if (board) {
    return (
      <div className="absolute inset-0 overflow-hidden">
        <motion.div key={light ? 'l' : 'd'} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>
          <Stage light={light} cx={BOARD_CX} />
        </motion.div>
        <Carousel ads={ads} data={data} pos={pos} light={light} cx={BOARD_CX} top="15cqh" softReflect videoOff={videoOff} />
        <AdCaption key={`${ad.id}-${cycle}`} ad={ad} data={data} light={light} motionOn />
        <RateBoard rates={data.rates} store={data.store} />
      </div>
    );
  }
  return (
    <div className="absolute inset-0 overflow-hidden">
      <motion.div key={light ? 'l' : 'd'} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>
        <Stage light={light} />
      </motion.div>
      <Carousel ads={ads} data={data} pos={pos} light={light} videoOff={videoOff} />
      {/* scrim so side cards never fight the big type */}
      <div data-tv="scrim" className="pointer-events-none absolute inset-y-0 left-0 w-[52%]" style={{ background: light ? 'linear-gradient(90deg,#f4ede3 0%,#f4ede3 62%,rgba(244,237,227,0) 100%)' : 'linear-gradient(90deg,#0c0907 0%,rgba(12,9,7,.96) 62%,rgba(12,9,7,0) 100%)' }} />
      <InfoPanel key={`${ad.id}-${cycle}`} ad={ad} data={data} motionOn light={light} index={index} total={n} />
    </div>
  );
}

/** Digital clock (kept as ScreenClock / AnalogClock for older imports). */
export function ScreenClock({ now, light }) {
  return (
    <div className={`text-right leading-none ${light ? 'text-[#21170f]' : 'text-[#f6efe6]'}`}>
      <p className="font-display text-[calc(2.2*var(--u))] tabular-nums">{now.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</p>
      <p className="mt-[calc(0.5*var(--u))] font-label text-[calc(0.85*var(--u))] uppercase tracking-[0.28em] opacity-60">{now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</p>
    </div>
  );
}
export const AnalogClock = ScreenClock;

/** Minimal chrome: wordmark, clock, thin progress line, optional ticker. */
/** Top-bar rate plaque: today's rates in quiet columns between the wordmark and the clock. */
function RatePlaque({ rates, light }) {
  const items = (rates?.items || []).filter((r) => Number(r.price) > 0).slice(0, 5);
  if (!items.length) return null;
  const tight = items.length > 4; // five columns: smaller type, no unit suffix
  const line = light ? 'bg-black/15' : 'bg-white/15';
  return (
    <div data-tv="plaque" className={`absolute left-[calc(31*var(--u))] right-[calc(22*var(--u))] top-[6cqh] z-20 flex items-start justify-center ${tight ? 'gap-[calc(1*var(--u))]' : 'gap-[calc(1.6*var(--u))]'} leading-none ${light ? 'text-[#21170f]' : 'text-[#f6efe6]'}`}>
      <div className="flex flex-col items-start pt-[calc(0.15*var(--u))]">
        <span className="flex items-center gap-[calc(0.5*var(--u))] font-label text-[calc(0.72*var(--u))] font-semibold uppercase tracking-[0.3em]" style={{ color: GOLD }}>
          <span className="relative flex h-[calc(0.45*var(--u))] w-[calc(0.45*var(--u))]">
            {rates.live && <span className="absolute inset-0 animate-ping rounded-full" style={{ background: GOLD, opacity: 0.6 }} />}
            <span className="relative h-full w-full rounded-full" style={{ background: GOLD }} />
          </span>
          {rates.live ? 'Live' : 'Today'}
        </span>
        <span className="mt-[calc(0.6*var(--u))] whitespace-nowrap text-[calc(0.95*var(--u))] opacity-60">आज का भाव</span>
      </div>
      {items.map((r) => (
        <div key={r.label} className={`flex items-start ${tight ? 'gap-[calc(1*var(--u))]' : 'gap-[calc(1.6*var(--u))]'}`}>
          <span className={`h-[calc(2.6*var(--u))] w-px ${line}`} />
          <div>
            <p className="whitespace-nowrap font-label text-[calc(0.72*var(--u))] uppercase tracking-[0.24em] opacity-60">{r.label}</p>
            <p className={`mt-[calc(0.5*var(--u))] whitespace-nowrap font-display ${tight ? 'text-[calc(1.35*var(--u))]' : 'text-[calc(1.6*var(--u))]'} tabular-nums`}>{formatPrice(r.price)}{r.unit && !tight && <span className="ml-[calc(0.3*var(--u))] font-sans text-[calc(0.7*var(--u))] opacity-50">/{r.unit.replace(' ', '')}</span>}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ScreenChrome({ settings, rates, store, now = new Date(), progressKey, duration, paused = false, light = false, hideRates = false, reviewQr = false, children }) {
  const s = store || STORE;
  const rateText = settings.ratesInTicker
    ? (rates?.items || []).filter((r) => r.price > 0).map((r) => `${r.label} ${formatPrice(r.price)}${r.unit ? `/${r.unit}` : ''}`).join('   ·   ')
    : '';
  const branch = (s.branches || []).find((b) => b.addressLines?.length);
  const fill = { ...s, phone: phoneList(s).join(' / ') || s.phone, branch: branch ? (branch.address || branch.addressLines.join(', ')) : '' };
  const base = String(settings.tickerText || '')
    .replace(/\{(name|address|phone|area|branch)\}/g, (_, k) => fill[k] || '')
    .replace(/ · Also at\s*(?= ·|$)/, ''); // no branch → drop the empty "Also at"
  const ticker = [base, rateText && `Today  ${rateText}`].filter(Boolean).join('      ◆      ');
  const playState = paused ? 'paused' : 'running';
  const ink = light ? 'text-[#21170f]' : 'text-[#f6efe6]';

  return (
    <div className="tv-scope absolute inset-0 overflow-hidden bg-[#0b0908] [container-type:size]">
      {children}

      <div className={`absolute left-[calc(6*var(--u))] top-[6cqh] z-20 leading-none ${ink}`}>
        <p className="font-display text-[calc(2.2*var(--u))] font-medium tracking-[0.18em]">{s.wordmark}</p>
        <p className="mt-[calc(0.6*var(--u))] text-[calc(1.1*var(--u))] opacity-60">{s.hindiName}</p>
      </div>
      {settings.showClock && <div className="absolute right-[calc(6*var(--u))] top-[6cqh] z-20"><ScreenClock now={now} light={light} /></div>}
      {settings.showRates !== false && !hideRates && <RatePlaque rates={rates} light={light} />}
      {reviewQr && <div data-tv="review-corner" className="absolute bottom-[11cqh] right-[calc(5*var(--u))] z-20"><ReviewQr store={s} size="calc(5*var(--u))" light={light} compact /></div>}

      {/* small studio credit */}
      <p className={`pointer-events-none absolute right-[calc(6*var(--u))] z-20 font-label text-[calc(0.62*var(--u))] tracking-[0.08em] ${light ? 'text-[#21170f]/45' : 'text-[#f6efe6]/40'} ${settings.showTicker ? 'bottom-[9cqh]' : 'bottom-[5cqh]'}`}>
        © {now.getFullYear()} All Rights Reserved. Designed &amp; Developed by <span className="font-semibold" style={{ color: GOLD, opacity: 0.85 }}>GooglixLabs</span>
      </p>

      {settings.showProgress && duration > 0 && (
        <div className={`absolute inset-x-[calc(6*var(--u))] z-20 h-[0.3cqh] overflow-hidden ${light ? 'bg-black/10' : 'bg-white/10'} ${settings.showTicker ? 'bottom-[8cqh]' : 'bottom-[4cqh]'}`}>
          <div key={progressKey} className="h-full origin-left" style={{ background: GOLD, animation: `ad-progress ${duration}s linear forwards`, animationPlayState: playState }} />
        </div>
      )}

      {settings.showTicker && ticker && (
        <div className={`absolute inset-x-0 bottom-0 z-20 overflow-hidden py-[1.4cqh] ${light ? 'text-[#21170f]/70' : 'text-[#f6efe6]/70'}`}>
          <div className="ad-ticker flex w-max whitespace-nowrap font-label text-[calc(1.05*var(--u))] uppercase tracking-[0.28em]" style={{ animationPlayState: playState }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <span key={i} className="pr-[calc(6*var(--u))]">{ticker}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
