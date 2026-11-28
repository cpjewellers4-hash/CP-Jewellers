import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

gsap.defaults({ ease: 'expo.out', duration: 1.2 });
ScrollTrigger.config({ ignoreMobileResize: true });
// The app restores scroll itself on Back / Forward (see App.jsx). ScrollTrigger
// re-applies whatever mode it saw at start-up after every refresh, so tell it
// "manual" — otherwise the browser jumps first and fights our restore.
ScrollTrigger.clearScrollMemory('manual');

export const EASE = {
  luxe: 'expo.out',
  soft: 'power3.out',
  inOut: 'power4.inOut',
};

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Lenis instance shared across the app (null when smooth scroll is disabled). */
let lenisInstance = null;
export const setLenis = (l) => { lenisInstance = l; };
export const getLenis = () => lenisInstance;

export function scrollToTop(immediate = false) {
  if (lenisInstance) lenisInstance.scrollTo(0, { immediate, duration: 1.6 });
  else window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' });
}

/** Jump to a scroll position (works even while Lenis is paused). */
export function scrollToY(y) {
  if (lenisInstance) {
    lenisInstance.resize(); // page height may have changed since Lenis last measured
    lenisInstance.scrollTo(y, { immediate: true, force: true });
  } else window.scrollTo(0, y);
}

export function lockScroll(locked) {
  if (lenisInstance) locked ? lenisInstance.stop() : lenisInstance.start();
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}

export { gsap, ScrollTrigger, SplitText, Flip };
