import { defaultAuto } from '../../server/liveRates.js';
import { STORE } from '../data/store';

export const KINDS = [
  { id: 'custom', label: 'Custom ad', hint: 'Your own headline, photo and text' },
  { id: 'product', label: 'Product spotlight', hint: 'Pick a product — photo, name and price fill in' },
  { id: 'rates', label: 'Gold rate board', hint: 'Shows today’s rates from the Gold rates page' },
  { id: 'visit', label: 'Visit us + QR', hint: 'QR code to Google Maps, address and phone' },
  { id: 'offer', label: 'Offer + countdown', hint: 'Festive offer with a live countdown to its end' },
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
  tickerText: '{name} · {address} · Also at {branch} · Call {phone}',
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
  badge: kind === 'offer' ? 'Offer' : '',
  price: '',
  cta: '',
  image: kind === 'visit' ? 'neckLayers' : 'roseRing',
  video: '', // optional clip: media:<id> or https link (plays on the TV instead of the photo)
  fullVideo: true, // video plays full screen (everything else hides until it ends)
  waQr: true, // WhatsApp QR on custom / product / offer slides
  waText: '', // custom WhatsApp message (empty → “I’d like to know about …”)
  offerEnds: '', // offer slides: local date-time the countdown runs to
  productId: '',
  layout: 'split',
  theme: 'dark',
  duration: kind === 'rates' ? 12 : 8,
  active: true,
  startDate: '',
  endDate: '',
});

/** Default loop until the admin publishes their own: brand intro video, then products. */
export const sampleScreen = () => ({
  settings: defaultSettings(),
  ads: [
    { ...blankAd(), id: 'intro', title: STORE.name, tagline: 'Timeless Elegance', cta: 'Kohka · Supela, Bhilai', image: 'roseRing', video: INTRO_VIDEO, waQr: false, duration: 12 },
    { ...blankAd('product'), id: 'p-solitaire', productId: 'diamond-solitaire-ring', tagline: 'Bestseller', cta: 'Ask us in store' },
    { ...blankAd('product'), id: 'p-heart', productId: 'heart-diamond-necklace', cta: 'Ask us in store' },
    { ...blankAd('product'), id: 'p-bangles', productId: 'gold-bangle-set', cta: 'Ask us in store' },
    { ...blankAd('product'), id: 'p-studs', productId: 'diamond-studs', cta: 'Ask us in store' },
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
  if (ad.kind === 'offer' && ad.offerEnds && now >= new Date(ad.offerEnds)) return 'expired'; // offer over
  return 'live';
}

/** Normalise legacy image objects ({type,key|id|url}) to string refs. */
export const imageRef = (image) => {
  if (typeof image === 'string') return image;
  if (image?.type === 'site') return image.key;
  if (image?.type === 'url') return image.url;
  return 'roseRing';
};

/** Ad kinds that can carry a WhatsApp QR and a video. */
export const isStdKind = (kind) => kind === 'custom' || kind === 'product' || kind === 'offer';

/** Playable URL for an ad video ref (media:<id> or https link). */
export const videoSrc = (ref) => {
  if (typeof ref !== 'string' || !ref) return '';
  if (ref.startsWith('media:')) return `/api/media/${ref.slice(6)}`;
  if (ref.startsWith('/videos/')) return ref; // clips shipped with the site (e.g. the brand intro)
  return ref.startsWith('https://') ? ref : '';
};

/** Brand intro clip that ships with the site. */
export const INTRO_VIDEO = '/videos/cp-intro.webm';
/** Same intro laid out for a landscape TV — used when it plays full screen. */
export const INTRO_VIDEO_WIDE = '/videos/cp-intro-wide.webm';
