import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from '../animations/gsapConfig';
import { useFinePointer, useReducedMotion } from '../hooks/useMediaQuery';

/**
 * Pill button that leans towards the pointer. Renders a <Link> when `to` is
 * given, otherwise a <button>.
 */
export default function MagneticButton({ to, variant = 'dark', strength = 0.35, className = '', children, ...rest }) {
  const ref = useRef(null);
  const inner = useRef(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!fine || reduced) return;
    const el = ref.current;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    const ixTo = gsap.quickTo(inner.current, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    const iyTo = gsap.quickTo(inner.current, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      xTo(x * strength); yTo(y * strength); ixTo(x * strength * 0.4); iyTo(y * strength * 0.4);
    };
    const leave = () => { xTo(0); yTo(0); ixTo(0); iyTo(0); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, [fine, reduced, strength]);

  const cls = `btn btn-${variant} ${className}`;
  const content = <span ref={inner} className="relative inline-flex items-center gap-3">{children}</span>;
  return to ? (
    <Link ref={ref} to={to} className={cls} {...rest}>{content}</Link>
  ) : (
    <button ref={ref} type="button" className={cls} {...rest}>{content}</button>
  );
}
