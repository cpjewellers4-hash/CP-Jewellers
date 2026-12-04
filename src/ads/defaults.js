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
    { label: 'Gold 20K', unit: '10 g', price: 0 },
    { label: 'Gold 18K', unit: '10 g', price: 0 },
    { label: 'Silver', unit: '1 kg', price: 0 },
  ],
});

/**
 * Older manual rate lists have no 20K row. Insert one right after 22K (or
 * before 18K), priced from 22K by purity (20/22) as a starting point to edit.
 */
export function withGold20(rates) {
  const items = Array.isArray(rates?.items) ? rates.items : [];
  const is = (re) => (it) => re.test(String(it?.label || ''));
  if (!items.length || items.some(is(/\b20\s*k/i))) return rates;
  const i22 = items.findIndex(is(/\b22\s*k/i));
  const i18 = items.findIndex(is(/\b18\s*k/i));
  if (i22 < 0 && i18 < 0) return rates;
  const p22 = Number(items[i22]?.price) || 0;
  const row = { label: 'Gold 20K', unit: items[i22]?.unit || items[i18]?.unit || '10 g', price: p22 ? Math.round((p22 * 20) / 22 / 10) * 10 : 0 };
  const at = i22 >= 0 ? i22 + 1 : i18;
  return { ...rates, items: [...items.slice(0, at), row, ...items.slice(at)] };
}

export const newAdId =() => `ad_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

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
  repeat: 1, // times per round
  every: 1, // every Nth round
  after: '', // play straight after this ad (id)
  playMode: 'always', // 'always' | 'start' (once each time the screen starts) | 'daily' (once a day)
  phoneStrip: false, // full-screen videos: show the store's phone numbers over the clip
  phoneText: '', // custom numbers line (empty → every number from Store info)
  phonePos: 'bottom', // where the phone strip sits: 'bottom' | 'top'
});

export const PLAY_MODES = [
  { id: 'always', label: 'Every round' },
  { id: 'start', label: 'Once, then off' },
  { id: 'daily', label: 'Once a day' },
];
export const PHONE_POS = [
  { id: 'bottom', label: 'Bottom' },
  { id: 'top', label: 'Top' },
];

/** Default loop until the admin publishes their own: brand intro video, then products. */
export const sampleScreen = () => ({
  settings: defaultSettings(),
  ads: [
    { ...blankAd(), id: 'intro', title: STORE.name, tagline: 'Timeless Elegance', cta: 'Kohka · Supela, Bhilai', image: 'roseRing', video: INTRO_VIDEO, waQr: false, duration: 12, phoneStrip: true },
    { ...blankAd('product'), id: 'p-haar', productId: 'long-gold-haar-01', tagline: 'Bestseller', cta: 'Ask us in store' },
    { ...blankAd('product'), id: 'p-jhumka', productId: 'gold-jhumka-01', cta: 'Ask us in store' },
    { ...blankAd('product'), id: 'p-bangles', productId: 'gold-bangles-01', cta: 'Ask us in store' },
    { ...blankAd('product'), id: 'p-earrings', productId: 'gold-earrings-01', cta: 'Ask us in store' },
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

/* ---------- playback rules (per ad) ----------
 * repeat: plays 1–5 times in each round, spread evenly between the others
 * every:  plays only in every Nth round (1 = every round, 2 = every 2nd …)
 * after:  id of another ad — plays straight after it, each time that ad plays
 */
export const REPEAT_OPTIONS = [1, 2, 3, 4, 5].map((n) => ({ id: String(n), label: n === 1 ? 'Once' : `${n}×` }));
export const EVERY_OPTIONS = [
  { id: '1', label: 'Every round' },
  { id: '2', label: 'Every 2nd' },
  { id: '3', label: 'Every 3rd' },
  { id: '4', label: 'Every 4th' },
];
const clampInt = (v, lo, hi, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
export const adRepeat = (ad) => clampInt(ad?.repeat, 1, 5, 1);
export const adEvery = (ad) => clampInt(ad?.every, 1, 4, 1);

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** Rounds in one full cycle (until every "every Nth round" rule lines up again). */
export const cycleRounds = (ads) => ads.reduce((l, a) => (l * adEvery(a)) / gcd(l, adEvery(a)), 1);

/**
 * Turn the live ads into the order the TV actually plays, following each ad's
 * repeat / every / after rules. One full cycle covers enough rounds for every
 * "every Nth round" rule to come round (at most 12). Each entry is the ad
 * itself (same object), so ids stay the same.
 */
export function buildPlaylist(ads) {
  if (!ads.length) return [];
  const ids = new Set(ads.map((a) => a.id));
  // "after" only counts when the other ad is live, isn't itself, and isn't also an "after" ad (no chains/loops)
  const isFollower = (a) => !!a.after && a.after !== a.id && ids.has(a.after) && !ads.find((x) => x.id === a.after)?.after;
  const leaders = ads.filter((a) => !isFollower(a));
  const followers = ads.filter(isFollower);

  const rounds = cycleRounds(ads);
  const out = [];
  for (let r = 0; r < rounds; r++) {
    const inRound = (a) => r % adEvery(a) === 0;
    const base = leaders.filter(inRound);
    const n = base.length;
    // spread repeats: copy j of the ad at index i sits at (i/n + j/k) of the round
    const marks = [];
    base.forEach((a, i) => {
      const k = adRepeat(a);
      for (let j = 0; j < k; j++) marks.push({ a, at: ((i / n + j / k) % 1) + i * 1e-6 });
    });
    marks.sort((x, y) => x.at - y.at);
    for (const { a } of marks) {
      out.push(a);
      for (const f of followers) if (f.after === a.id && inRound(f)) out.push(f);
    }
  }
  return out.length ? out : [...ads];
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
