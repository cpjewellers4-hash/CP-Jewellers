import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import ImageReveal from '../components/ImageReveal';
import SectionHeading from '../components/SectionHeading';
import SectionCard, { RoundArrow } from '../components/SectionCard';
import { useGsap } from '../hooks/useGsap';
import { fadeUp } from '../animations/scrollAnimations';
import { gsap, prefersReducedMotion } from '../animations/gsapConfig';
import { STORE } from '../data/store';
import { SITE } from '../data/site';

/** Glass chip overlaid on a photo, like the hero's info cards. */
function Chip({ index, category, text, to }) {
  return (
    <Link to={to} data-caption className="group absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 rounded-2xl bg-cream/92 p-2.5 pl-3 sm:inset-x-3 sm:bottom-3 sm:gap-3 sm:p-3 sm:pl-4 shadow-[0_12px_40px_-20px_rgba(51,37,29,.6)] sm:inset-x-4 sm:bottom-4">
      <div className="min-w-0">
        <p className="label text-xs text-gold">{category}</p>
        <p className="mt-0.5 line-clamp-2 font-display text-base italic leading-snug sm:truncate sm:text-lg">{text}</p>
      </div>
      <RoundArrow><ArrowUpRight size={15} strokeWidth={1.4} /></RoundArrow>
    </Link>
  );
}

export default function EditorialGallery() {
  const scope = useGsap((root) => {
    fadeUp(root.querySelectorAll('[data-caption]'), { stagger: 0.12, y: 20 });
    fadeUp(root.querySelector('[data-intro]'));
    if (prefersReducedMotion()) return;
    root.querySelectorAll('[data-speed]').forEach((el) => {
      gsap.to(el, {
        yPercent: parseFloat(el.dataset.speed),
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  });

  return (
    <SectionCard first id="edit" tone="sand" label="The Edit" index="01" labelledBy="edit-title" innerRef={scope}>
      <div className="px-5 pb-16 pt-24 sm:px-10 lg:px-16 lg:pb-24 lg:pt-32">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7" id="edit-title">
            <SectionHeading title={<>An edit of<br /><em>extraordinary</em> jewels</>} />
          </div>
          <p data-intro className="max-w-md text-[0.95rem] leading-relaxed text-muted lg:col-span-4 lg:col-start-9 lg:pb-3">
            {SITE.texts.editIntro}
          </p>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-20 lg:grid-cols-12 lg:gap-5">
          <figure className="relative col-span-2 lg:col-span-6 lg:row-span-2">
            <ImageReveal name="editorialModel" alt="Model in an open white shirt wearing layered gold necklaces and pendants" sizes="(min-width: 1024px) 48vw, 100vw" className="aspect-[4/5] rounded-[24px] lg:aspect-auto lg:h-full lg:min-h-[640px]" />
            <Chip index="01" category="Necklaces" text="Layered gold, worn with ease." to="/collections/necklaces" />
          </figure>

          <figure data-speed="-6" className="relative col-span-1 lg:col-span-3">
            <ImageReveal name="hoopsStone" alt="Twisted gold hoop earrings resting on a pale pebble" sizes="(min-width: 1024px) 24vw, 50vw" className="aspect-[3/4] rounded-[24px]" delay={0.1} />
            <Chip index="02" category="Earrings" text="Gold hoops." to="/collections/earrings" />
          </figure>

          <figure data-speed="-12" className="relative col-span-1 lg:col-span-3">
            <ImageReveal name="stackRing" alt="Close-up of rose gold rings with a line of small diamonds on soft fabric" sizes="(min-width: 1024px) 24vw, 50vw" className="aspect-[3/4] rounded-[24px]" delay={0.2} />
            <Chip index="03" category="Rings" text="Softly stacked." to="/collections/rings" />
          </figure>

          <figure className="relative col-span-2 lg:col-span-6">
            <ImageReveal name="goldPendant" alt="Fine gold necklace with a faceted pendant, glowing in warm light" sizes="(min-width: 1024px) 48vw, 100vw" className="aspect-[16/10] rounded-[24px]" direction="left" />
            <a href={STORE.mapsUrl} target="_blank" rel="noreferrer" className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-cream/92 px-4 py-2 text-xs shadow-sm sm:left-4 sm:top-4">
              <MapPin size={13} /> {STORE.addressLines.slice(0, 2).join(", ")}
            </a>
            <Chip index="04" category="Pendants" text="Light, suspended." to="/collections/necklaces" />
          </figure>
        </div>
      </div>
    </SectionCard>
  );
}
