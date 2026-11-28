import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useUI } from '../store/cartStore';
import { EASE_LUXE } from '../animations/pageTransitions';
import Img from './Img';

/** "Added to bag" confirmation with a shortcut into the bag. */
export default function Toast() {
  const { toast, hideToast, openCart } = useUI();

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(hideToast, 3800);
    return () => clearTimeout(t);
  }, [toast, hideToast]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[65] flex justify-center px-4 sm:bottom-auto sm:left-auto sm:right-6 sm:top-24 sm:justify-end" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.key}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.6, ease: EASE_LUXE }}
            className="pointer-events-auto flex w-full max-w-sm items-center gap-4 bg-cocoa p-3 pr-5 text-cream shadow-2xl"
          >
            {toast.image && <div className="h-16 w-14 shrink-0 overflow-hidden"><Img name={toast.image} alt="" sizes="60px" className="h-full w-full object-cover" /></div>}
            <div className="flex-1">
              <p className="label flex items-center gap-2 text-xs text-champagne"><Check size={12} /> Added to bag</p>
              <p className="mt-1 font-display text-lg leading-tight">{toast.title}</p>
            </div>
            <button type="button" onClick={() => { hideToast(); openCart(); }} className="label link-underline text-xs text-champagne">View</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
