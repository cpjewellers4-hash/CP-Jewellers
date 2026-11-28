import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { getProduct } from '../data/products';

const MAX_QTY = 10;

export const useCart = create(
  persist(
    (set) => ({
      items: [], // { id, qty }
      add: (id, qty = 1) =>
        set((s) => {
          const found = s.items.find((i) => i.id === id);
          return {
            items: found
              ? s.items.map((i) => (i.id === id ? { ...i, qty: Math.min(i.qty + qty, MAX_QTY) } : i))
              : [...s.items, { id, qty: Math.min(qty, MAX_QTY) }],
          };
        }),
      setQty: (id, qty) =>
        set((s) => ({
          items:
            qty <= 0
              ? s.items.filter((i) => i.id !== id)
              : s.items.map((i) => (i.id === id ? { ...i, qty: Math.min(qty, MAX_QTY) } : i)),
        })),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'cpjewellers-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ items: s.items }),
      // Ignore items whose product no longer exists in the catalogue.
      merge: (persisted, current) => ({
        ...current,
        items: Array.isArray(persisted?.items) ? persisted.items.filter((i) => getProduct(i.id)) : [],
      }),
    }
  )
);

export const selectCount = (s) => s.items.reduce((n, i) => n + i.qty, 0);
export const selectSubtotal = (s) => s.items.reduce((n, i) => n + (getProduct(i.id)?.price ?? 0) * i.qty, 0);

export const MAX_ITEM_QTY = MAX_QTY;

export const useUI = create((set) => ({
  ready: false, // true once the preloader has lifted
  setReady: () => set({ ready: true }),
  cartOpen: false,
  searchOpen: false,
  menuOpen: false,
  toast: null,
  openCart: () => set({ cartOpen: true, searchOpen: false, menuOpen: false, toast: null }),
  closeCart: () => set({ cartOpen: false }),
  openSearch: () => set({ searchOpen: true, cartOpen: false, menuOpen: false }),
  closeSearch: () => set({ searchOpen: false }),
  toggleMenu: () => set((s) => ({ menuOpen: !s.menuOpen })),
  closeMenu: () => set({ menuOpen: false }),
  showToast: (toast) => set({ toast: { ...toast, key: Date.now() } }),
  hideToast: () => set({ toast: null }),
}));
