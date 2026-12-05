import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Star, MapPin, Phone } from 'lucide-react';
import Img from '../components/Img';
import { img } from '../data/images';
import { useGsap } from '../hooks/useGsap';
import { useUI } from '../store/cartStore';
import { useReducedMotion } from '../hooks/useMediaQuery';
import { gsap, prefersReducedMotion } from '../animations/gsapConfig';
import { EASE_LUXE } from '../animations/pageTransitions';
import { STORE, storeLocations } from '../data/store';
import { SITE } from '../data/site';

// Hero slides come from SITE.hero (editable in Admin → Home page).
// store chips under the hero buttons (no lift on hover: a moving target makes the cursor flicker on and off it)
const CHIP = 'flex items-center gap-2 rounded-full bg-cream/90 px-4 py-2.5 text-sm shadow-[0_6px_18px_-12px_rgba(51,37,29,.5)] transition-colors duration-300 hover:bg-cream';
const PROOF = ['stackRing', 'hoopsStone', 'goldPendant'];

export default function Hero() {
  const SLIDES = SITE.hero.slides.length ? SITE.hero.slides : [{ image: 'roseRing', alt: '', position: '50% 55%' }];
  const ready = useUI((s) => s.ready);
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const cardRef = useRef(null);
  const slide = SLIDES[index];

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.2 });
    if (cardRef.current) io.observe(cardRef.current);
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', onVis); };
  }, []);

  // Warm the other slides once the hero is up, so a slide change never shows a blank frame.
  useEffect(() => {
    if (!ready) return;
    SLIDES.slice(1).forEach(({ image }) => {
      const { src, srcSet } = img(image);
      const i = new Image();
      i.sizes = '(min-width: 1024px) 90vw, 100vw';
      i.srcset = srcSet;
      i.src = src;
      i.decode?.().catch(() => {});
    });
  }, [ready]);

  const go = useCallback((dir) => {
    setIndex((i) => (i + dir + SLIDES.length) % SLIDES.length);
  }, []);

  // Gentle autoplay — off for reduced motion, while hovered, off-screen or in a hidden tab
  useEffect(() => {
    if (reduced || paused || !ready || !inView || !tabVisible) return;
    const t = setTimeout(() => go(1), 7000);
    return () => clearTimeout(t);
  }, [index, reduced, paused, ready, inView, tabVisible, go]);

  const scope = useGsap(
    (root) => {
      const q = gsap.utils.selector(root);
      if (prefersReducedMotion()) return;
      if (!ready) {
        gsap.set(q('[data-hero-card]'), { scale: 0.94, autoAlpha: 0 });
        gsap.set(q('[data-hero-fade], [data-hero-word]'), { autoAlpha: 0 });
        return;
      }
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .to(q('[data-hero-card]'), { scale: 1, autoAlpha: 1, duration: 1.4, ease: 'expo.out', force3D: true, clearProps: 'transform,willChange' }, 0)
        .fromTo(q('[data-hero-bg]'), { scale: 1.25 }, { scale: 1, duration: 2.4 }, 0)
        .set(q('[data-hero-word]'), { autoAlpha: 1 }, 0.45)
        // gold rules draw outwards from the text
        .fromTo(q('[data-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'expo.inOut', stagger: 0.08 }, 0.5)
        // script "writes" itself left to right
        .fromTo(q('[data-script]'), { clipPath: 'inset(-20% 100% -20% 0%)' }, { clipPath: 'inset(-20% 0% -20% 0%)', duration: 1.6, ease: 'power2.inOut', clearProps: 'clipPath' }, 0.6)
        // wordmark rises into place
        .fromTo(q('[data-name]'), { yPercent: 35, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.6 }, 0.7)
        .fromTo(q('[data-tagline]'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1.3 }, 1.1)
        .fromTo(q('[data-hero-fade]'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.07 }, 1);

      const st = { trigger: root, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to(q('[data-hero-bg-wrap]'), { yPercent: 12, ease: 'none', scrollTrigger: st });
      gsap.to(q('[data-hero-word]'), { yPercent: -40, ease: 'none', scrollTrigger: st });
    },
    [ready]
  );

  return (
    <section ref={scope} aria-labelledby="hero-title" className="relative bg-ivory p-2.5 sm:p-3 lg:p-5">
      <div
        data-hero-card
        ref={cardRef}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative h-[max(88svh,640px)] overflow-hidden rounded-[28px] bg-[#E7D8C6] will-change-transform [transform:translateZ(0)] lg:h-[calc(100svh-2.5rem)] lg:min-h-[700px]"
      >
        {/* Background slides */}
        <div data-hero-bg-wrap className="absolute inset-0">
          <div data-hero-bg className="absolute inset-0">
            <AnimatePresence initial={false}>
              <motion.div
                key={slide.image}
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ opacity: { duration: 1.1 }, scale: { duration: 2.4, ease: EASE_LUXE } }}
                className="absolute inset-0"
              >
                {/* Desktop: photo sits in the right ~72% and melts into the beige on its left edge */}
                <div className="absolute inset-0 overflow-hidden lg:left-auto lg:w-[80%] lg:[-webkit-mask-image:linear-gradient(90deg,transparent_0%,#000_30%)] lg:[mask-image:linear-gradient(90deg,transparent_0%,#000_30%)]">
                  <Img
                    name={slide.image}
                    alt={slide.alt}
                    sizes="(min-width: 1024px) 90vw, 100vw"
                    priority={index === 0}
                    className="h-full w-full object-cover lg:origin-[45%_55%] lg:translate-x-[12%] lg:scale-[1.34]"
                    style={{ objectPosition: slide.position }}
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        {/* Warm wash keeps the headline legible on any photo */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(239,228,214,.92)_0%,rgba(239,228,214,.55)_30%,rgba(239,228,214,0)_55%,rgba(239,228,214,0)_72%,rgba(239,228,214,.75)_100%)]" />

        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(239,228,214,.92)_78%)] lg:hidden" />

        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[56%] bg-[linear-gradient(90deg,rgba(243,234,223,.82)_0%,rgba(243,234,223,.5)_55%,rgba(243,234,223,0)_100%)] lg:block" />

        {/* Notches */}
        <div aria-hidden className="notch notch-top hidden h-[72px] w-[340px] lg:block" />
        <div className="notch notch-bottom flex h-11 w-40 items-center justify-center sm:h-12 sm:w-44">
          <a href="#edit" data-hero-fade className="label flex items-center gap-2 text-xs text-muted transition-colors hover:text-cocoa">
            Scroll down <ChevronDown size={13} className="animate-bounce motion-reduce:animate-none" />
          </a>
        </div>
        <div className="notch notch-left flex h-[84px] w-[46px] items-center sm:w-[52px]">
          <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="ml-1 grid h-9 w-9 place-items-center rounded-full bg-cocoa text-cream transition-transform duration-300 hover:scale-110 sm:h-10 sm:w-10">
            <ChevronLeft size={16} />
          </button>
        </div>
        <div className="notch notch-right flex h-[84px] w-[46px] items-center justify-end sm:w-[52px]">
          <button type="button" onClick={() => go(1)} aria-label="Next slide" className="mr-1 grid h-9 w-9 place-items-center rounded-full bg-cocoa text-cream transition-transform duration-300 hover:scale-110 sm:h-10 sm:w-10">
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Headline lockup */}
        <div data-hero-word className="absolute inset-x-0 top-[92px] z-[5] px-5 text-center sm:top-[104px] lg:left-[6%] lg:right-auto lg:top-[15%] lg:px-0 lg:text-left">
          {/* soft glow separates the lockup from the photo */}
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[150%] lg:hidden w-[min(1250px,115%)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(243,234,223,.9)_0%,rgba(243,234,223,.6)_42%,rgba(243,234,223,0)_70%)]" />
          <div className="mx-auto flex max-w-[min(1000px,94%)] items-center justify-center gap-3 sm:gap-5 lg:mx-0 lg:max-w-none lg:justify-start lg:gap-4">
            <span data-rule aria-hidden className="rule-gold-l h-px flex-1 origin-right lg:hidden" />
            <p data-script aria-hidden className="text-goldfoil px-2 font-script text-[10vw] leading-[1.3] sm:text-[7vw] lg:px-0 lg:text-[3.4vw]">
              {SITE.hero.script}
            </p>
            <span data-rule aria-hidden className="rule-gold-r h-px flex-1 origin-left lg:w-[7vw] lg:flex-none" />
          </div>
          <h1
            id="hero-title"
            data-name
            className="text-maroon -mt-[2vw] whitespace-nowrap font-display text-[12.6vw] font-semibold leading-[1.12] tracking-[-0.01em] sm:text-[12vw] lg:-mt-[0.6vw] lg:text-[7vw]"
          >
            {STORE.name}
          </h1>
          <div className="mx-auto mt-1 flex max-w-[min(960px,94%)] items-center justify-center gap-3 sm:gap-5 lg:mx-0 lg:mt-[0.5vw] lg:max-w-none lg:justify-start lg:gap-4">
            <span data-rule aria-hidden className="rule-gold-l h-px flex-1 origin-right lg:hidden" />
            <p data-tagline className="whitespace-nowrap font-label text-[2.5vw] font-medium uppercase tracking-[0.32em] text-cocoa sm:text-[1.7vw] lg:text-[0.92vw]">
              {SITE.hero.tagline}
            </p>
            <span data-rule aria-hidden className="rule-gold-r h-px flex-1 origin-left lg:w-[7vw] lg:flex-none" />
          </div>
        </div>

        {/* Left: tagline + CTAs + store info */}
        <div data-hero-fade className="absolute bottom-20 left-6 z-10 max-w-[15rem] sm:left-16 lg:bottom-auto lg:left-[6%] lg:top-[47%] lg:max-w-[30rem]">
          <p className="text-sm leading-relaxed text-cocoa lg:text-[1.15rem] lg:leading-relaxed">
            {SITE.hero.intro}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3 lg:mt-7">
            <Link to="/jewellery" className="btn btn-dark min-h-12 px-7 lg:min-h-14 lg:px-9 lg:text-[0.82rem]">
              Explore Collection <ArrowRight size={15} strokeWidth={1.4} />
            </Link>
            <Link to="/contact" className="btn btn-light hidden min-h-14 px-8 text-[0.82rem] lg:inline-flex">
              Visit Store
            </Link>
          </div>
          {/* one row per store — main store first, then the branch: rating, address, then its numbers */}
          {/* rows may run wider than the text above so each store stays on one line */}
          <div className="mt-9 hidden w-max max-w-[min(46rem,88vw)] flex-col gap-2.5 lg:flex">
            {storeLocations().map((l) => {
              // short address: first line, plus the area when the line doesn't already name it
              const line = String(l.addressLines?.[0] || '').trim();
              const area = String(l.area || '').split(',')[0].trim();
              const addr = line && area && !line.toLowerCase().includes(area.toLowerCase()) ? `${line}, ${area}` : line || area;
              return (
              <ul key={l.address} className="flex flex-wrap gap-2.5">
                <li>
                  <a href={l.mapsUrl} target="_blank" rel="noreferrer" className={CHIP} title="Open in Google Maps">
                    {l.rating && <><Star size={14} className="fill-gold text-gold" /> {l.rating}<span className="mx-0.5 text-muted">·</span></>}
                    <MapPin size={14} /> {addr}
                  </a>
                </li>
                {[[l.phone, l.tel], [l.phone2, l.tel2]].filter(([p, t]) => p && t).map(([p, t]) => (
                  <li key={t}>
                    <a href={`tel:${t}`} className={CHIP}><Phone size={14} /> {p}</a>
                  </li>
                ))}
              </ul>
              );
            })}
          </div>
        </div>

        {/* Bottom right: social proof */}
        <a
          data-hero-fade
          href={STORE.mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-5 right-6 z-10 hidden items-center gap-4 rounded-2xl bg-cream/95 px-4 py-3 shadow-[0_12px_40px_-20px_rgba(51,37,29,.6)] transition-transform duration-500 hover:-translate-y-1 md:flex lg:bottom-6 lg:right-8"
        >
          <div className="flex -space-x-3">
            {PROOF.map((p) => (
              <div key={p} className="h-11 w-11 overflow-hidden rounded-full ring-2 ring-cream">
                <Img name={p} alt="" sizes="44px" className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
          <div>
            <p className="flex items-center gap-1.5 font-display text-2xl leading-none">
              {STORE.rating} <Star size={15} className="fill-gold text-gold" aria-hidden />
            </p>
            <p className="mt-1 text-xs text-muted">Rated by our customers on Google</p>
          </div>
        </a>

      </div>
    </section>
  );
}
