// The store's public details. Defaults come from its Google listings; the admin
// can override them (Admin → Store info). Derived fields are recomputed by
// refreshStoreDerived() whenever the editable fields change.
//
// The top-level fields are the MAIN store (Sirsa Road, Kohka). `branches` holds
// the other locations (Akash Ganga, Supela).
export const STORE = {
  name: 'C.P. Jewellers',
  short: 'C.P.',
  wordmark: 'C.P. JEWELLERS',
  hindiName: 'सी.पी. ज्वैलर्स',
  category: 'Jewellery store',
  label: 'Main store',
  addressLines: ['Sirsa Road, Kohka', 'Bhilai', 'Chhattisgarh 490023'],
  area: 'Kohka, Bhilai',
  plusCode: '68CV+Q6 Bhilai, Chhattisgarh',
  hours: 'Closes 9 PM',
  phone: '088171 99991', // contact number used by every “Call” button
  phone2: '', // optional second number for the main store
  whatsapp: '', // WhatsApp number for enquiries (empty → same as phone)
  instagram: 'https://www.instagram.com/cp_jewellers_9991/', // Instagram profile link (empty → hidden)
  rating: '4.0',
  reviews: 21,
  // Google “write a review” link (Business Profile → Ask for reviews). Empty → the Maps listing.
  reviewUrl: '',
  branches: [
    {
      label: 'Branch',
      addressLines: ['Shop no 133, Akash Ganga', 'Supela, Bhilai', 'Chhattisgarh 490023'],
      area: 'Supela, Bhilai',
      plusCode: '6942+75 Bhilai, Chhattisgarh',
      hours: '',
      phone: '088171 99991',
      phone2: '',
      rating: '5.0',
      reviews: 5,
      // Google “write a review” link for this listing (from its Maps place)
      reviewUrl: 'https://search.google.com/local/writereview?placeid=ChIJjxrdoRMjKToRoRAB5lNbiTI',
    },
  ],
  // derived (see refreshStoreDerived)
  address: '',
  tel: '',
  mapsUrl: '',
  mapsEmbed: '',
};

const telOf = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  // Indian numbers: 0XXXXXXXXXX or XXXXXXXXXX → +91XXXXXXXXXX
  return digits.length === 11 && digits.startsWith('0') ? `+91${digits.slice(1)}` : digits.length === 10 ? `+91${digits}` : digits ? `+${digits}` : '';
};

/** Clean Instagram profile link (accepts a full link, instagram.com/… or @handle); '' when invalid. */
const igUrlOf = (v) => {
  const raw = String(v || '').trim();
  if (!raw) return '';
  const m = raw.match(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([A-Za-z0-9._]{1,30})/i) || raw.match(/^@?([A-Za-z0-9._]{1,30})$/);
  return m ? `https://www.instagram.com/${m[1]}/` : '';
};

/**
 * Show every number the same way: a bare 10-digit mobile gets the leading 0
 * (7224081192 → 07224081192), like the main number. Others stay as typed.
 */
const showPhone = (p) => {
  const raw = String(p || '').trim();
  return /^[6-9]\d{9}$/.test(raw.replace(/[\s-]/g, '')) ? `0${raw.replace(/[\s-]/g, '')}` : raw;
};

/** Fill address / tel / maps links on one location. */
function deriveLocation(loc, name) {
  loc.phone = showPhone(loc.phone);
  loc.phone2 = showPhone(loc.phone2);
  loc.address = (loc.addressLines || []).filter(Boolean).join(', ');
  loc.tel = telOf(loc.phone);
  loc.tel2 = telOf(loc.phone2);
  // "Shop no 133," confuses Google's listing match — search by name + place instead
  const place = loc.address.replace(/^shop\s*no\.?\s*\d+\s*,?\s*/i, '');
  const query = `${name}, ${place}`;
  loc.mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  loc.mapsEmbed = `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`;
  loc.reviewLink = String(loc.reviewUrl || '').startsWith('https://') ? loc.reviewUrl : loc.mapsUrl;
  return loc;
}

/** Recompute address / tel / maps links from the editable fields. */
export function refreshStoreDerived(s = STORE) {
  s.wordmark = String(s.name || '').toUpperCase();
  s.waNumber = telOf(s.whatsapp || s.phone).replace('+', '');
  s.igUrl = igUrlOf(s.instagram);
  s.igHandle = s.igUrl ? `@${s.igUrl.replace(/\/+$/, '').split('/').pop()}` : '';
  deriveLocation(s, s.name);
  s.branches = (Array.isArray(s.branches) ? s.branches : []).map((b) => deriveLocation({ ...b }, s.name));
  return s;
}
refreshStoreDerived();

/** Main store first, then branches — each with label, address, tel, maps links, rating. */
export function storeLocations(s = STORE) {
  const main = { label: s.label || 'Main store', addressLines: s.addressLines, area: s.area, plusCode: s.plusCode, hours: s.hours, phone: s.phone, phone2: s.phone2, tel2: s.tel2, rating: s.rating, reviews: s.reviews, address: s.address, tel: s.tel, mapsUrl: s.mapsUrl, mapsEmbed: s.mapsEmbed, reviewLink: s.reviewLink, primary: true };
  return [main, ...(s.branches || []).filter((b) => b.address)];
}

/** Every distinct phone number across the stores (main first), as typed. */
export function phoneList(s = STORE) {
  const all = [s.phone, s.phone2, ...(s.branches || []).flatMap((b) => [b?.phone, b?.phone2])];
  const seen = new Set();
  return all.map((p) => String(p || '').trim()).filter((p) => {
    const key = p.replace(/\D/g, '').replace(/^0+/, '').replace(/^91(?=\d{10}$)/, '');
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Short link for store n's Google review page (1 = main, 2 = first branch …) — keeps QR codes small. See /review/:n. */
export const reviewShortLink = (n) => (typeof window !== 'undefined' ? `${window.location.origin}/review/${n}` : `/review/${n}`);

/** “Kohka & Supela, Bhilai”-style short label covering every location. */
export function areasLabel(s = STORE) {
  const parts = storeLocations(s).map((l) => String(l.area || '').split(',')[0].trim()).filter(Boolean);
  const city = String(s.area || '').split(',').slice(1).join(',').trim();
  const uniq = [...new Set(parts)];
  return uniq.length > 1 ? `${uniq.slice(0, -1).join(', ')} & ${uniq.at(-1)}${city ? `, ${city}` : ''}` : s.area;
}

/** wa.me link that opens WhatsApp with a ready message to the store. */
export function whatsappUrl(text, s = STORE) {
  return `https://wa.me/${s.waNumber || telOf(s.whatsapp || s.phone).replace('+', '')}?text=${encodeURIComponent(text)}`;
}

/** Fields the admin can edit. */
export const STORE_FIELDS = ['name', 'short', 'hindiName', 'label', 'addressLines', 'area', 'plusCode', 'hours', 'phone', 'phone2', 'whatsapp', 'instagram', 'rating', 'reviews', 'reviewUrl', 'branches'];
