import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, ArrowRight } from 'lucide-react';
import { useUI } from '../store/cartStore';
import { visibleProducts, formatPrice } from '../data/products';
import { collections } from '../data/collections';
import { EASE_LUXE } from '../animations/pageTransitions';
import Img from './Img';
import { STORE } from '../data/store';

const SUGGESTIONS = ['Diamond', 'Gold earrings', 'Necklace', 'Bracelet', 'Solitaire'];

export default function SearchOverlay() {
  const { searchOpen, closeSearch, openSearch } = useUI();
  const [q, setQ] = useState('');
  const input = useRef(null);

  // "/" or Ctrl/Cmd+K opens search, Escape closes it
  useEffect(() => {
    const onKey = (e) => {
      const typing = /input|textarea|select/i.test(document.activeElement?.tagName);
      if (!typing && (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'))) {
        e.preventDefault();
        openSearch();
      }
      if (e.key === 'Escape') closeSearch();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openSearch, closeSearch]);

  useEffect(() => {
    if (searchOpen) setTimeout(() => input.current?.focus(), 350);
    else setQ('');
  }, [searchOpen]);

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    const words = t.split(/\s+/);
    return visibleProducts().filter((p) => {
      const hay = `${p.name} ${p.category} ${p.description}`.toLowerCase();
      return words.every((w) => hay.includes(w.replace(/s$/, '')));
    });
  }, [q]);

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 0.8, ease: EASE_LUXE }}
          className="fixed inset-0 z-[70] overflow-y-auto bg-ivory"
          role="dialog"
          aria-modal="true"
          aria-label="Search"
          data-lenis-prevent
        >
          <div className="container-x py-6">
            <div className="flex items-center justify-between">
              <span className="font-display text-[1.2rem] font-medium tracking-[0.14em] sm:text-[1.35rem]">{STORE.wordmark}</span>
              <button type="button" onClick={closeSearch} aria-label="Close search" className="grid h-11 w-11 place-items-center rounded-full hover:bg-sand">
                <X size={20} strokeWidth={1.3} />
              </button>
            </div>

            <form onSubmit={(e) => e.preventDefault()} role="search" className="mx-auto mt-[8vh] max-w-4xl">
              <label htmlFor="site-search" className="label text-muted">Search our jewellery</label>
              <div className="mt-4 flex items-center gap-4 border-b border-cocoa pb-4">
                <Search size={26} strokeWidth={1} />
                <input
                  id="site-search"
                  ref={input}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Rings, diamonds, gold…"
                  autoComplete="off"
                  className="w-full bg-transparent font-display text-4xl font-light placeholder:text-muted/50 focus:outline-none sm:text-6xl"
                />
              </div>

              {!q && (
                <div className="mt-8">
                  <p className="label text-muted">Popular</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button key={s} type="button" onClick={() => setQ(s)} className="rounded-full border border-line px-5 py-2.5 text-sm transition-colors hover:border-cocoa">{s}</button>
                    ))}
                  </div>
                  <p className="label mt-12 text-muted">Collections</p>
                  <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {collections.map((c) => (
                      <li key={c.slug}>
                        <Link to={`/collections/${c.slug}`} onClick={closeSearch} className="group block">
                          <div className="img-zoom aspect-square overflow-hidden bg-sand"><Img name={c.image} alt="" sizes="25vw" className="h-full w-full object-cover" /></div>
                          <p className="mt-2 font-display text-lg">{c.name}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {q && (
                <div className="mt-8" aria-live="polite">
                  <p className="label text-muted">{results.length} {results.length === 1 ? 'result' : 'results'}</p>
                  {results.length === 0 ? (
                    <p className="mt-6 font-display text-2xl font-light">Nothing found for “{q}”. Try “gold” or “diamond”.</p>
                  ) : (
                    <ul className="mt-4 divide-y divide-line">
                      {results.map((p, i) => (
                        <motion.li key={p.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                          <Link to={`/product/${p.id}`} onClick={closeSearch} className="group flex items-center gap-5 py-4">
                            <div className="h-20 w-16 shrink-0 overflow-hidden bg-sand"><Img name={p.images[0]} alt="" sizes="80px" className="h-full w-full object-cover" /></div>
                            <div className="flex-1">
                              <p className="font-display text-2xl leading-tight">{p.name}</p>
                              <p className="label text-xs text-muted">{p.category}</p>
                            </div>
                            <span className="font-display text-xl">{formatPrice(p.price)}</span>
                            <ArrowRight size={16} strokeWidth={1.2} className="transition-transform duration-500 group-hover:translate-x-1" />
                          </Link>
                        </motion.li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
