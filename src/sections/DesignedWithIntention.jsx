import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import ImageReveal from '../components/ImageReveal';
import SectionCard from '../components/SectionCard';
import { useGsap } from '../hooks/useGsap';
import { revealLines, fadeUp } from '../animations/scrollAnimations';
import { gsap, prefersReducedMotion } from '../animations/gsapConfig';
import { STORE } from '../data/store';
import { SITE } from '../data/site';

const getStats = () => [
  [STORE.rating, 'Rating on Google'],
  [String(STORE.reviews), 'Google reviews'],
];

export default function DesignedWithIntention() {
  const scope = useGsap((root) => {
    revealLines(root.querySelector('h2'));
    revealLines(root.querySelector('[data-lede]'), { stagger: 0.06 });
    fadeUp(root.querySelectorAll('[data-fade]'), { stagger: 0.12 });
    if (prefersReducedMotion()) return;
    root.querySelectorAll('[data-count]').forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const decimals = (el.dataset.count.split('.')[1] || '').length;
      const o = { v: 0 };
      gsap.to(o, {
        v: target, duration: 2, ease: 'power3.out',
        onUpdate: () => { el.textContent = o.v.toFixed(decimals); },
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
    });
  });

  return (
    <SectionCard tone="cream" label="The Philosophy" index="02" labelledBy="intention-title" innerRef={scope}>
      <div className="grid items-center gap-10 p-3 pt-16 sm:p-4 sm:pt-20 lg:grid-cols-2 lg:gap-14 lg:p-5 lg:pt-20">
        <div className="relative">
          <ImageReveal
            name="intentionModel"
            alt="Woman with bare shoulders wearing a delicate necklace that rests at her collarbone"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="aspect-[4/5] rounded-[24px] lg:aspect-[5/6]"
            parallax={14}
          />
          <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-cream/92 px-4 py-2 text-xs">
            <Star size={13} className="fill-gold text-gold" /> {STORE.rating} on Google
          </div>
        </div>

        <div className="px-3 pb-12 sm:px-6 lg:px-4 lg:py-10 lg:pr-12">
          <h2 id="intention-title" className="display text-[2.9rem] sm:text-6xl lg:text-[4.8rem]">
            Designed <em>with</em><br />intention
          </h2>
          <p data-lede className="editorial mt-7 text-xl leading-relaxed text-cocoa/90 lg:text-[1.4rem]">
            {SITE.texts.philosophyLede}
          </p>
          <p data-fade className="mt-6 max-w-lg leading-relaxed text-muted">
            {SITE.texts.philosophyBody}
          </p>

          <dl className="mt-9 grid grid-cols-2 gap-3">
            {getStats().map(([n, l]) => (
              <div key={l} data-fade className="rounded-2xl bg-cream/80 p-5 shadow-[0_10px_30px_-22px_rgba(51,37,29,.6)]">
                <dt className="sr-only">{l}</dt>
                <dd>
                  <span data-count={n} className="block font-display text-4xl lg:text-5xl">{n}</span>
                  <span className="label mt-2 block text-xs text-muted">{l}</span>
                </dd>
              </div>
            ))}
          </dl>

          <div data-fade className="mt-9">
            <Link to="/contact" className="btn btn-dark">Visit Our Store <ArrowRight size={14} strokeWidth={1.4} /></Link>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
