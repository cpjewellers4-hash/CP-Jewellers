import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import { Card, Field, IconBtn, PageTitle } from '../ui';
import { refreshStoreDerived } from '../../data/store';

const blankBranch = () => ({ label: 'Branch', addressLines: ['', '', ''], area: '', plusCode: '', hours: '', phone: '', phone2: '', rating: '', reviews: 0, reviewUrl: '' });

/** Address, area, plus code, timings and Google rating for one location. */
function LocationFields({ prefix, loc, onChange, mapsUrl, phoneHint }) {
  const set = (k) => (e) => onChange({ ...loc, [k]: e.target.value });
  const setLine = (i) => (e) => { const lines = [...(loc.addressLines || [])]; lines[i] = e.target.value; onChange({ ...loc, addressLines: lines }); };
  return (
    <>
      <div className="mb-4 grid gap-4 rounded-2xl bg-ivory/70 p-4 sm:grid-cols-2">
        <Field id={`${prefix}-phone`} type="tel" inputMode="tel" label="Phone number" value={loc.phone || ''} onChange={set('phone')} maxLength={20}
          hint={phoneHint || 'Shown with this store’s address — tap to call.'} />
        <Field id={`${prefix}-phone2`} type="tel" inputMode="tel" label="Second phone (optional)" value={loc.phone2 || ''} onChange={set('phone2')} maxLength={20}
          hint="Another number for this store, e.g. a mobile." />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field id={`${prefix}-label`} label="Label" value={loc.label || ''} onChange={set('label')} maxLength={30} hint="e.g. Main store, Branch" />
        <Field id={`${prefix}-area`} label="Area (short)" value={loc.area || ''} onChange={set('area')} maxLength={60} hint="e.g. Kohka, Bhilai" />
        <Field id={`${prefix}-hours`} label="Timings" value={loc.hours || ''} onChange={set('hours')} maxLength={60} hint="e.g. 10 AM – 9 PM (leave empty if unsure)" />
        {[0, 1, 2].map((i) => (
          <Field key={i} id={`${prefix}-addr${i}`} label={`Address line ${i + 1}`} value={loc.addressLines?.[i] || ''} onChange={setLine(i)} maxLength={80} />
        ))}
        <Field id={`${prefix}-plus`} label="Plus code" value={loc.plusCode || ''} onChange={set('plusCode')} maxLength={60} />
        <Field id={`${prefix}-rating`} label="Google rating" value={loc.rating || ''} onChange={set('rating')} maxLength={4} />
        <Field id={`${prefix}-reviews`} type="number" min={0} label="Google reviews" value={loc.reviews ?? 0} onChange={set('reviews')} />
        <Field id={`${prefix}-review`} label="Google review link" value={loc.reviewUrl || ''} onChange={set('reviewUrl')} maxLength={500} className="sm:col-span-2"
          hint="For the review QR code. Google Business Profile → “Ask for reviews” → copy link (starts with https://). Empty = Maps listing." />
      </div>
      {mapsUrl && (
        <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm underline underline-offset-4">
          <ExternalLink size={14} /> Check this address on Google Maps
        </a>
      )}
    </>
  );
}

export default function StoreTab({ content, setContent }) {
  const s = content.store;
  const setStore = (patch) => setContent((c) => ({ ...c, store: { ...c.store, ...patch } }));
  const set = (k) => (e) => setStore({ [k]: e.target.value });
  const branches = Array.isArray(s.branches) ? s.branches : [];
  const setBranches = (fn) => setContent((c) => ({ ...c, store: { ...c.store, branches: fn(Array.isArray(c.store.branches) ? c.store.branches : []) } }));
  const derived = refreshStoreDerived({ ...s });

  const mainLoc = { phone: s.phone, phone2: s.phone2, label: s.label, addressLines: s.addressLines, area: s.area, plusCode: s.plusCode, hours: s.hours, rating: s.rating, reviews: s.reviews, reviewUrl: s.reviewUrl };

  return (
    <>
      <PageTitle title={<>Store <em>info</em></>} description="Name, addresses and contact details used across the website, footer, contact page and TV screen." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Name">
          <div className="grid gap-4">
            <Field id="st-name" label="Store name" value={s.name} onChange={set('name')} maxLength={60} hint="Shown in the logo, headings and page titles." />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="st-hindi" label="Hindi name" value={s.hindiName} onChange={set('hindiName')} maxLength={60} />
              <Field id="st-short" label="Short name" value={s.short} onChange={set('short')} maxLength={12} />
            </div>
          </div>
        </Card>
        <Card title="Contact" description="Phone numbers are set in each store’s card below.">
          <div className="grid gap-4">
            <Field id="st-wa" label="WhatsApp number" value={s.whatsapp || ''} onChange={set('whatsapp')} maxLength={20} placeholder={s.phone}
              hint={`Bag enquiries are sent here${derived.waNumber ? ` (wa.me/${derived.waNumber})` : ''}. Leave empty to use the phone number.`} />
            <Field id="st-ig" label="Instagram" value={s.instagram || ''} onChange={set('instagram')} maxLength={120} placeholder="https://www.instagram.com/your_page/"
              hint={s.instagram && !derived.igUrl ? 'Paste the full profile link or @username.' : derived.igUrl ? `Shown on the website as ${derived.igHandle}. Leave empty to hide.` : 'Paste your Instagram profile link or @username. Leave empty to hide.'}
              error={s.instagram && !derived.igUrl ? 'This doesn’t look like an Instagram link.' : undefined} />
          </div>
        </Card>

        <Card title="Main store" description="Shown first everywhere. The TV QR code and “Get directions” buttons point here." className="lg:col-span-2">
          <LocationFields prefix="st" loc={mainLoc} mapsUrl={derived.mapsUrl} onChange={(loc) => setStore(loc)}
            phoneHint={derived.tel ? `Main number — used by every “Call” button (${derived.tel}).` : 'Main number — used by every “Call” button.'} />
        </Card>

        {branches.map((b, i) => (
          <Card key={i} title={b.label || `Branch ${i + 1}`} className="lg:col-span-2"
            actions={<IconBtn label="Remove this branch" danger onClick={() => setBranches((list) => list.filter((_, j) => j !== i))}><Trash2 size={15} /></IconBtn>}>
            <LocationFields prefix={`br${i}`} loc={b} mapsUrl={derived.branches[i]?.address ? derived.branches[i].mapsUrl : ''}
              onChange={(loc) => setBranches((list) => list.map((x, j) => (j === i ? loc : x)))} />
          </Card>
        ))}

        {branches.length < 4 && (
          <button type="button" onClick={() => setBranches((list) => [...list, blankBranch()])} className="btn btn-light min-h-12 w-fit px-5 text-xs lg:col-span-2">
            <Plus size={14} /> Add another store / branch
          </button>
        )}
      </div>
    </>
  );
}
