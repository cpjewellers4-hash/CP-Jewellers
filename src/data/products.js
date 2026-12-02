import { SITE } from './site';
// Demo catalogue: product photos are stock images and prices are placeholders.
// Replace with the store's real pieces, weights and prices.
const D = {
  materials: 'Ask in store for metal purity, weight and making charges.',
  care: 'Store each piece separately in a soft pouch. Wipe gently with a dry cloth and keep away from perfume and water.',
  shipping: 'Demo listing — please visit our store in Kohka or Supela or call to check availability and today’s price.',
};

export const products = [
  { id: 'diamond-solitaire-ring', name: 'Diamond Solitaire Ring', category: 'rings', price: 85000, images: ['solitaire', 'ringStack'], badge: 'Bestseller',
    alt: 'Round diamond solitaire ring with a halo of small diamonds on a dark surface',
    description: 'A round diamond on a slender band, surrounded by a halo of small stones — a classic choice for engagements.', ...D },
  { id: 'gold-hoop-earrings', name: 'Twisted Gold Hoops', category: 'earrings', price: 24500, images: ['hoopsStone', 'hoopsBlur'], badge: 'New',
    alt: 'Twisted gold hoop earrings resting on a pale pebble',
    description: 'Twisted gold hoops with a softly rippled surface that catches the light — easy to wear every day.', ...D },
  { id: 'diamond-pendant-necklace', name: 'Diamond Pendant Necklace', category: 'necklaces', price: 68000, images: ['cushionPendant', 'diamondPendant'], badge: 'Bestseller',
    alt: 'Cushion-shaped diamond pendant with a halo on a fine chain',
    description: 'A sparkling centre stone framed by a halo of diamonds, on a fine chain.', ...D },
  { id: 'classic-gold-bracelet', name: 'Classic Gold Bracelet', category: 'bracelets', price: 42000, images: ['goldBracelet', 'handsBracelet'],
    alt: 'Polished gold chain bracelet resting on an open magazine',
    description: 'Bold polished links with a secure clasp — a gift that lasts.', ...D },
  { id: 'drop-earrings', name: 'Stone Drop Earrings', category: 'earrings', price: 36000, images: ['dropEarrings', 'earringsBook'],
    alt: 'Rose gold teardrop earrings with champagne stones and small diamonds',
    description: 'Teardrop stones framed with small diamonds — made for weddings and festive evenings.', ...D },
  { id: 'tennis-bracelet', name: 'Diamond Tennis Bracelet', category: 'bracelets', price: 110000, images: ['tennisBracelet', 'roseBracelet'],
    alt: 'Diamond tennis bracelet with a continuous line of round stones',
    description: 'A continuous line of round diamonds, each set in its own claw setting.', ...D },
  { id: 'pink-stone-ring', name: 'Pink Stone Ring', category: 'rings', price: 52000, images: ['sapphireRing', 'roseRing'],
    alt: 'Rectangular pink stone ring with a diamond halo in rose gold',
    description: 'A rectangular pink stone wrapped in a halo of diamonds, set in rose gold.', ...D },
  { id: 'gold-pendant', name: 'Gold Pendant Chain', category: 'necklaces', price: 28500, images: ['goldPendant', 'neckLayers'], badge: 'New',
    alt: 'Gold necklace with a faceted blue pendant and an open circle charm',
    description: 'A faceted pendant on a fine gold chain — lovely on its own or layered.', ...D },
  { id: 'gold-wedding-bands', name: 'Gold Wedding Bands', category: 'rings', price: 32000, images: ['goldBands', 'ringsBox'],
    alt: 'Two polished yellow gold wedding bands',
    description: 'Comfortable polished gold bands in a classic shape — sold as a pair.', ...D },
  { id: 'diamond-studs', name: 'Diamond Flower Studs', category: 'earrings', price: 46000, images: ['diamondStuds', 'stillLife'],
    alt: 'Gold flower-shaped earrings with round diamond centres on a dark background',
    description: 'Round diamonds set in a flower-shaped gold setting.', ...D },
  { id: 'heart-diamond-necklace', name: 'Heart Diamond Necklace', category: 'necklaces', price: 49000, images: ['heartNecklace', 'shirtModel'],
    alt: 'Open heart necklace set with small diamonds on a fine white gold chain',
    description: 'An open heart set with small diamonds, on a fine chain — a favourite gift.', ...D },
  { id: 'gold-bangle-set', name: 'Gold Bangle Set', category: 'bracelets', price: 95000, images: ['bangles', 'layeredChains'],
    alt: 'Stack of textured yellow gold bangles',
    description: 'A set of textured gold bangles, to be worn together or apart.', ...D },
];

export const featuredIds = ['diamond-solitaire-ring', 'gold-hoop-earrings', 'diamond-pendant-necklace', 'classic-gold-bracelet'];
// Default flags (the admin can change them per product).
products.forEach((p) => { p.featured = featuredIds.includes(p.id); p.hidden = false; p.showPrice = true; });

const fmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const formatPrice = (n) => (Number.isFinite(Number(n)) && Number(n) > 0 ? fmt.format(Number(n)) : 'Price on request');

/** Products shown on the site (hidden ones are excluded everywhere). */
export const visibleProducts = () => products.filter((p) => !p.hidden);
export const getProduct = (id) => products.find((p) => p.id === id && !p.hidden);
/** Up to four featured products for the home page (falls back to the first four). */
export function featuredProducts() {
  const list = visibleProducts();
  const f = list.filter((p) => p.featured);
  return (f.length ? f : list).slice(0, 4);
}
/**
 * Price text to show for a product on the website, or '' when prices are
 * turned off (for every product, or just this one). 0 → "Price on request".
 */
export const shownPrice = (p) => (SITE.showPrices !== false && p?.showPrice !== false ? formatPrice(p?.price) : '');
