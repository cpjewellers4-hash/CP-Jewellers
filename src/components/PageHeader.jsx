import { Link } from 'react-router-dom';
import Img from './Img';
import { useGsap } from '../hooks/useGsap';
import { revealLines, fadeUp } from '../animations/scrollAnimations';
import { gsap, prefersReducedMotion } from '../animations/gsapConfig';

/**
 * Inner-page header in the hero's card language: rounded card with an optional
 * full-bleed photo + warm wash, logo-tab notch on top and breadcrumbs in a
 * glass pill. It is the top of the page's continuous card.
 */
export default function PageHeader({ eyebrow, title, intro, crumbs = [], image, imageAlt = '', imagePosition = '50% 50%', children }) {
  const scope = useGsap((root) => {
    revealLines(root.querySelector('h1'), { scroll: false, delay: 0.5 });
    fadeUp(root.querySelectorAll('[data-fade]'), { delay: 0.7, start: 'top 100%' });
    if (prefersReducedMotion()) return;
    const bg = root.querySelector('[data-bg]');
    if (bg) {
      gsap.fromTo(bg, { scale: 1.15 }, { scale: 1, duration: 2.2, ease: 'expo.out' });
      gsap.to(bg, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true } });
    }
  });

  return (
    <header ref={scope} className="bg-ivory px-2.5 pt-2.5 sm:px-3 sm:pt-3 lg:px-5 lg:pt-5">
      <div className={`relative overflow-hidden rounded-t-[28px] bg-[#EFE4D6] ${image ? 'min-h-[min(78svh,720px)] lg:min-h-[min(72svh,720px)]' : ''}`}>
        {image && (
          <>
            <div data-bg className="absolute inset-0">
              <Img name={image} alt={imageAlt} sizes="100vw" priority className="h-full w-full object-cover" style={{ objectPosition: imagePosition }} />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(239,228,214,.75)_0%,rgba(239,228,214,.55)_45%,rgba(239,228,214,.95)_100%)] lg:bg-[linear-gradient(90deg,rgba(239,228,214,.97)_0%,rgba(239,228,214,.85)_38%,rgba(239,228,214,0)_68%)]" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[linear-gradient(180deg,rgba(239,228,214,.95)_0%,rgba(239,228,214,.6)_45%,rgba(239,228,214,0)_100%)]" />
          </>
        )}

        <div aria-hidden className="notch notch-top hidden h-[72px] w-[340px] lg:block" />

        <div className={`relative z-10 flex flex-col px-6 pb-20 pt-28 sm:px-10 lg:px-16 lg:pt-36 ${image ? 'min-h-[inherit] justify-end lg:justify-center lg:pb-24' : 'pb-24 lg:pb-28'}`}>
          {eyebrow && (
            <p data-fade className="label inline-flex w-fit items-center gap-2 rounded-full bg-cream/92 px-4 py-2 text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />{eyebrow}
            </p>
          )}
          <h1 className="display mt-5 max-w-4xl text-[3.2rem] text-cocoa sm:text-7xl lg:text-[6.2rem]">{title}</h1>
          {intro && <p data-fade className="mt-6 max-w-lg text-[1rem] leading-relaxed text-cocoa/80">{intro}</p>}
          {children && <div data-fade className="mt-8">{children}</div>}
        </div>

        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center whitespace-nowrap rounded-full bg-cream/92 px-5 py-2.5 shadow-[0_8px_24px_-18px_rgba(51,37,29,.7)] lg:bottom-6">
            <ol className="label flex items-center gap-2 text-xs text-muted">
              <li><Link to="/" className="transition-colors hover:text-cocoa">Home</Link></li>
              {crumbs.map(([label, to]) => (
                <li key={label} className="flex items-center gap-2">
                  <span aria-hidden>/</span>
                  {to ? <Link to={to} className="transition-colors hover:text-cocoa">{label}</Link> : <span aria-current="page" className="text-cocoa">{label}</span>}
                </li>
              ))}
            </ol>
          </nav>
        )}
      </div>
    </header>
  );
}
