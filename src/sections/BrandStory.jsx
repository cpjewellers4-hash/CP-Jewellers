import { Link } from 'react-router-dom';
import { ArrowRight, Gem, HeartHandshake, MapPin } from 'lucide-react';
import ImageReveal from '../components/ImageReveal';
import SectionCard from '../components/SectionCard';
import { useGsap } from '../hooks/useGsap';
import { revealLines, fadeUp } from '../animations/scrollAnimations';
import { gsap, prefersReducedMotion } from '../animations/gsapConfig';
import { STORE, storeLocations } from '../data/store';
import { SITE } from '../data/site';

const getPillars = () => [
  { Icon: Gem, title: 'For every occasion', text: 'Weddings, festivals, gifts or everyday wear — find jewellery for every moment under one roof.' },
  { Icon: HeartHandshake, title: 'Personal guidance', text: 'Come in, try pieces on and get honest help choosing what suits you and your budget.' },
  { Icon: MapPin, title: 'Easy to find', text: `${storeLocations().map((l) => `${l.addressLines[0]}, ${String(l.area).split(',')[0]}`).join(' · ')} — call ${STORE.phone} before you visit.` },
];

export default function BrandStory() {
  const scope = useGsap((root) => {
    revealLines(root.querySelector('h2'), { stagger: 0.15 });
    fadeUp(root.querySelectorAll('[data-pillar]'), { stagger: 0.12 });
    fadeUp(root.querySelector('[data-fade]'));
    if (prefersReducedMotion()) return;
    gsap.fromTo(root.querySelector('[data-drift]'), { xPercent: 6 }, {
      xPercent: -24, ease: 'none',
      scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true },
    });
    gsap.to(root.querySelector('[data-layer]'), {
      yPercent: -20, ease: 'none',
      scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  return (
    <SectionCard tone="cream" label="Our Story" index="06" labelledBy="story-title" innerRef={scope}>
      <p data-drift aria-hidden className="pointer-events-none absolute left-0 top-16 select-none whitespace-nowrap font-display text-[16vw] italic leading-none text-cocoa/[0.05]">
        Beauty beyond ordinary · Beauty beyond ordinary
      </p>

      <div className="relative grid gap-12 p-3 pt-20 sm:p-4 sm:pt-24 lg:grid-cols-2 lg:gap-14 lg:p-5 lg:pt-20">
        {/* Layered imagery */}
        <div className="relative pb-16 lg:pb-0">
          <ImageReveal name="layeredOlive" alt="Layered rose gold necklaces with a pearl drop worn over an olive knit" sizes="(min-width: 1024px) 40vw, 80vw" className="aspect-[4/5] w-[82%] rounded-[24px] lg:aspect-[5/6]" />
          <div data-layer className="absolute bottom-0 right-0 w-[48%] rounded-[24px] bg-[#E9DDCC] p-2 lg:-bottom-6">
            <ImageReveal name="shirtModel" alt="Woman in a white shirt wearing a delicate gold chain with a tiny pendant" sizes="(min-width: 1024px) 22vw, 45vw" className="aspect-[3/4] rounded-[18px]" delay={0.2} direction="left" />
          </div>
        </div>

        <div className="px-3 pb-12 sm:px-6 lg:self-center lg:px-4 lg:py-16 lg:pr-12">
          <h2 id="story-title" className="display text-[3rem] sm:text-6xl lg:text-[5rem]">
            Beauty beyond<br /><em>ordinary.</em>
          </h2>
          <p data-fade className="editorial mt-7 text-xl leading-relaxed text-cocoa/90">
            {SITE.texts.storyLede}
          </p>

          <ul className="mt-9 grid gap-3">
            {getPillars().map(({ Icon, title, text }) => (
              <li key={title} data-pillar className="flex gap-4 rounded-2xl bg-cream/80 p-4 shadow-[0_10px_30px_-24px_rgba(51,37,29,.6)]">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cocoa text-cream"><Icon size={17} strokeWidth={1.4} /></span>
                <div>
                  <h3 className="font-medium text-cocoa">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-9">
            <Link to="/our-story" className="btn btn-dark">About us <ArrowRight size={14} strokeWidth={1.4} /></Link>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
