import { Link } from 'react-router-dom';
import { MapPin, MessageCircle, Phone } from 'lucide-react';
import Page from '../components/Page';
import PageHeader from '../components/PageHeader';
import SectionCard from '../components/SectionCard';
import { formatPrice } from '../data/products';
import { STORE, whatsappUrl } from '../data/store';
import { useRates } from '../hooks/useRates';

const HINDI = { 'gold 24k': 'सोना 24 कैरेट', 'gold 22k': 'सोना 22 कैरेट', 'gold 20k': 'सोना 20 कैरेट', 'gold 18k': 'सोना 18 कैरेट', silver: 'चाँदी' };
const hindiOf = (label) => HINDI[String(label).trim().toLowerCase()] || '';

/** "10 g" → per-gram helper line, "1 kg" → per 10 g line. */
function subRate(r) {
  const m = String(r.unit || '').trim().toLowerCase().match(/^(\d+(?:\.\d+)?)\s*(g|gm|gram|grams|kg)$/);
  if (!m) return '';
  const grams = Number(m[1]) * (m[2] === 'kg' ? 1000 : 1);
  if (!(grams > 0)) return '';
  const per = grams >= 1000 ? 10 : 1;
  if (per >= grams) return '';
  return `${formatPrice(Math.round((r.price / grams) * per))} / ${per === 1 ? '1 g' : '10 g'}`;
}

/** /rates — today's gold & silver rates for customers (opened from the rate band). */
export default function Rates() {
  const rates = useRates(2 * 60 * 1000);
  const updated = rates.updatedAt
    ? new Date(rates.updatedAt).toLocaleString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })
    : '';
  const wa = whatsappUrl(`Namaste ${STORE.name},\n\nAaj ka gold / silver rate confirm kar dijiye.\n\nDhanyavaad!`);

  return (
    <Page title="Today’s gold & silver rate" description={`Today’s gold (24K, 22K, 20K, 18K) and silver rates at ${STORE.name}, Bhilai.`}>
      <PageHeader
        eyebrow={rates.live ? 'Live rate' : 'Today’s rate'}
        title={<>Gold &amp; <em>silver</em> rates</>}
        intro="आज का भाव — today’s rates at our Kohka & Supela stores."
        crumbs={[['Today’s rate']]}
      />

      <SectionCard tone="sand" label="Rates">
        <div className="px-3 pb-10 pt-6 sm:px-6 lg:px-16 lg:pb-16">
          {rates.items.length ? (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {rates.items.map((r) => (
                <li key={r.label} className="relative overflow-hidden rounded-[24px] bg-cocoa p-6 text-cream shadow-[0_20px_50px_-30px_rgba(51,37,29,.9)] sm:p-7">
                  <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(217,181,111,.22),rgba(217,181,111,0)_70%)]" />
                  <p className="label text-xs text-gold">{r.label}</p>
                  {hindiOf(r.label) && <p className="mt-1 text-sm text-champagne/70">{hindiOf(r.label)}</p>}
                  <p className="mt-5 font-display text-5xl tabular-nums text-cream lg:text-[3.4rem]">{formatPrice(r.price)}</p>
                  <p className="mt-2 text-sm text-champagne/75">
                    {r.unit && <>per {r.unit}</>}
                    {subRate(r) && <span className="text-champagne/55"> · {subRate(r)}</span>}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-[24px] bg-cream/80 p-8 text-center text-muted">Today’s rates are being updated. Please call or WhatsApp us for the latest rate.</p>
          )}

          <div className="mt-6 flex flex-col gap-1 px-1 text-sm text-muted">
            {updated && <p className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full bg-gold ${rates.live ? 'animate-pulse' : ''}`} /> Updated {updated}</p>}
            <p>{rates.note || 'Rates are indicative. Please confirm in store.'} Making charges and GST are extra.</p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href={wa} target="_blank" rel="noreferrer" className="btn btn-dark"><MessageCircle size={15} /> Confirm on WhatsApp</a>
            <a href={`tel:${STORE.tel}`} className="btn btn-light"><Phone size={15} /> Call {STORE.phone}</a>
            <a href={STORE.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-light"><MapPin size={15} /> Visit the store</a>
            <Link to="/jewellery" className="btn btn-light">Browse jewellery</Link>
          </div>
        </div>
      </SectionCard>
    </Page>
  );
}
