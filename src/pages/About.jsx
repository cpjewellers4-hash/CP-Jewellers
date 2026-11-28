import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Phone, Navigation, Star, MapPin, Hash } from 'lucide-react';
import Page from '../components/Page';
import PageHeader from '../components/PageHeader';
import ImageReveal from '../components/ImageReveal';
import SectionCard, { RoundArrow } from '../components/SectionCard';
import DesignedWithIntention from '../sections/DesignedWithIntention';
import { useGsap } from '../hooks/useGsap';
import { revealLines, fadeUp } from '../animations/scrollAnimations';
import { STORE, areasLabel, storeLocations } from '../data/store';

const STEPS = [
  ['Visit', 'Come to our main store on Sirsa Road, Kohka, or our branch at Akash Ganga, Supela, and see the designs in person.', 'ringTray', '/contact'],
  ['Choose', 'Try pieces on and get help picking what suits the occasion and your budget.', 'portrait', '/jewellery'],
  ['Celebrate', 'Take home jewellery for weddings, festivals, gifts and everyday wear.', 'roseRing', '/collections/rings'],
];

const getFacts = () => [
  ...storeLocations().map((l) => [MapPin, l.label, `${l.address}${l.plusCode ? ` · ${l.plusCode}` : ''}`]),
  [Phone, 'Phone', STORE.phone],
  ...storeLocations().filter((l) => l.rating).map((l) => [Star, `Google rating · ${String(l.area).split(',')[0]}`, `${l.rating} ★ (${l.reviews} reviews)`]),
];

export default function About() {
  const scope = useGsap((root) => {
    root.querySelectorAll('[data-lines]').forEach((el) => revealLines(el));
    fadeUp(root.querySelectorAll('[data-row]'), { stagger: 0.1 });
  });

  return (
    <Page title="About Us" description={`About ${STORE.name} — jewellery stores in ${areasLabel()}: ${storeLocations().map((l) => l.address).join(' and ')}.`}>
      <PageHeader
        eyebrow={`About Us · ${STORE.hindiName}`}
        title={<>C.P. <em>Jewellers</em></>}
        intro={`Jewellery in ${areasLabel()}, Chhattisgarh — ${storeLocations().map((l) => `${l.label.toLowerCase()} at ${l.addressLines[0]}`).join(', ')}.`}
        crumbs={[['About Us']]}
        image="portrait"
        imageAlt="Woman wearing delicate gold jewellery against a soft pink backdrop"
        imagePosition="65% 30%"
      >
        <div className="flex flex-wrap gap-3">
          <a href={STORE.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-dark"><Navigation size={14} /> Get directions</a>
          <a href={`tel:${STORE.tel}`} className="btn btn-light"><Phone size={14} /> {STORE.phone}</a>
        </div>
      </PageHeader>

      <div ref={scope}>
        <DesignedWithIntention />

        <SectionCard tone="sand" label="How we help" index="03" labelledBy="how-title">
          <div className="px-3 pb-3 pt-20 sm:px-4 sm:pb-4 lg:px-5 lg:pb-5 lg:pt-28">
            <h2 id="how-title" data-lines className="display px-2 text-5xl sm:px-6 lg:px-11 lg:text-[5rem]">How we <em>help</em></h2>
            <div className="mt-12 grid gap-3 md:grid-cols-3 md:gap-4">
              {STEPS.map(([t, d, im, to], i) => (
                <Link key={t} to={to} className="group relative block">
                  <ImageReveal name={im} alt={`${t} — ${STORE.name}`} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[3/4] rounded-[24px]" delay={i * 0.1} />
                  <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-cream/92 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-display text-2xl">{t}</p>
                      <RoundArrow><ArrowUpRight size={15} strokeWidth={1.4} /></RoundArrow>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </SectionCard>

        <SectionCard tone="dark" label="Find us" index="04" labelledBy="find-title">
          <div className="grid gap-10 px-6 pb-8 pt-24 sm:px-10 lg:grid-cols-12 lg:px-16 lg:pb-14 lg:pt-28">
            <h2 id="find-title" data-lines className="display text-5xl text-cream lg:col-span-4 lg:text-7xl">Find <em>us</em></h2>
            <dl className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
              {getFacts().map(([Icon, k, v]) => (
                <div key={k} data-row className="flex gap-4 rounded-2xl bg-champagne/10 p-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-champagne text-cocoa"><Icon size={16} strokeWidth={1.4} /></span>
                  <div>
                    <dt className="label text-xs text-champagne/70">{k}</dt>
                    <dd className="mt-1 text-cream">{v}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </SectionCard>

        <SectionCard tone="cream">
          <div className="px-6 py-20 text-center lg:py-24">
            <p data-lines className="display mx-auto max-w-4xl text-4xl lg:text-6xl">Come and see the collection <em>in person</em>.</p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <a href={STORE.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-dark"><Navigation size={14} /> Get directions</a>
              <Link to="/jewellery" className="btn btn-outline">Explore jewellery <ArrowRight size={14} strokeWidth={1.4} /></Link>
            </div>
          </div>
        </SectionCard>
      </div>
    </Page>
  );
}
