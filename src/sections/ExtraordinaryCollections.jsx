import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Img from '../components/Img';
import SectionHeading from '../components/SectionHeading';
import SectionCard from '../components/SectionCard';
import { useGsap } from '../hooks/useGsap';
import { collections } from '../data/collections';
import { visibleProducts } from '../data/products';
import { SITE } from '../data/site';
import { fadeUp } from '../animations/scrollAnimations';
import { gsap, prefersReducedMotion } from '../animations/gsapConfig';

// Real design counts per collection, from the catalogue.
// Real design counts per collection (read at render, after content loads).
const getItems = () => collections.map((c) => ({ ...c, count: visibleProducts().filter((p) => p.category === c.slug).length }));

/** Desktop: expanding panel. The active panel widens and reveals its details. */
function Panel({ c, active, onActivate, onLeave }) {
  return (
    <Link
      to={`/collections/${c.slug}`}
      data-card
      onMouseEnter={() => onActivate(false)}
      onMouseLeave={onLeave}
      onFocus={() => onActivate(true)}
      aria-label={`${c.title} — ${c.count} designs`}
      className={`group relative block h-full min-w-0 overflow-hidden rounded-[24px] bg-sand transition-[flex-grow] duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${active ? 'grow-[3.2]' : 'grow'}`}
      style={{ flexBasis: 0 }}
    >
      <Img
        name={c.image}
        alt={c.alt}
        sizes="(min-width: 1024px) 45vw, 100vw"
        className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)] ${active ? 'scale-100' : 'scale-110'}`}
      />
      <div className={`absolute inset-0 transition-opacity duration-700 ${active ? 'bg-gradient-to-t from-cocoa/70 via-cocoa/10 to-transparent' : 'bg-cocoa/35'}`} />

      {/* Collapsed: vertical name */}
      <div className={`absolute inset-0 flex items-end justify-center pb-8 transition-opacity duration-500 ${active ? 'opacity-0' : 'opacity-100 delay-200'}`}>
        <span className="font-display text-3xl text-cream [writing-mode:vertical-rl] rotate-180">{c.name}</span>
      </div>

      {/* Expanded: details */}
      <div className={`absolute inset-x-0 bottom-0 p-7 text-cream transition-all duration-700 ${active ? 'translate-y-0 opacity-100 delay-150' : 'pointer-events-none translate-y-6 opacity-0'}`}>
        <span className="label inline-flex rounded-full bg-cream/90 px-3 py-1.5 text-xs text-cocoa">{c.count} designs</span>
        <h3 className="mt-4 font-display text-5xl leading-none xl:text-6xl">{c.title}</h3>
        <div className="mt-4 flex items-end justify-between gap-6">
          <p className="max-w-sm text-sm leading-relaxed text-cream/85">{c.intro}</p>
          <span className="flex shrink-0 items-center gap-2 rounded-full bg-cream px-5 py-3 text-xs font-medium uppercase tracking-[0.12em] text-cocoa transition-colors group-hover:bg-gold group-hover:text-cream">
            Explore <ArrowRight size={14} />
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Mobile / tablet: simple card. */
function Tile({ c, wide = false }) {
  return (
    <Link to={`/collections/${c.slug}`} data-card className={`group relative block overflow-hidden rounded-[22px] bg-sand ${wide ? 'col-span-2 aspect-[16/9]' : 'aspect-[3/4]'}`}>
      <Img name={c.image} alt={c.alt} sizes="50vw" className="h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-cocoa/70 via-transparent to-transparent" />
      <span className="label absolute left-3 top-3 rounded-full bg-cream/90 px-2.5 py-1 text-[0.65rem]">{c.count} designs</span>
      <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 text-cream">
        <h3 className="min-w-0 font-display text-[1.05rem] leading-tight min-[380px]:text-2xl sm:text-3xl">{c.name}</h3>
        <span className="grid h-7 w-7 shrink-0 min-[380px]:h-8 min-[380px]:w-8 sm:h-9 sm:w-9 place-items-center rounded-full bg-cream text-cocoa"><ArrowUpRight size={14} strokeWidth={1.5} /></span>
      </div>
    </Link>
  );
}

export default function ExtraordinaryCollections() {
  const items = getItems();
  const [active, setActive] = useState(0);
  // hover intent: a panel opens only when the cursor rests on it briefly, so sweeping
  // across the row (or sitting on a moving edge while panels resize) doesn't make them jump
  const hoverTimer = useRef(0);
  const activate = (i, now = false) => {
    clearTimeout(hoverTimer.current);
    if (now) setActive(i);
    else hoverTimer.current = setTimeout(() => setActive(i), 160);
  };
  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  const scope = useGsap((root) => {
    fadeUp(root.querySelectorAll('[data-intro]'), { stagger: 0.1 });
    if (prefersReducedMotion()) return;
    root.querySelectorAll('[data-cards]').forEach((group) => {
      gsap.from(group.querySelectorAll('[data-card]'), {
        y: 80, autoAlpha: 0, duration: 1.4, stagger: 0.12, ease: 'expo.out',
        scrollTrigger: { trigger: group, start: 'top 85%', once: true },
      });
    });
  });

  return (
    <SectionCard tone="sand" labelledBy="born-title" innerRef={scope}>
      <div className="px-3 pb-3 pt-16 sm:px-4 sm:pb-4 lg:px-5 lg:pb-5 lg:pt-24">
        <div className="flex flex-col justify-between gap-6 px-2 sm:px-6 lg:flex-row lg:items-end lg:px-11">
          <div id="born-title">
            <SectionHeading title={<>Jewellery for<br /><em>every occasion</em></>} />
          </div>
          <div className="max-w-sm lg:pb-3">
            <p data-intro className="text-[0.95rem] leading-relaxed text-muted">
              {SITE.texts.collectionsIntro}
            </p>
            <Link data-intro to="/jewellery" className="btn btn-dark mt-6">
              View all jewellery <ArrowRight size={14} strokeWidth={1.4} />
            </Link>
          </div>
        </div>

        {/* Desktop: expanding panels */}
        <div data-cards className="mt-12 hidden h-[min(72vh,620px)] gap-3 lg:flex">
          {items.map((c, i) => (
            <Panel key={c.slug} c={c} active={active === i} onActivate={(now) => activate(i, now)} onLeave={() => clearTimeout(hoverTimer.current)} />
          ))}
        </div>

        {/* Mobile / tablet: grid */}
        <div data-cards className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:hidden">
          {items.map((c, i) => <Tile key={c.slug} c={c} wide={items.length % 2 === 1 && i === items.length - 1} />)}
        </div>
      </div>
    </SectionCard>
  );
}
