import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, ShoppingBag, ChevronDown, X, ArrowUpRight } from 'lucide-react';
import InstagramIcon from './InstagramIcon';
import { useCart, useUI, selectCount } from '../store/cartStore';
import { collections } from '../data/collections';
import { gsap, prefersReducedMotion } from '../animations/gsapConfig';
import { EASE_LUXE } from '../animations/pageTransitions';
import Img from './Img';
import { STORE } from '../data/store';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/our-story', label: 'About' },
  { to: '/collections', label: 'Collections', dropdown: true },
  { to: '/jewellery', label: 'Jewellery' },
  { to: '/editorial', label: 'Guides' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar({ ready }) {
  const ref = useRef(null);
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const count = useCart(selectCount);
  const { openCart, openSearch, menuOpen, toggleMenu, closeMenu } = useUI();
  const badge = useRef(null);
  const revealUntil = useRef(0);

  // Background / hide-on-scroll behaviour
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y <= 320 || y < last - 2) setHidden(false);
      else if (y > last + 2 && performance.now() > revealUntil.current) setHidden(true);
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Entrance after the preloader
  useEffect(() => {
    if (!ready || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('[data-nav-item]', { y: -24, autoAlpha: 0, duration: 1.2, stagger: 0.06, ease: 'expo.out', delay: 0.2 });
    }, ref);
    return () => ctx.revert();
  }, [ready]);

  // Bag bump feedback
  useEffect(() => {
    if (count) {
      // reveal the bag when something is added, and keep it in view briefly
      revealUntil.current = performance.now() + 1500;
      setHidden(false);
    }
    if (count && badge.current) gsap.fromTo(badge.current, { scale: 1.6 }, { scale: 1, duration: 0.8, ease: 'elastic.out(1,0.4)' });
  }, [count]);

  useEffect(() => { closeMenu(); setDropdown(false); }, [pathname, closeMenu]);

  // Let sticky page bars sit under the header, or move up when it hides
  const navHidden = hidden && !dropdown && !menuOpen;
  useEffect(() => {
    document.documentElement.dataset.nav = navHidden ? 'hidden' : 'shown';
    return () => { delete document.documentElement.dataset.nav; };
  }, [navHidden]);

  const onDark = false;
  const solid = scrolled || dropdown;

  const pill = ({ isActive }) =>
    `label inline-flex items-center rounded-full px-4 py-2.5 text-xs transition-colors duration-300 ${isActive ? 'bg-ivory/85 shadow-[0_1px_8px_-4px_rgba(51,37,29,.35)]' : 'hover:bg-ivory/55'}`;
  const renderLink = (l) => (
    <li key={l.to} data-nav-item className="relative">
      {l.dropdown ? (
        <div onMouseEnter={() => setDropdown(true)} className="flex items-center">
          <NavLink to={l.to} className={pill}>{l.label}</NavLink>
          <button
            type="button"
            aria-label="Show collections menu"
            aria-expanded={dropdown}
            aria-controls="collections-menu"
            onClick={() => setDropdown((d) => !d)}
            className="-ml-2 p-1"
          >
            <ChevronDown size={12} strokeWidth={1.5} className={`transition-transform duration-500 ${dropdown ? 'rotate-180' : ''}`} />
          </button>
        </div>
      ) : (
        <NavLink to={l.to} end={l.end} onMouseEnter={() => setDropdown(false)} className={pill}>{l.label}</NavLink>
      )}
    </li>
  );

  return (
    <>
      <header
        ref={ref}
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,box-shadow,backdrop-filter] duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${
          hidden && !dropdown && !menuOpen ? '-translate-y-full' : 'translate-y-0'
        } ${solid ? 'bg-ivory/95 shadow-[0_1px_0_0_#D9CCBD]' : 'bg-transparent'} ${onDark ? 'text-cream' : 'text-cocoa'}`}
        style={{ top: 'var(--band-h, 0px)' }}
        onMouseLeave={() => setDropdown(false)}
      >
        <nav aria-label="Primary" className="container-x flex h-[72px] items-center justify-between lg:grid lg:h-[84px] lg:grid-cols-[1fr_auto_1fr] lg:px-12 xl:px-16">
          <ul className="hidden items-center gap-1 lg:flex">
            {LINKS.slice(0, 3).map(renderLink)}
          </ul>

          <Link to="/" data-nav-item className="flex flex-col leading-none lg:items-center lg:px-10" aria-label={`${STORE.name} home`}>
            <span className="whitespace-nowrap font-display text-[clamp(0.95rem,5vw,1.2rem)] font-medium tracking-[0.12em] sm:text-[1.35rem] sm:tracking-[0.14em] lg:text-[1.55rem]">{STORE.wordmark}</span>
            <span className="mt-1 text-[0.7rem] tracking-[0.04em] text-muted">{STORE.hindiName}</span>
          </Link>

          <div className="flex items-center justify-end gap-0 sm:gap-1">
            <ul className="mr-2 hidden items-center gap-1 lg:flex">
              {LINKS.slice(3).map(renderLink)}
            </ul>
            <button data-nav-item type="button" onClick={openSearch} aria-label="Search" className="grid h-10 w-10 place-items-center sm:h-11 sm:w-11 rounded-full transition-colors hover:bg-ivory/70">
              <Search size={18} strokeWidth={1.3} />
            </button>
            <button data-nav-item type="button" onClick={openCart} aria-label={`Shopping bag, ${count} items`} className="relative grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-ivory/70 sm:h-11 sm:w-11">
              <ShoppingBag size={18} strokeWidth={1.3} />
              {count > 0 && (
                <span ref={badge} className="absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-cocoa px-1 font-label text-xs font-semibold text-cream">
                  {count}
                </span>
              )}
            </button>
            {STORE.igUrl && (
              <a data-nav-item href={STORE.igUrl} target="_blank" rel="noopener noreferrer" aria-label={`${STORE.name} on Instagram`} title={STORE.igHandle}
                className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-ivory/70 sm:h-11 sm:w-11">
                <InstagramIcon size={18} strokeWidth={1.4} />
              </a>
            )}
            <button
              data-nav-item
              type="button"
              onClick={toggleMenu}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className="grid h-10 w-10 place-items-center sm:ml-1 sm:h-11 sm:w-11 lg:hidden"
            >
              <span className="relative block h-3 w-6">
                <span className={`absolute left-0 h-px w-6 bg-current transition-all duration-500 ${menuOpen ? 'top-1.5 rotate-45' : 'top-0'}`} />
                <span className={`absolute left-0 h-px bg-current transition-all duration-500 ${menuOpen ? 'top-1.5 w-6 -rotate-45' : 'top-3 w-4'}`} />
              </span>
            </button>
          </div>
        </nav>

        {/* Collections dropdown */}
        <AnimatePresence>
          {dropdown && (
            <motion.div
              id="collections-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.5, ease: EASE_LUXE }}
              className="absolute inset-x-0 top-full hidden border-t border-line bg-ivory/95 backdrop-blur-xl lg:block"
            >
              <div className="container-x grid grid-cols-[1fr_3fr] gap-12 py-10">
                <div className="flex flex-col justify-between">
                  <div>
                    <p className="label text-muted">The Collections</p>
                    <p className="mt-4 font-display text-4xl font-light leading-tight">Jewellery for<br /><em>every occasion.</em></p>
                  </div>
                  <Link to="/jewellery" className="label link-underline mt-8 inline-flex w-fit items-center gap-2">
                    Shop all jewellery <ArrowUpRight size={14} strokeWidth={1.3} />
                  </Link>
                </div>
                <ul className="grid grid-cols-5 gap-4">
                  {collections.map((c, i) => (
                    <motion.li key={c.slug} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i + 0.1, duration: 0.7, ease: EASE_LUXE }}>
                      <Link to={`/collections/${c.slug}`} className="group block" onClick={() => setDropdown(false)}>
                        <div className="img-zoom aspect-square overflow-hidden rounded-[2px] bg-sand">
                          <Img name={c.image} alt="" sizes="20vw" className="h-full w-full object-cover" />
                        </div>
                        <p className="mt-3 font-display text-xl">{c.name}</p>
                        <p className="label text-xs text-muted">{c.title}</p>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.8, ease: EASE_LUXE }}
            className="fixed inset-0 z-40 flex flex-col bg-ivory pt-[calc(88px+var(--band-h,0px))] lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <ul className="container-x flex flex-col">
              {LINKS.map((l, i) => (
                <motion.li
                  key={l.to}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.06, duration: 0.8, ease: EASE_LUXE }}
                  className="border-b border-line"
                >
                  <NavLink to={l.to} end={l.end} className="flex items-baseline justify-between py-4 font-display text-[2.4rem] font-light leading-none">
                    {l.label}
                  </NavLink>
                </motion.li>
              ))}
            </ul>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="container-x mt-auto flex items-center justify-end pb-8">
              <button type="button" onClick={closeMenu} className="label inline-flex items-center gap-2">Close <X size={14} /></button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
