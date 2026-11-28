import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../animations/gsapConfig';
import { img } from '../data/images';
import { STORE, areasLabel } from '../data/store';

// Above-the-fold imagery for the home page, with the same `sizes` the hero
// uses so the browser fetches exactly the rendition it will paint.
import { SITE } from '../data/site';

const homeCritical = () => [[SITE.hero.slides[0]?.image || 'roseRing', '100vw']];

// Small twinkling stars scattered around the card (percent positions).
const SPARKLES = [
  [18, 24, 10], [80, 20, 14], [12, 68, 8], [86, 72, 11], [30, 84, 7], [70, 12, 7], [62, 82, 9],
];

function preload([key, sizes]) {
  return new Promise((res) => {
    const { src, srcSet } = img(key);
    const i = new Image();
    i.sizes = sizes;
    i.srcset = srcSet;
    i.src = src;
    // decode off the main thread so the hand-off to the hero never janks
    if (i.decode) i.decode().then(res, res);
    else i.onload = i.onerror = res;
  });
}

const SEEN_KEY = 'cp-loader-seen';
const seenThisSession = () => { try { return sessionStorage.getItem(SEEN_KEY) === '1'; } catch { return false; } };
const markSeen = () => { try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* storage unavailable */ } };

const Star = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 10 10" aria-hidden><path d="M5 0 6 4 10 5 6 6 5 10 4 6 0 5 4 4Z" fill="currentColor" /></svg>
);

/**
 * Branded loading screen in the site's card language: a dark rounded card
 * with notches, a gold progress ring around a hand-drawn diamond, the name
 * rising letter by letter. On exit the card shrinks to the hero card's
 * starting shape and fades, so it hands off seamlessly to the hero reveal.
 */
/**
 * Branded loading screen in the site's card language: a dark rounded card
 * with notches, a gold progress ring around a hand-drawn diamond, the name
 * rising letter by letter.
 *
 * - The ring trickles forward continuously, so it never looks stuck.
 * - The hero image is fetched *and decoded* before the reveal.
 * - Exit uses only transform/opacity (GPU-composited) and calls `onReveal`
 *   as it starts fading so the hero animates in underneath — no dead frame.
 * - Repeat visits in the same session get a short version.
 */
export default function Preloader({ onReveal, onDone }) {
  const root = useRef(null);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const quick = seenThisSession();
    const counter = { v: 0 };
    const render = () => setPct(Math.round(counter.v));
    const CRITICAL = window.location.pathname === '/' ? homeCritical() : [];

    const ctx = gsap.context(() => {
      if (reduced) return;
      const intro = gsap.timeline({ defaults: { ease: 'expo.out' } })
        .fromTo('[data-pl-card]', { clipPath: 'inset(42% 38% 42% 38% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.2, ease: 'expo.inOut', clearProps: 'clipPath' })
        .from('[data-notch] > *', { autoAlpha: 0, y: 6, duration: 0.6, stagger: 0.05 }, 0.6)
        .fromTo('[data-gem]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 0.5)
        .from('[data-gem-fill]', { autoAlpha: 0, duration: 0.8 }, 1.4)
        .from('[data-letter]', { yPercent: 120, duration: 1.1, stagger: 0.04 }, 0.75)
        .from('[data-sub]', { autoAlpha: 0, y: 12, duration: 0.8, stagger: 0.1 }, 1.1)
        .from('[data-sparkle]', { scale: 0, autoAlpha: 0, duration: 0.7, stagger: 0.06 }, 0.9);
      if (quick) intro.timeScale(2.4);
      gsap.to('[data-sparkle]', { scale: 0.4, opacity: 0.25, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: 0.25, from: 'random' }, delay: 1.6 });
      gsap.to('[data-orbit]', { rotate: 360, duration: 6, ease: 'none', repeat: -1 });
    }, root);

    // Continuous trickle towards 88% while assets load — never a frozen ring.
    const trickle = gsap.to(counter, { v: 88, duration: quick ? 0.6 : 2.6, ease: 'power1.out', onUpdate: render });

    const minTime = new Promise((r) => setTimeout(r, reduced ? 150 : quick ? 650 : 1500));
    const assets = Promise.all([document.fonts?.ready ?? Promise.resolve(), ...CRITICAL.map(preload)]);
    // Never block the site for more than ~5s on slow connections.
    const cap = new Promise((r) => setTimeout(r, 5000));

    let done = false;
    Promise.all([minTime, Promise.race([assets, cap])]).then(() => {
      if (done) return;
      done = true;
      markSeen();
      trickle.kill();
      if (reduced) { counter.v = 100; render(); onReveal(); onDone(); return; }

      const q = gsap.utils.selector(root.current); // runs outside the context
      gsap.timeline({ onComplete: onDone })
        .to(counter, { v: 100, duration: 0.45, ease: 'power2.out', onUpdate: render })
        .to(q('[data-letter]'), { yPercent: -120, duration: 0.7, stagger: 0.02, ease: 'expo.in' }, 0.35)
        .to(q('[data-sub], [data-notch] > *, [data-sparkle]'), { autoAlpha: 0, duration: 0.4 }, 0.35)
        .to(q('[data-emblem]'), { scale: 0.7, autoAlpha: 0, duration: 0.7, ease: 'expo.in' }, 0.4)
        // settle the card back (transform only), then dissolve over the hero
        .to(q('[data-pl-card]'), { scale: 0.94, duration: 0.9, ease: 'expo.inOut', force3D: true }, 0.6)
        .add(onReveal, 1.0)
        .to(root.current, { autoAlpha: 0, duration: 0.55, ease: 'power2.out' }, 1.0);
    });

    return () => { done = true; trickle.kill(); ctx.revert(); };
  }, [onReveal, onDone]);

  return (
    <div
      ref={root}
      role="status"
      aria-live="polite"
      aria-label={`Loading ${STORE.name}, ${pct}%`}
      className="fixed inset-0 z-[1000] bg-ivory p-2.5 sm:p-3 lg:p-5"
    >
      <div data-pl-card className="grain relative will-change-transform flex h-full flex-col items-center justify-center overflow-hidden rounded-[28px] bg-cocoa text-champagne">
        {/* soft radial glow */}
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(214,193,167,.18)_0%,rgba(214,193,167,0)_65%)]" />

        {SPARKLES.map(([x, y, s], i) => (
          <span key={i} data-sparkle aria-hidden className="absolute text-champagne/70" style={{ left: `${x}%`, top: `${y}%` }}>
            <Star size={s} />
          </span>
        ))}

        {/* Notches (page colour), echoing the hero card */}
        <div data-notch className="notch notch-top flex h-11 items-center px-8 sm:h-12">
          <span className="text-sm text-cocoa">{STORE.hindiName}</span>
        </div>
        <div data-notch className="notch notch-bottom flex h-11 w-44 items-center justify-center gap-3 sm:h-12">
          <span className="label text-xs text-muted">Loading</span>
          <span className="label w-10 text-xs tabular-nums text-cocoa">{String(pct).padStart(3, '0')}%</span>
        </div>

        {/* Emblem: progress ring + drawn diamond */}
        <div data-emblem className="relative h-36 w-36 sm:h-44 sm:w-44">
          <svg viewBox="0 0 160 160" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
            <circle cx="80" cy="80" r="72" fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="1" />
            <circle
              cx="80" cy="80" r="72" fill="none" stroke="#D6C1A7" strokeWidth="1.6" strokeLinecap="round"
              pathLength="100" strokeDasharray="100" strokeDashoffset={100 - pct}
              style={{ transition: 'stroke-dashoffset .4s ease-out' }}
            />
          </svg>
          {/* orbiting gold dot */}
          <div data-orbit className="absolute inset-0" aria-hidden>
            <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_12px_2px_rgba(184,154,114,.7)]" />
          </div>
          <svg viewBox="0 0 120 120" className="absolute inset-[22%] h-[56%] w-[56%]" fill="none" aria-hidden>
            <path data-gem-fill d="M30 44 44 28h32l14 16-30 52z" fill="rgba(214,193,167,.08)" />
            <path data-gem pathLength="1" strokeDasharray="1" d="M30 44 44 28h32l14 16-30 52zM30 44h60M44 28l8 16 8-16 8 16 8-16M52 44l8 52 8-52" stroke="#D6C1A7" strokeWidth="1.2" strokeLinejoin="round" />
          </svg>
        </div>

        {/* Wordmark */}
        <div className="mt-10 flex overflow-hidden px-4 font-display text-[9vw] leading-[1.15] tracking-[0.1em] text-cream sm:text-[5.5vw] lg:text-[3.6vw]">
          {STORE.wordmark.split('').map((l, i) => (
            <span key={i} data-letter className="inline-block whitespace-pre">{l}</span>
          ))}
        </div>
        <p data-sub className="mt-3 text-base text-champagne/80">{STORE.hindiName}</p>
        <p data-sub className="label mt-5 flex items-center gap-3 text-xs text-champagne/60">
          <span className="h-px w-8 bg-champagne/40" /> Jewellery · {areasLabel()} <span className="h-px w-8 bg-champagne/40" />
        </p>
      </div>
    </div>
  );
}
