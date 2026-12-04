import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { scrollToTop } from '../animations/gsapConfig';

const R = 22;
const C = 2 * Math.PI * R;

/** Floating back-to-top control with a scroll-progress ring. */
export default function BackToTop() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      setProgress(max > 0 ? y / max : 0);
      setVisible(y > 900);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <button
      type="button"
      onClick={() => scrollToTop()}
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
      className={`fixed bottom-4 right-4 z-40 grid h-11 w-11 sm:h-14 sm:w-14 place-items-center rounded-full bg-cream/95 text-cocoa shadow-[0_8px_30px_-12px_rgba(51,37,29,.35)] transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] hover:bg-cocoa hover:text-cream sm:bottom-8 sm:right-8 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'
      }`}
    >
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 56 56" aria-hidden>
        <circle cx="28" cy="28" r={R} fill="none" stroke="currentColor" strokeOpacity=".15" />
        <circle cx="28" cy="28" r={R} fill="none" stroke="#B89A72" strokeWidth="1.5" strokeDasharray={C} strokeDashoffset={C * (1 - progress)} />
      </svg>
      <ArrowUp size={16} strokeWidth={1.3} />
    </button>
  );
}
