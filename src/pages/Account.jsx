import { useState } from 'react';
import { Heart, Bell, Gem } from 'lucide-react';
import Page from '../components/Page';
import PageHeader from '../components/PageHeader';
import SectionCard from '../components/SectionCard';
import Field from '../components/Field';

const PERKS = [
  [Gem, 'Early access to new collections'],
  [Heart, 'Save your favourite designs'],
  [Bell, 'Hear about new arrivals and festive offers'],
];

export default function Account() {
  const [msg, setMsg] = useState('');
  return (
    <Page title="Account" description="Sign in to your C.P. Jewellers account.">
      <PageHeader eyebrow="Your Account" title={<>Welcome <em>back</em></>} crumbs={[['Account']]} />
      <SectionCard tone="sand" label="Sign in">
        <div className="grid gap-4 p-3 pt-16 sm:p-4 sm:pt-16 lg:grid-cols-2 lg:gap-5 lg:p-5 lg:pt-20">
          <form
            onSubmit={(e) => { e.preventDefault(); setMsg('Accounts are not enabled in this demo storefront. Your bag is saved on this device.'); }}
            className="space-y-5 rounded-[24px] bg-cream/85 p-6 shadow-[0_14px_40px_-30px_rgba(51,37,29,.7)] sm:p-8"
          >
            <h2 className="display text-4xl">Sign <em>in</em></h2>
            <Field id="acc-email" label="Email" type="email" required autoComplete="email" />
            <Field id="acc-pass" label="Password" type="password" required autoComplete="current-password" />
            <button type="submit" className="btn btn-dark">Sign in</button>
            {msg && <p role="status" className="text-sm text-muted">{msg}</p>}
          </form>
          <div className="rounded-[24px] bg-cocoa p-6 text-champagne sm:p-8">
            <p className="label inline-flex rounded-full bg-champagne/15 px-3 py-1.5 text-xs">Coming soon</p>
            <p className="display mt-5 text-4xl text-cream">Member <em>benefits</em></p>
            <ul className="mt-6 grid gap-3">
              {PERKS.map(([Icon, t]) => (
                <li key={t} className="flex items-center gap-4 rounded-2xl bg-champagne/10 p-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-champagne text-cocoa"><Icon size={16} strokeWidth={1.4} /></span>
                  <span className="text-sm">{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </SectionCard>
    </Page>
  );
}
