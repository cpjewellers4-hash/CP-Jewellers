// "Showroom" — the in-store TV design: every slide is a card on a 3D rotating
// display stand under a spotlight, reflected on a glossy floor. The card in
// front is described in large type on the left. Sized in container units
// (cqw / cqh) so admin previews and the TV match; transform/opacity only.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Star } from 'lucide-react';
import { img } from '../data/images';
import { STORE } from '../data/store';
import { formatPrice } from '../data/products';
import { imageRef } from './defaults';
import Qr from './Qr';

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
  return { ...ad, title: p.name, subtitle: ad.subtitle || desc, image: p.images?.[0], badge: ad.badge || col?.name || '', price: ad.price || (p.price > 0 ? formatPrice(p.price) : '') };
}

/* ------------------------------------------------------------------ */
/* Stage                                                               */
/* ------------------------------------------------------------------ */

function Stage({ light }) {
  return (
    <div className={`absolute inset-0 overflow-hidden ${light ? 'bg-[#f3ece3]' : 'bg-[#0b0908]'}`}>
      {/* spotlight cone */}
      <div className="absolute left-[71%] top-[-20cqh] h-[120cqh] w-[60cqw] -translate-x-1/2"
        style={{ background: light
          ? 'radial-gradient(ellipse 50% 70% at 50% 0%, rgba(255,255,255,.95), rgba(255,255,255,0) 70%)'
          : 'radial-gradient(ellipse 50% 70% at 50% 0%, rgba(255,236,200,.22), rgba(255,236,200,0) 70%)' }} />
      {/* floor */}
      <div className="absolute inset-x-0 bottom-0 h-[34cqh]"
        style={{ background: light
          ? 'linear-gradient(180deg, rgba(220,205,186,0) 0%, rgba(220,205,186,.55) 100%)'
          : 'linear-gradient(180deg, rgba(40,30,24,0) 0%, rgba(40,30,24,.85) 100%)' }} />
      <div className={`absolute inset-x-0 top-[66cqh] h-px ${light ? 'bg-[#cbb79c]/50' : 'bg-[#d9b56f]/15'}`} />
      {/* floor glow under the stand */}
      <div className="absolute left-[71%] top-[66cqh] h-[14cqh] w-[40cqw] -translate-x-1/2 rounded-[50%]"
        style={{ background: light ? 'radial-gradient(ellipse at center, rgba(255,255,255,.9), rgba(255,255,255,0) 70%)' : 'radial-gradient(ellipse at center, rgba(217,181,111,.18), rgba(217,181,111,0) 70%)' }} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Cards                                                               */
/* ------------------------------------------------------------------ */

function CardFace({ ad, data, front }) {
  if (ad.kind === 'rates') {
    const r = (data.rates?.items || []).find((x) => x.price > 0) || data.rates?.items?.[0];
    return (
      <div className="flex h-full flex-col items-center justify-center bg-[linear-gradient(150deg,#f6e2b0,#d4a85a_55%,#9c7231)] p-[1.6cqw] text-center text-[#2a1d12]">
        <p className="font-label text-[0.9cqw] font-semibold uppercase tracking-[0.3em]">Today</p>
        <p className="mt-[0.6cqw] text-[1.6cqw]">आज का भाव</p>
        <p className="mt-[1.4cqw] font-display text-[3.2cqw] font-semibold leading-none">{r?.label || 'Gold'}</p>
        <p className="mt-[0.8cqw] font-display text-[2.4cqw]">{r?.price ? formatPrice(r.price) : '—'}</p>
        {r?.unit && <p className="mt-[0.3cqw] text-[0.9cqw] uppercase tracking-[0.2em]">per {r.unit}</p>}
      </div>
    );
  }
  if (ad.kind === 'visit') {
    const s = data.store || STORE;
    return (
      <div className="flex h-full flex-col items-center justify-center bg-[#f8f3ed] p-[1.4cqw] text-center text-[#2a1d12]">
        <Qr value={s.mapsUrl} className="aspect-square w-[15cqw]" />
        <p className="mt-[1cqw] font-label text-[0.9cqw] font-semibold uppercase tracking-[0.28em]">Scan to visit</p>
      </div>
    );
  }
  const a = resolveAd(ad, data);
  return (
    <div className="relative h-full overflow-hidden bg-[#1a1411]">
      <img src={img(imageRef(a.image)).src} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover"
        style={front ? { animation: `ad-kenburns ${Math.max(5, (ad.duration || 8) + 2)}s linear forwards` } : undefined} />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(180deg,transparent,rgba(0,0,0,.55))]" />
      <p className="absolute inset-x-[1.2cqw] bottom-[1cqw] truncate font-display text-[1.25cqw] text-white/90">{a.title}</p>
    </div>
  );
}

function Card({ ad, data, front, light }) {
  return (
    <div className={`h-full w-full overflow-hidden rounded-[1.2cqw] ${light ? 'ring-1 ring-black/10 shadow-[0_3cqh_5cqh_-2cqh_rgba(80,60,40,.45)]' : 'ring-1 ring-[#d9b56f]/40 shadow-[0_3cqh_6cqh_-2cqh_rgba(0,0,0,.9)]'}`}
      style={{ WebkitBoxReflect: `below 1.4cqh linear-gradient(transparent 62%, ${light ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.22)'})` }}>
      <CardFace ad={ad} data={data} front={front} />
    </div>
  );
}

/** 3D ring of cards. `pos` grows forever so the stand never spins backwards on wrap. */
function Carousel({ ads, data, pos, light, still = false }) {
  // At least 6 positions so the ring looks full — always a multiple of the ad
  // count, so the card in front is the same ad the info panel describes.
  const len = ads.length;
  const slots = len ? Array.from({ length: len * Math.ceil(6 / len) }, (_, i) => ads[i % len]) : [];
  const n = slots.length;
  if (!n) return null;
  const angle = 360 / n;
  const radius = Math.max(26, 11 / Math.tan(Math.PI / n) + 4); // cqw
  const frontSlot = ((pos % n) + n) % n;
  return (
    <div className="absolute left-[71%] top-[17cqh] h-[44cqh] w-0" style={{ perspective: '110cqw', perspectiveOrigin: '50% 30%' }}>
      <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d', transform: `translateZ(-${radius}cqw) rotateY(${-pos * angle}deg)`, transition: still ? 'none' : 'transform 1.6s cubic-bezier(.65,0,.25,1)' }}>
        {slots.map((ad, i) => {
          const dist = Math.abs((((i - frontSlot) % n) + n + n / 2) % n - n / 2); // 0 = front
          const front = dist === 0;
          return (
            <div key={`${ad.id}-${i}`} className="absolute left-[-11cqw] top-0 h-[30.5cqw] w-[22cqw]"
              style={{
                transform: `rotateY(${i * angle}deg) translateZ(${radius}cqw)`,
                backfaceVisibility: 'hidden',
                opacity: front ? 1 : dist === 1 ? 0.55 : dist === 2 ? 0.18 : 0,
                transition: still ? 'none' : 'opacity 1.2s ease',
              }}>
              <Card ad={ad} data={data} front={front} light={light} />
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
    <W {...w} className="absolute bottom-[12cqh] left-[6cqw] top-[16cqh] flex w-[36cqw] flex-col justify-center">
      <I {...it} className={`flex items-center gap-[1.2cqw] font-label text-[1cqw] font-semibold uppercase tracking-[0.32em] ${soft}`}>
        {counter && <span style={{ color: GOLD }}>{counter}</span>}
        <span className="h-px w-[3cqw]" style={{ background: GOLD }} />
        <span>{label}</span>
      </I>

      {ad.kind === 'rates' ? (
        <>
          <I {...it}><h2 className={`mt-[2.4cqh] font-display text-[5.2cqw] font-medium leading-[1.02] tracking-[-0.02em] ${ink}`}>{ad.title || 'Today’s rates'}</h2></I>
          <I {...it}><p className={`mt-[0.6cqh] text-[2cqw] ${soft}`}>आज का भाव</p></I>
          <div className="mt-[3.6cqh] space-y-[1.4cqh]">
            {(data.rates?.items || []).filter((r) => r.label).slice(0, 5).map((r, i) => (
              <I {...it} key={r.label} className={`flex items-baseline justify-between gap-[2cqw] border-b pb-[1.2cqh] ${light ? 'border-[#21170f]/15' : 'border-white/10'}`}>
                <span className={`font-display text-[2cqw] ${ink}`}>{r.label}<span className={`ml-[0.8cqw] font-sans text-[0.95cqw] ${soft}`}>/ {r.unit}</span></span>
                <span className="font-display text-[2.8cqw] font-medium tabular-nums" style={{ color: GOLD }}><CountUp value={Number(r.price) || 0} motionOn={motionOn} delay={0.6 + i * 0.15} /></span>
              </I>
            ))}
          </div>
          <I {...it}><p className={`mt-[2.4cqh] text-[1.05cqw] ${soft}`}>{[data.rates?.note, data.rates?.updatedAt ? `Updated ${fmtTime(data.rates.updatedAt)}` : ''].filter(Boolean).join(' · ')}</p></I>
        </>
      ) : ad.kind === 'visit' ? (
        <>
          {ad.tagline && <I {...it}><p className="mt-[2.4cqh] font-script text-[3.4cqw] leading-none" style={{ color: GOLD }}>{ad.tagline}</p></I>}
          <I {...it}><h2 className={`mt-[1.2cqh] font-display text-[5.4cqw] font-medium leading-[1.02] tracking-[-0.02em] ${ink}`}>{ad.title || 'Visit us today'}</h2></I>
          <I {...it}><p className={`mt-[3cqh] flex gap-[1cqw] text-[1.6cqw] leading-snug ${soft}`}><MapPin className="mt-[0.3cqw] h-[1.8cqw] w-[1.8cqw] shrink-0" style={{ color: GOLD }} />{s.addressLines.join(', ')}</p></I>
          <I {...it}><p className={`mt-[2.4cqh] flex items-center gap-[1cqw] font-display text-[3.6cqw] ${ink}`}><Phone className="h-[2.4cqw] w-[2.4cqw]" style={{ color: GOLD }} />{s.phone}</p></I>
          <I {...it}><p className={`mt-[1.6cqh] flex items-center gap-[0.8cqw] text-[1.4cqw] ${soft}`}><Star className="h-[1.6cqw] w-[1.6cqw]" style={{ color: GOLD, fill: GOLD }} />{s.rating} on Google · {s.reviews} reviews</p></I>
        </>
      ) : (
        <>
          {a.tagline && <I {...it}><p className="mt-[2.4cqh] font-script text-[3.4cqw] leading-none" style={{ color: GOLD }}>{a.tagline}</p></I>}
          <I {...it}><h2 className={`mt-[1.2cqh] font-display text-[5.4cqw] font-medium leading-[1.02] tracking-[-0.02em] ${ink}`}>{a.title || 'Untitled ad'}</h2></I>
          {a.subtitle && <I {...it}><p className={`mt-[2.4cqh] max-w-[32cqw] text-[1.55cqw] leading-[1.55] ${soft}`}>{a.subtitle}</p></I>}
          {a.price && <I {...it}><p className="mt-[3cqh] font-display text-[3.2cqw] font-medium" style={{ color: GOLD }}>{a.price}</p></I>}
          {a.cta && <I {...it}><p className={`mt-[2cqh] inline-flex items-center gap-[1cqw] rounded-full px-[1.8cqw] py-[1cqh] font-label text-[1cqw] font-semibold uppercase tracking-[0.24em] ${light ? 'bg-[#21170f] text-[#f6efe6]' : 'bg-[#f6efe6] text-[#21170f]'}`}>{a.cta}</p></I>}
        </>
      )}
    </W>
  );
}

/* ------------------------------------------------------------------ */
/* Public components                                                   */
/* ------------------------------------------------------------------ */

/** Static single-slide composition (admin previews). */
export function AdSlide({ ad, data = {} }) {
  const light = ad.theme === 'light';
  return (
    <div className="absolute inset-0 overflow-hidden">
      <Stage light={light} />
      <Carousel ads={[ad]} data={data} pos={0} light={light} still />
      <InfoPanel ad={ad} data={data} light={light} index={0} total={1} />
    </div>
  );
}

/** The live TV showroom: rotating stand + animated info for the card in front. */
export function Showroom({ ads, data, pos, cycle }) {
  const n = ads.length;
  if (!n) return null;
  const index = ((pos % n) + n) % n;
  const ad = ads[index];
  const light = ad.theme === 'light';
  return (
    <div className="absolute inset-0 overflow-hidden">
      <motion.div key={light ? 'l' : 'd'} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>
        <Stage light={light} />
      </motion.div>
      <Carousel ads={ads} data={data} pos={pos} light={light} />
      {/* scrim so side cards never fight the big type */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[52%]" style={{ background: light ? 'linear-gradient(90deg,#f4ede3 0%,#f4ede3 62%,rgba(244,237,227,0) 100%)' : 'linear-gradient(90deg,#0c0907 0%,rgba(12,9,7,.96) 62%,rgba(12,9,7,0) 100%)' }} />
      <InfoPanel key={`${ad.id}-${cycle}`} ad={ad} data={data} motionOn light={light} index={index} total={n} />
    </div>
  );
}

/** Digital clock (kept as ScreenClock / AnalogClock for older imports). */
export function ScreenClock({ now, light }) {
  return (
    <div className={`text-right leading-none ${light ? 'text-[#21170f]' : 'text-[#f6efe6]'}`}>
      <p className="font-display text-[2.2cqw] tabular-nums">{now.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</p>
      <p className="mt-[0.5cqw] font-label text-[0.85cqw] uppercase tracking-[0.28em] opacity-60">{now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</p>
    </div>
  );
}
export const AnalogClock = ScreenClock;

/** Minimal chrome: wordmark, clock, thin progress line, optional ticker. */
/** Top-bar rate plaque: today's rates in quiet columns between the wordmark and the clock. */
function RatePlaque({ rates, light }) {
  const items = (rates?.items || []).filter((r) => Number(r.price) > 0).slice(0, 4);
  if (!items.length) return null;
  const line = light ? 'bg-black/15' : 'bg-white/15';
  return (
    <div className={`absolute left-[31cqw] right-[22cqw] top-[6cqh] z-20 flex items-start justify-center gap-[1.6cqw] leading-none ${light ? 'text-[#21170f]' : 'text-[#f6efe6]'}`}>
      <div className="flex flex-col items-start pt-[0.15cqw]">
        <span className="flex items-center gap-[0.5cqw] font-label text-[0.72cqw] font-semibold uppercase tracking-[0.3em]" style={{ color: GOLD }}>
          <span className="relative flex h-[0.45cqw] w-[0.45cqw]">
            {rates.live && <span className="absolute inset-0 animate-ping rounded-full" style={{ background: GOLD, opacity: 0.6 }} />}
            <span className="relative h-full w-full rounded-full" style={{ background: GOLD }} />
          </span>
          {rates.live ? 'Live' : 'Today'}
        </span>
        <span className="mt-[0.6cqw] whitespace-nowrap text-[0.95cqw] opacity-60">आज का भाव</span>
      </div>
      {items.map((r) => (
        <div key={r.label} className="flex items-start gap-[1.6cqw]">
          <span className={`h-[2.6cqw] w-px ${line}`} />
          <div>
            <p className="whitespace-nowrap font-label text-[0.72cqw] uppercase tracking-[0.24em] opacity-60">{r.label}</p>
            <p className="mt-[0.5cqw] whitespace-nowrap font-display text-[1.6cqw] tabular-nums">{formatPrice(r.price)}{r.unit && <span className="ml-[0.3cqw] font-sans text-[0.7cqw] opacity-50">/{r.unit.replace(' ', '')}</span>}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ScreenChrome({ settings, rates, store, now = new Date(), progressKey, duration, paused = false, light = false, hideRates = false, children }) {
  const s = store || STORE;
  const rateText = settings.ratesInTicker
    ? (rates?.items || []).filter((r) => r.price > 0).map((r) => `${r.label} ${formatPrice(r.price)}${r.unit ? `/${r.unit}` : ''}`).join('   ·   ')
    : '';
  const base = String(settings.tickerText || '').replace(/\{(name|address|phone|area)\}/g, (_, k) => s[k] || '');
  const ticker = [base, rateText && `Today  ${rateText}`].filter(Boolean).join('      ◆      ');
  const playState = paused ? 'paused' : 'running';
  const ink = light ? 'text-[#21170f]' : 'text-[#f6efe6]';

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0b0908] [container-type:size]">
      {children}

      <div className={`absolute left-[6cqw] top-[6cqh] z-20 leading-none ${ink}`}>
        <p className="font-display text-[2.2cqw] font-medium tracking-[0.18em]">{s.wordmark}</p>
        <p className="mt-[0.6cqw] text-[1cqw] tracking-[0.3em] opacity-60">{s.hindiName}</p>
      </div>
      {settings.showClock && <div className="absolute right-[6cqw] top-[6cqh] z-20"><ScreenClock now={now} light={light} /></div>}
      {settings.showRates !== false && !hideRates && <RatePlaque rates={rates} light={light} />}

      {settings.showProgress && duration > 0 && (
        <div className={`absolute inset-x-[6cqw] z-20 h-[0.3cqh] overflow-hidden ${light ? 'bg-black/10' : 'bg-white/10'} ${settings.showTicker ? 'bottom-[8cqh]' : 'bottom-[4cqh]'}`}>
          <div key={progressKey} className="h-full origin-left" style={{ background: GOLD, animation: `ad-progress ${duration}s linear forwards`, animationPlayState: playState }} />
        </div>
      )}

      {settings.showTicker && ticker && (
        <div className={`absolute inset-x-0 bottom-0 z-20 overflow-hidden py-[1.4cqh] ${light ? 'text-[#21170f]/70' : 'text-[#f6efe6]/70'}`}>
          <div className="ad-ticker flex w-max whitespace-nowrap font-label text-[1.05cqw] uppercase tracking-[0.28em]" style={{ animationPlayState: playState }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <span key={i} className="pr-[6cqw]">{ticker}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
