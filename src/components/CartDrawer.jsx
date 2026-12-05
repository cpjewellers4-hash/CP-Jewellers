import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Minus, Plus, ShoppingBag, MessageCircle } from 'lucide-react';
import { useCart, useUI, selectCount, MAX_ITEM_QTY } from '../store/cartStore';
import { getProduct } from '../data/products';
import { getCollection } from '../data/collections';
import { STORE, storeLocations, whatsappUrl } from '../data/store';
import { drawerVariants, fadeVariants, EASE_LUXE } from '../animations/pageTransitions';
import Img from './Img';

export default function CartDrawer() {
  const { cartOpen, closeCart } = useUI();
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const count = useCart(selectCount);

  // "I like these pieces" message: each piece with collection, carat, tag no., quantity and link.
  // Plain text only (no emoji) so it reads the same on every phone; *…* is WhatsApp bold.
  const sendOnWhatsApp = () => {
    const pieces = items.map((item) => ({ item, p: getProduct(item.id) })).filter((x) => x.p);
    const blocks = pieces.map(({ item, p }, i) => {
      const cat = getCollection(p.category)?.name || p.category;
      const meta = [p.karat && `Carat: ${p.karat}`, p.tag && `Tag no.: ${p.tag}`].filter(Boolean).join('  |  ');
      return [
        `${i + 1}. *${p.name}*`,
        cat && `   Collection: ${cat}`,
        meta && `   ${meta}`,
        `   Quantity: ${item.qty}`,
        `   ${window.location.origin}/product/${p.id}`,
      ].filter(Boolean).join('\n');
    });
    const total = pieces.reduce((n, x) => n + x.item.qty, 0);
    const stores = storeLocations().map((l) => String(l.area || '').split(',')[0].trim()).filter(Boolean).join(' / ');
    const text = [
      `Namaste ${STORE.name},`,
      '',
      `Mujhe aapki website par ye jewellery pasand aayi hai (${total} item${total > 1 ? 's' : ''}):`,
      '',
      blocks.join('\n\n'),
      '',
      'Kripya bataiye:',
      '- Aaj ka price (making charges ke saath)',
      `- Kis store mein available hai${stores ? ` (${stores})` : ''}`,
      '- Kab aakar dekh sakte hain',
      '',
      'Dhanyavaad!',
    ].join('\n');
    window.open(whatsappUrl(text), '_blank', 'noopener');
  };

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e) => e.key === 'Escape' && closeCart();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartOpen, closeCart]);

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-[60]">
          <motion.div variants={fadeVariants} initial="hidden" animate="visible" exit="exit" onClick={closeCart} className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" />
          <motion.aside
            variants={drawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            className="absolute right-0 top-0 flex h-full w-full max-w-[460px] flex-col bg-cream shadow-2xl"
            data-lenis-prevent
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-6 sm:px-8">
              <p className="font-display text-3xl font-light">Your Bag <span className="label align-middle text-muted">({count})</span></p>
              <button type="button" onClick={closeCart} aria-label="Close bag" className="grid h-11 w-11 place-items-center rounded-full hover:bg-sand" autoFocus>
                <X size={18} strokeWidth={1.3} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <ShoppingBag size={34} strokeWidth={1} className="text-gold" />
                <p className="mt-6 font-display text-3xl font-light">Your bag is empty</p>
                <p className="mt-3 max-w-xs text-sm text-muted">Discover pieces made to be treasured — and passed down.</p>
                <Link to="/jewellery" onClick={closeCart} className="btn btn-dark mt-8">Explore jewellery</Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 overflow-y-auto px-6 sm:px-8">
                  <AnimatePresence initial={false}>
                    {items.map((item) => {
                      const p = getProduct(item.id);
                      return (
                        <motion.li
                          key={item.id}
                          layout
                          initial={{ opacity: 0, x: 30 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 30, height: 0, paddingTop: 0, paddingBottom: 0 }}
                          transition={{ duration: 0.6, ease: EASE_LUXE }}
                          className="flex gap-5 overflow-hidden border-b border-line py-6"
                        >
                          <Link to={`/product/${p.id}`} onClick={closeCart} className="h-28 w-22 shrink-0 overflow-hidden bg-sand">
                            <Img name={p.images[0]} marked alt={p.alt} sizes="100px" className="h-full w-full object-cover" />
                          </Link>
                          <div className="flex flex-1 flex-col">
                            <div className="flex justify-between gap-3">
                              <div>
                                <p className="label text-xs text-muted">{p.category}</p>
                                <Link to={`/product/${p.id}`} onClick={closeCart} className="mt-1 block font-display text-xl leading-tight">{p.name}</Link>
                              </div>
                            </div>
                            <div className="mt-auto flex items-center justify-between pt-3">
                              <div className="flex items-center rounded-full border border-line">
                                <button type="button" onClick={() => setQty(item.id, item.qty - 1)} aria-label={`Decrease quantity of ${p.name}`} className="grid h-9 w-9 place-items-center"><Minus size={13} /></button>
                                <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">{item.qty}</span>
                                <button type="button" onClick={() => setQty(item.id, item.qty + 1)} disabled={item.qty >= MAX_ITEM_QTY} aria-label={`Increase quantity of ${p.name}`} className="grid h-9 w-9 place-items-center disabled:opacity-30"><Plus size={13} /></button>
                              </div>
                              <button type="button" onClick={() => remove(item.id)} className="label link-underline text-xs text-muted">Remove</button>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
                <div className="border-t border-line px-6 py-6 sm:px-8">
                  <p className="font-display text-2xl leading-snug">Liked these pieces?</p>
                  <p className="mt-1.5 text-sm text-muted">Send your picks to us on WhatsApp — we’ll reply with today’s price and availability.</p>
                  <button type="button" onClick={sendOnWhatsApp} className="btn mt-5 w-full bg-[#1f8f4e] text-white hover:bg-[#187a42]">
                    <MessageCircle size={16} /> Send on WhatsApp
                  </button>
                  <button type="button" onClick={closeCart} className="label link-underline mx-auto mt-4 block text-xs text-muted">Continue shopping</button>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
