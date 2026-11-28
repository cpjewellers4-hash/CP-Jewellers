import Img from './Img';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../animations/gsapConfig';

const OFFSET = { up: { y: 70 }, down: { y: -70 }, left: { x: -60 }, right: { x: 60 } };

/**
 * Rounded image that rises/fades in on scroll while the oversized inner image
 * settles, then drifts with subtle parallax. Uses only transform + opacity
 * (GPU-composited) — no clip-path repaints while scrolling.
 */
export default function ImageReveal({
  name,
  alt,
  sizes,
  className = '',
  imgClassName = '',
  parallax = 10,
  direction = 'up',
  delay = 0,
  priority = false,
  zoom = true,
  children,
}) {
  const scope = useGsap((root) => {
    if (prefersReducedMotion()) return;
    const inner = root.querySelector('[data-inner]');
    gsap.timeline({ delay, scrollTrigger: { trigger: root, start: 'top 90%', once: true } })
      .fromTo(root, { autoAlpha: 0, ...OFFSET[direction] }, { autoAlpha: 1, x: 0, y: 0, duration: 1.3, ease: 'expo.out', force3D: true }, 0)
      .fromTo(inner, { scale: 1.3 }, { scale: 1.12, duration: 2, ease: 'expo.out', force3D: true }, 0);
    if (parallax) {
      gsap.fromTo(
        inner.firstElementChild,
        { yPercent: -parallax / 2 },
        { yPercent: parallax / 2, ease: 'none', force3D: true, scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true } }
      );
    }
  });

  return (
    <div ref={scope} className={`relative isolate overflow-hidden bg-sand ${zoom ? 'img-zoom' : ''} ${className}`}>
      <div data-inner className="absolute inset-0 scale-[1.12]">
        <div className="h-full w-full will-change-transform">
          <Img name={name} alt={alt} sizes={sizes} priority={priority} className={`h-full w-full object-cover ${imgClassName}`} />
        </div>
      </div>
      {children}
    </div>
  );
}
