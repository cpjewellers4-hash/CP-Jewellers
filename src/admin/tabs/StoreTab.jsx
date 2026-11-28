import { ExternalLink } from 'lucide-react';
import { Card, Field, PageTitle } from '../ui';
import { refreshStoreDerived } from '../../data/store';

export default function StoreTab({ content, setContent }) {
  const s = content.store;
  const set = (k) => (e) => setContent((c) => ({ ...c, store: { ...c.store, [k]: e.target.value } }));
  const setLine = (i) => (e) => setContent((c) => {
    const lines = [...(c.store.addressLines || [])];
    lines[i] = e.target.value;
    return { ...c, store: { ...c.store, addressLines: lines } };
  });
  const derived = refreshStoreDerived({ ...s });

  return (
    <>
      <PageTitle title={<>Store <em>info</em></>} description="Name, address and contact details used across the website, footer, contact page and TV screen." />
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
        <Card title="Contact">
          <div className="grid gap-4">
            <Field id="st-phone" label="Phone" value={s.phone} onChange={set('phone')} maxLength={20} hint={derived.tel ? `Tap-to-call: ${derived.tel}` : 'Enter a phone number'} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="st-rating" label="Google rating" value={s.rating} onChange={set('rating')} maxLength={4} />
              <Field id="st-reviews" type="number" min={0} label="Google reviews" value={s.reviews} onChange={set('reviews')} />
            </div>
          </div>
        </Card>
        <Card title="Address" className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Field key={i} id={`st-addr${i}`} label={`Address line ${i + 1}`} value={s.addressLines?.[i] || ''} onChange={setLine(i)} maxLength={80} />
            ))}
            <Field id="st-area" label="Area (short)" value={s.area} onChange={set('area')} maxLength={60} hint="e.g. Supela, Bhilai" />
            <Field id="st-plus" label="Plus code" value={s.plusCode} onChange={set('plusCode')} maxLength={60} />
          </div>
          <a href={derived.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm underline underline-offset-4">
            <ExternalLink size={14} /> Check this address on Google Maps
          </a>
        </Card>
      </div>
    </>
  );
}
