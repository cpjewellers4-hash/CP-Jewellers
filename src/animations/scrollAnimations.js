import { gsap, SplitText, prefersReducedMotion } from './gsapConfig';

/**
 * Split a heading into masked lines and rise them in.
 * Must be called inside a gsap.context so it is reverted on unmount.
 */
export function revealLines(el, { trigger, delay = 0, stagger = 0.12, scroll = true, start = 'top 85%' } = {}) {
  if (!el) return null;
  if (prefersReducedMotion()) return null;
  // autoSplit re-splits (and onSplit rebuilds the tween) once web fonts load
  // or the element reflows, so line breaks always match the final typography.
  return SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    linesClass: 'split-line',
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 110,
        duration: 1.4,
        stagger,
        delay,
        ease: 'expo.out',
        scrollTrigger: scroll ? { trigger: trigger || el, start, once: true } : undefined,
      }),
  });
}

/** Stagger-in characters (used for large display words). */
export function revealChars(el, { delay = 0, stagger = 0.045, scroll = false } = {}) {
  if (!el || prefersReducedMotion()) return null;
  return SplitText.create(el, {
    type: 'chars',
    mask: 'chars',
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.chars, {
        yPercent: 120,
        rotate: 6,
        duration: 1.6,
        stagger,
        delay,
        ease: 'expo.out',
        scrollTrigger: scroll ? { trigger: el, start: 'top 85%', once: true } : undefined,
      }),
  });
}

/** Fade + rise for simple elements. */
export function fadeUp(targets, { trigger, stagger = 0.1, y = 40, start = 'top 88%', delay = 0 } = {}) {
  if (prefersReducedMotion()) return null;
  return gsap.from(targets, {
    y,
    autoAlpha: 0,
    duration: 1.3,
    stagger,
    delay,
    ease: 'power3.out',
    scrollTrigger: { trigger: trigger || targets, start, once: true },
  });
}

/** Scrubbed parallax on an inner element (keep the element oversized). */
export function parallax(el, { amount = 12, trigger } = {}) {
  if (!el || prefersReducedMotion()) return null;
  return gsap.fromTo(
    el,
    { yPercent: -amount / 2 },
    {
      yPercent: amount / 2,
      ease: 'none',
      scrollTrigger: { trigger: trigger || el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    }
  );
}

/** Animated hairline divider. */
export function drawLine(el, { start = 'top 90%' } = {}) {
  if (!el || prefersReducedMotion()) return null;
  return gsap.from(el, { scaleX: 0, transformOrigin: 'left center', duration: 1.8, ease: 'expo.inOut', scrollTrigger: { trigger: el, start, once: true } });
}
