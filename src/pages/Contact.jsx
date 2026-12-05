import { useState } from 'react';
import { Check, Phone, Navigation, Star, MapPin, Hash, Clock } from 'lucide-react';
import Page from '../components/Page';
import PageHeader from '../components/PageHeader';
import SectionCard from '../components/SectionCard';
import Field from '../components/Field';
import { STORE, storeLocations } from '../data/store';
import InstagramIcon from '../components/InstagramIcon';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;


export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', topic: 'Appointment', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const locations = storeLocations();
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!form.name.trim()) er.name = 'Please tell us your name.';
    if (!EMAIL_RE.test(form.email.trim())) er.email = 'Please enter a valid email address.';
    if (form.message.trim().length < 10) er.message = 'A few more words, please (10 characters minimum).';
    setErrors(er);
    if (Object.keys(er).length === 0) setSent(true);
  };

  return (
    <Page title="Contact" description={`Contact ${STORE.name}: ${locations.map((l) => l.address).join(' and ')}. Call ${STORE.phone}.`}>
      <PageHeader
        eyebrow={`Contact · ${STORE.hindiName}`}
        title={<>Visit or <em>call us</em></>}
        intro={locations.length > 1 ? `Two stores in Bhilai — our main store at ${locations[0].address}, and our branch at ${locations[1].address}.` : `Find us at ${STORE.address}.`}
        crumbs={[['Contact']]}
        image="pendantModel"
        imageAlt="Woman in a black top wearing a fine gold pendant and rings"
        imagePosition="70% 40%"
      >
        <div className="flex flex-wrap gap-3">
          <a href={STORE.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-dark"><Navigation size={14} /> Get directions</a>
          <a href={`tel:${STORE.tel}`} className="btn btn-light"><Phone size={14} /> Call now</a>
          {STORE.igUrl && <a href={STORE.igUrl} target="_blank" rel="noopener noreferrer" className="btn btn-light"><InstagramIcon size={14} /> Instagram</a>}
        </div>
      </PageHeader>

      <SectionCard tone="sand" label="Get in touch">
        <div className="grid gap-4 p-3 pt-16 sm:p-4 sm:pt-16 lg:grid-cols-12 lg:gap-5 lg:p-5 lg:pt-20">
          <aside className="grid content-start gap-3 lg:col-span-5">
            {locations.map((l) => (
              <div key={l.address} className="rounded-2xl bg-cream/85 p-5 shadow-[0_10px_30px_-24px_rgba(51,37,29,.6)]">
                <div className="flex items-start justify-between gap-3">
                  <p className="label text-xs text-gold">{l.label}</p>
                  {l.rating && (
                    <a href={l.mapsUrl} target="_blank" rel="noreferrer" className="flex shrink-0 items-center gap-1.5 text-sm hover:text-gold">
                      <Star size={13} className="fill-gold text-gold" /> {l.rating} <span className="text-muted">({l.reviews})</span>
                    </a>
                  )}
                </div>
                <p className="mt-2 flex gap-3 leading-snug"><MapPin size={16} strokeWidth={1.4} className="mt-0.5 shrink-0 text-muted" /> {l.address}</p>
                {l.hours && <p className="mt-2 flex gap-3 text-sm text-muted"><Clock size={16} strokeWidth={1.4} className="mt-0.5 shrink-0" /> {l.hours}</p>}
                {l.plusCode && <p className="mt-2 flex gap-3 text-sm text-muted"><Hash size={16} strokeWidth={1.4} className="mt-0.5 shrink-0" /> {l.plusCode}</p>}
                {[[l.phone, l.tel], [l.phone2, l.tel2]].filter(([p, t]) => p && t).map(([p, t]) => (
                  <a key={t} href={`tel:${t}`} className="mt-2 flex gap-3 text-sm hover:text-gold"><Phone size={16} strokeWidth={1.4} className="mt-0.5 shrink-0 text-muted" /> {p}</a>
                ))}
                <a href={l.mapsUrl} target="_blank" rel="noreferrer" className="link-underline mt-3 inline-flex items-center gap-2 text-sm"><Navigation size={13} /> Directions</a>
              </div>
            ))}
            <div className="flex gap-4 rounded-2xl bg-cocoa p-5 text-cream">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream/10"><Phone size={16} strokeWidth={1.4} /></span>
              <div>
                <p className="label text-xs text-champagne">Phone</p>
                <a href={`tel:${STORE.tel}`} className="mt-1 block font-display text-2xl hover:text-gold">{STORE.phone}</a>
                {STORE.phone2 && STORE.tel2 && <a href={`tel:${STORE.tel2}`} className="mt-1 block font-display text-2xl hover:text-gold">{STORE.phone2}</a>}
                <p className="mt-1 text-xs text-champagne/70">Please call to confirm timings before you visit.</p>
              </div>
            </div>
          </aside>

          <div className="rounded-[24px] bg-cream/85 p-6 shadow-[0_14px_40px_-30px_rgba(51,37,29,.7)] sm:p-8 lg:col-span-7">
            {sent ? (
              <div role="status" className="py-10">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-cocoa text-cream"><Check /></span>
                <p className="mt-6 font-display text-4xl">Thank you, {form.name.split(' ')[0]}.</p>
                <p className="mt-3 text-muted">This form is a demo, so your message wasn’t sent. For a quick reply, please call {STORE.phone}.</p>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-5">
                <div>
                  <h2 className="display text-4xl lg:text-5xl">Send a <em>message</em></h2>
                  <p className="mt-2 text-sm text-muted">Demo form — for a quick reply, please call.</p>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field id="name" label="Full name" value={form.name} onChange={set('name')} autoComplete="name" error={errors.name} />
                  <Field id="email" label="Email" type="email" value={form.email} onChange={set('email')} autoComplete="email" error={errors.email} />
                </div>
                <Field id="topic" label="Topic" as="select" value={form.topic} onChange={set('topic')}>
                  {['Appointment', 'Wedding jewellery', 'Custom order', 'Repair'].map((t) => <option key={t}>{t}</option>)}
                </Field>
                <Field id="message" label="Message" as="textarea" rows={5} value={form.message} onChange={set('message')} error={errors.message} />
                <button type="submit" className="btn btn-dark">Send message</button>
              </form>
            )}
          </div>
        </div>
      </SectionCard>

      <SectionCard tone="cream" label={locations.length > 1 ? 'Our stores on the map' : 'Map'} aria-label="Maps">
        <div className={`grid gap-4 p-3 pt-16 sm:p-4 sm:pt-16 lg:gap-5 lg:p-5 lg:pt-20 ${locations.length > 1 ? 'md:grid-cols-2' : 'mx-auto max-w-3xl'}`}>
          {locations.map((l) => (
            <figure key={l.address} className="overflow-hidden rounded-[24px] bg-cream/85 shadow-[0_14px_40px_-30px_rgba(51,37,29,.7)]">
              <div className="aspect-[4/3] bg-sand lg:aspect-[16/10]">
                <iframe
                  title={`Map showing ${STORE.name}, ${l.label}, ${l.area}`}
                  src={l.mapsEmbed}
                  className="h-full w-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <figcaption className="flex flex-wrap items-center justify-between gap-3 p-5">
                <span>
                  <span className="label block text-xs text-gold">{l.label} · {String(l.area).split(',')[0]}</span>
                  <span className="mt-1 block text-sm leading-snug">{l.address}</span>
                </span>
                <a href={l.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-dark min-h-11 px-5 text-xs"><Navigation size={13} /> Directions</a>
              </figcaption>
            </figure>
          ))}
        </div>
      </SectionCard>
    </Page>
  );
}
