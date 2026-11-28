import { useState } from 'react';
import { Check, Phone, Navigation, Star, MapPin, Hash, Clock } from 'lucide-react';
import Page from '../components/Page';
import PageHeader from '../components/PageHeader';
import SectionCard from '../components/SectionCard';
import Field from '../components/Field';
import { STORE } from '../data/store';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const getInfo = () => [
  [MapPin, 'Address', STORE.address],
  [Phone, 'Phone', STORE.phone],
  [Clock, 'Timings', 'Please call to confirm before you visit'],
  [Hash, 'Plus code', STORE.plusCode],
];

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', topic: 'Appointment', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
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
    <Page title="Contact" description={`Contact ${STORE.name}, ${STORE.address}. Call ${STORE.phone}.`}>
      <PageHeader
        eyebrow={`Contact · ${STORE.hindiName}`}
        title={<>Visit or <em>call us</em></>}
        intro={`Find us at ${STORE.address}.`}
        crumbs={[['Contact']]}
        image="pendantModel"
        imageAlt="Woman in a black top wearing a fine gold pendant and rings"
        imagePosition="70% 40%"
      >
        <div className="flex flex-wrap gap-3">
          <a href={STORE.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-dark"><Navigation size={14} /> Get directions</a>
          <a href={`tel:${STORE.tel}`} className="btn btn-light"><Phone size={14} /> Call now</a>
        </div>
      </PageHeader>

      <SectionCard tone="sand" label="Get in touch">
        <div className="grid gap-4 p-3 pt-16 sm:p-4 sm:pt-16 lg:grid-cols-12 lg:gap-5 lg:p-5 lg:pt-20">
          <aside className="grid content-start gap-3 lg:col-span-5">
            {getInfo().map(([Icon, k, v]) => (
              <div key={k} className="flex gap-4 rounded-2xl bg-cream/85 p-5 shadow-[0_10px_30px_-24px_rgba(51,37,29,.6)]">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cocoa text-cream"><Icon size={16} strokeWidth={1.4} /></span>
                <div>
                  <p className="label text-xs text-muted">{k}</p>
                  {k === 'Phone' ? (
                    <a href={`tel:${STORE.tel}`} className="mt-1 block font-display text-2xl hover:text-gold">{v}</a>
                  ) : (
                    <p className="mt-1 leading-snug">{v}</p>
                  )}
                </div>
              </div>
            ))}
            <a href={STORE.mapsUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-cocoa p-5 text-cream transition-colors hover:bg-ink">
              <Star size={18} className="fill-gold text-gold" />
              <span><span className="font-display text-2xl">{STORE.rating}</span> <span className="text-sm text-champagne">on Google · {STORE.reviews} reviews</span></span>
            </a>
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

      <SectionCard tone="cream" label="Map" aria-label="Map">
        <div className="p-3 pt-16 sm:p-4 sm:pt-16 lg:p-5 lg:pt-20">
          <div className="aspect-[4/3] overflow-hidden rounded-[24px] bg-sand sm:aspect-[21/9]">
            <iframe
              title={`Map showing ${STORE.name}, ${STORE.area}`}
              src={STORE.mapsEmbed}
              className="h-full w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </SectionCard>
    </Page>
  );
}
