import { defaultAuto } from '../../server/liveRates.js';
import { STORE } from '../data/store';

export const KINDS = [
  { id: 'custom', label: 'Custom ad', hint: 'Your own headline, photo and text' },
  { id: 'product', label: 'Product spotlight', hint: 'Pick a product — photo, name and price fill in' },
  { id: 'rates', label: 'Gold rate board', hint: 'Shows today’s rates from the Gold rates page' },
  { id: 'visit', label: 'Visit us + QR', hint: 'QR code to Google Maps, address and phone' },
];
export const LAYOUTS = [
  { id: 'split', label: 'Arch' },
  { id: 'full', label: 'Cinema' },
  { id: 'centered', label: 'Medallion' },
];
export const THEMES = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];
export const TRANSITIONS = [
  { id: 'shine', label: 'Gold shine' },
  { id: 'iris', label: 'Iris' },
  { id: 'fade', label: 'Fade' },
  { id: 'slide', label: 'Slide' },
  { id: 'zoom', label: 'Zoom' },
];

export const defaultSettings = () => ({
  transition: 'shine',
  showClock: true,
  showTicker: true,
  showProgress: true,
  ratesInTicker: false,
  showRates: true, // elegant rate plaque at the top of the screen
  // {name} {address} {phone} {area} are filled from Store info at display time
  tickerText: '{name} · {address} · Call {phone}',
});

export const defaultRates = () => ({
  showOnSite: true,
  mode: 'auto', // 'manual' | 'auto' (live market rates)
  auto: defaultAuto(),
  note: 'Indicative rates, excl. GST. Please confirm in store.',
  updatedAt: 0,
  items: [
    { label: 'Gold 24K', unit: '10 g', price: 0 },
    { label: 'Gold 22K', unit: '10 g', price: 0 },
    { label: 'Gold 18K', unit: '10 g', price: 0 },
    { label: 'Silver', unit: '1 kg', price: 0 },
  ],
});

export const newAdId = () => `ad_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const blankAd = (kind = 'custom') => ({
  id: '',
  kind,
  title: kind === 'rates' ? 'Today’s rates' : kind === 'visit' ? 'Visit us today' : '',
  tagline: kind === 'rates' ? 'Gold & Silver' : kind === 'visit' ? 'Scan for directions' : '',
  subtitle: '',
  badge: '',
  price: '',
  cta: '',
  image: kind === 'visit' ? 'neckLayers' : 'roseRing',
  productId: '',
  layout: 'split',
  theme: 'dark',
  duration: kind === 'rates' ? 12 : 8,
  active: true,
  startDate: '',
  endDate: '',
});

/** Sample loop shown until the admin publishes their own. */
export const sampleScreen = () => ({
  settings: defaultSettings(),
  ads: [
    { ...blankAd(), id: 'sample-1', title: STORE.name, tagline: 'Timeless Elegance', subtitle: 'Tradition meets modern luxury', cta: `Visit us · ${STORE.area}`, image: 'roseRing', duration: 9 },
    { ...blankAd('product'), id: 'sample-2', productId: 'diamond-solitaire-ring', tagline: 'Bestseller', cta: 'Ask us in store', layout: 'centered' },
    { ...blankAd(), id: 'sample-3', badge: 'Bridal', title: 'Jewellery for every celebration', subtitle: 'Necklace sets, earrings and bangles for the big day.', image: 'heroModel', layout: 'full', theme: 'dark' },
    { ...blankAd('rates'), id: 'sample-4', active: false },
    { ...blankAd('visit'), id: 'sample-5' },
  ],
});

export const localDate = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** live | scheduled | expired | off — enabled and inside its optional date window. */
export function adStatus(ad, now = new Date()) {
  if (!ad.active) return 'off';
  const today = localDate(now);
  if (ad.startDate && today < ad.startDate) return 'scheduled';
  if (ad.endDate && today > ad.endDate) return 'expired';
  return 'live';
}

/** Normalise legacy image objects ({type,key|id|url}) to string refs. */
export const imageRef = (image) => {
  if (typeof image === 'string') return image;
  if (image?.type === 'site') return image.key;
  if (image?.type === 'url') return image.url;
  return 'roseRing';
};
