export const EASE_LUXE = [0.22, 1, 0.36, 1];

/** Route-level fade/lift used by <PageTransition>. */
export const pageVariants = {
  initial: { opacity: 0, y: 24 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE_LUXE, delay: 0.35 } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.45, ease: EASE_LUXE } },
};

/** Curtain that sweeps across on route change. */
export const curtainVariants = {
  initial: { scaleY: 0, originY: 1 },
  animate: { scaleY: [0, 1, 1, 0], originY: [1, 1, 0, 0], transition: { duration: 1.1, times: [0, 0.42, 0.58, 1], ease: EASE_LUXE } },
};

export const drawerVariants = {
  hidden: { x: '100%' },
  visible: { x: 0, transition: { duration: 0.8, ease: EASE_LUXE } },
  exit: { x: '100%', transition: { duration: 0.55, ease: EASE_LUXE } },
};

export const fadeVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.5 } },
  exit: { opacity: 0, transition: { duration: 0.4 } },
};
