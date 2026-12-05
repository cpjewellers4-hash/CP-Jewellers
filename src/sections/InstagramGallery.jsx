import { Link } from 'react-router-dom';
import { MapPin, ArrowUpRight, Navigation } from 'lucide-react';
import { STORE, areasLabel } from '../data/store';
import Img from '../components/Img';
import InstagramIcon from '../components/InstagramIcon';
import { useGsap } from '../hooks/useGsap';
import { revealLines, fadeUp } from '../animations/scrollAnimations';
import { gsap, prefersReducedMotion } from '../animations/gsapConfig';

const POSTS = [
  { image: 'earringsBook', alt: 'Gold knot earrings on an open book beside dried flowers and a gilt mirror', caption: 'Gold earrings', size: 'h-[52vh] lg:h-[62vh] aspect-[4/5]' },
  { image: 'hoopsBlur', alt: 'Twisted gold hoops balanced on a stone in soft light', caption: 'Everyday hoops', size: 'h-[44vh] lg:h-[44vh] aspect-square self-end' },
  { image: 'pendantModel', alt: 'Woman in a black top wearing a fine gold pendant and rings', caption: 'Pendants', size: 'h-[52vh] lg:h-[56vh] aspect-[3/4]' },
  { image: 'ringTray', alt: 'Delicate gold rings displayed in a soft grey ring tray', caption: 'Rings for gifting', size: 'h-[40vh] lg:h-[40vh] aspect-[4/5] self-start' },
  { image: 'stillLife', alt: 'Gold jewellery, a watch and silk laid out in a still life', caption: 'Fine pieces', size: 'h-[52vh] lg:h-[60vh] aspect-[5/6]' },
  { image: 'handsRings', alt: 'Hands adorned with fine rings resting on a white shirt with layered necklaces', caption: 'Layered looks', size: 'h-[48vh] lg:h-[48vh] aspect-[3/4] self-end' },
];

export default function InstagramGallery() {
  const scope = useGsap((root) => {
    revealLines(root.querySelector('h2'));
    fadeUp(root.querySelectorAll('[data-fade]'));
    if (prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    // Desktop: pinned horizontal scroll through the feed
    mm.add('(min-width: 1024px)', () => {
      const track = root.querySelector('[data-track]');
      const card = root.querySelector('[data-pin]');
      const distance = () => Math.max(0, track.scrollWidth - card.clientWidth);
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: root.querySelector('[data-pin]'),
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
      root.querySelectorAll('[data-post] img').forEach((im) => {
        gsap.fromTo(im, { xPercent: -6 }, {
          xPercent: 6, ease: 'none',
          scrollTrigger: { trigger: im.closest('[data-post]'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
        });
      });
    });
  });

  return (
    <section ref={scope} aria-labelledby="ig-title" className="px-2.5 sm:px-3 lg:px-5">
      <div data-pin className="relative flex flex-col justify-center overflow-hidden bg-[#EFE4D6] pb-10 pt-24 lg:h-screen lg:py-0">
        <div className="flex flex-col justify-between gap-6 px-5 sm:flex-row sm:items-end sm:px-10 lg:px-16">
          <div>
            <p data-fade className="label flex items-center gap-3 text-muted"><MapPin size={14} strokeWidth={1.3} className="text-gold" /> {areasLabel()}</p>
            <h2 id="ig-title" className="display mt-4 text-[2.75rem] sm:text-6xl lg:text-[4.4rem]">Moments <em>in gold</em></h2>
          </div>
          <div data-fade className="flex flex-wrap gap-3">
            {STORE.igUrl && (
              <a href={STORE.igUrl} target="_blank" rel="noopener noreferrer" className="btn btn-light w-fit">
                <InstagramIcon size={14} /> Follow {STORE.igHandle}
              </a>
            )}
            <a href={STORE.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-dark w-fit">
              Get Directions <Navigation size={14} strokeWidth={1.3} />
            </a>
          </div>
        </div>

        <div className="no-scrollbar mt-10 overflow-x-auto lg:mt-12 lg:overflow-visible" data-lenis-prevent-touch>
          <ul data-track className="flex w-max snap-x snap-mandatory gap-3 px-5 sm:gap-4 sm:px-10 lg:items-center lg:px-16">
            {POSTS.map((p, i) => (
              <li key={p.image} data-post className="group relative shrink-0 snap-start">
                <Link to="/jewellery" className={`relative block max-h-[600px] min-h-[300px] overflow-hidden rounded-[24px] bg-sand ${p.size}`} aria-label={`${p.caption} — browse jewellery`}>
                  <Img name={p.image} alt={p.alt} sizes="(min-width: 1024px) 30vw, 70vw" className="h-full w-full scale-[1.14] object-cover transition-[filter] duration-700 group-hover:brightness-95" />
                  <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-2xl bg-cream/92 p-2.5 pl-4">
                    <span className="truncate font-display text-base italic">{p.caption}</span>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cocoa text-cream transition-transform duration-500 group-hover:scale-110"><ArrowUpRight size={14} strokeWidth={1.4} /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
