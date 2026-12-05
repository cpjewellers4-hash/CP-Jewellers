import { Link } from 'react-router-dom';
import { Phone, MapPin, Star, ArrowUpRight } from 'lucide-react';
import Newsletter from './Newsletter';
import Qr from '../ads/Qr';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../animations/gsapConfig';
import { collections } from '../data/collections';
import { STORE, areasLabel, reviewShortLink, storeLocations } from '../data/store';
import InstagramIcon from './InstagramIcon';
import { SITE } from '../data/site';

const getCols = () => [
  { title: 'Explore', links: [['About Us', '/our-story'], ["Today’s Rate", '/rates'], ['Guides', '/editorial'], ['All Jewellery', '/jewellery'], ['Contact', '/contact']] },
  { title: 'Collections', links: collections.map((c) => [c.name, `/collections/${c.slug}`]) },
];

// Site credit (shown in the footer on every page)
const CREDIT = { name: 'GooglixLabs', url: 'https://googlixlabs.com/' };

export default function Footer() {
  const scope = useGsap((root) => {
    if (prefersReducedMotion()) return;
    gsap.from(root.querySelectorAll('[data-reveal]'), {
      y: 30, autoAlpha: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out',
      scrollTrigger: { trigger: root, start: 'top 85%', once: true },
    });
    gsap.fromTo(root.querySelector('[data-wordmark]'),
      { yPercent: 40, autoAlpha: 0 },
      { yPercent: 0, autoAlpha: 1, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: root.querySelector('[data-wordmark]'), start: 'top 95%', once: true } });
  });

  return (
    <footer ref={scope} className="bg-ivory px-2.5 pb-2.5 sm:px-3 sm:pb-3 lg:px-5 lg:pb-5">
      <div className="grain relative overflow-hidden rounded-b-[28px] bg-cocoa text-champagne">
        {/* soft gold glow */}
        <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[70%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(196,148,72,.16)_0%,rgba(196,148,72,0)_70%)]" />

        <div className="relative px-6 pt-16 sm:px-10 lg:px-16 lg:pt-20">
          {/* Columns */}
          <div className="grid gap-12 pb-14 lg:grid-cols-12 lg:pb-16">
            <div data-reveal className="lg:col-span-4">
              <Link to="/" className="font-display text-2xl font-medium tracking-[0.14em] text-cream sm:text-3xl">{STORE.wordmark}</Link>
              <p className="mt-2 text-lg text-champagne/80">{STORE.hindiName}</p>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-champagne/75">
                {SITE.texts.footerAbout}
              </p>
              {/* one Google review QR per store: main store first, then the branch */}
              <div className="mt-6 grid gap-3">
                {storeLocations().map((l, i) => (
                  <a key={l.address} href={l.reviewLink} target="_blank" rel="noreferrer" aria-label={`Review ${STORE.name} ${l.label} (${String(l.area || '').split(',')[0]}) on Google`}
                    className="group flex w-fit items-center gap-4 rounded-2xl bg-champagne/10 p-3 pr-6 transition-colors hover:bg-champagne/15">
                    <span className="block rounded-xl bg-[#F8F3ED] p-1.5"><Qr value={reviewShortLink(i + 1)} className="h-[84px] w-[84px]" /></span>
                    <span className="block">
                      <span className="label block text-[0.68rem] text-gold">Scan to review · {l.label}{l.area ? ` · ${String(l.area).split(',')[0]}` : ''}</span>
                      <span className="mt-1 block font-display text-lg leading-tight text-cream">Loved your jewellery?<br />Tell others on Google</span>
                      {l.rating && <span className="mt-1.5 flex items-center gap-1.5 text-xs text-champagne/75"><Star size={12} className="fill-gold text-gold" aria-hidden /> {l.rating} · {l.reviews} reviews</span>}
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <div data-reveal className="grid grid-cols-2 gap-10 lg:col-span-3 lg:col-start-6">
              {getCols().map((c) => (
                <div key={c.title}>
                  <p className="label mb-6 text-cream">{c.title}</p>
                  <ul className="space-y-3 text-sm">
                    {c.links.map(([label, to]) => (
                      <li key={label}><Link to={to} className="link-underline text-champagne/80 transition-colors hover:text-cream">{label}</Link></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div data-reveal className="lg:col-span-3 lg:col-start-10">
              <p className="label mb-6 text-cream">{storeLocations().length > 1 ? 'Visit our stores' : 'Visit the store'}</p>
              <ul className="space-y-5 text-sm text-champagne/80">
                {storeLocations().map((l, i) => (
                  <li key={l.address} className="flex gap-3">
                    <MapPin size={16} strokeWidth={1.3} className="mt-0.5 shrink-0" />
                    <div>
                      <p className="label mb-1 text-[0.68rem] text-gold">{l.label}</p>
                      <a href={l.mapsUrl} target="_blank" rel="noreferrer" className="transition-colors hover:text-cream">
                        <address className="not-italic">{l.addressLines.map((x) => <span key={x} className="block">{x}</span>)}</address>
                      </a>
                      {l.plusCode && <p className="mt-1 text-xs text-champagne/55">Plus code: {l.plusCode}</p>}
                      {[[l.phone, l.tel], [l.phone2, l.tel2]].filter(([p, t]) => p && t && (!l.primary || t !== STORE.tel)).map(([p, t]) => (
                        <a key={t} href={`tel:${t}`} className="mt-1 flex items-center gap-1.5 text-xs transition-colors hover:text-cream"><Phone size={12} strokeWidth={1.4} /> {p}</a>
                      ))}
                    </div>
                  </li>
                ))}
                <li><a href={`tel:${STORE.tel}`} className="flex gap-3 transition-colors hover:text-cream"><Phone size={16} strokeWidth={1.3} className="mt-0.5" /> {STORE.phone}</a></li>
                {STORE.igUrl && <li><a href={STORE.igUrl} target="_blank" rel="noopener noreferrer" className="flex gap-3 transition-colors hover:text-cream"><InstagramIcon size={16} strokeWidth={1.4} className="mt-0.5" /> {STORE.igHandle}</a></li>}
              </ul>
              <div className="mt-8">
                <p className="label mb-4 text-cream">Stay updated</p>
                <Newsletter tone="dark" />
              </div>
            </div>
          </div>

          {/* Wordmark */}
          <p data-wordmark aria-hidden className="text-goldfoil select-none overflow-hidden whitespace-nowrap pb-[0.16em] text-center font-display text-[13.5vw] font-semibold leading-[1.05] tracking-[-0.01em] lg:text-[13.6vw] xl:text-[14vw]">
            {STORE.name}
          </p>

          {/* Bottom bar */}
          {/* right padding keeps the floating back-to-top button clear of the credit */}
          <div className="flex flex-col gap-3 border-t border-champagne/15 py-6 pr-16 text-xs text-champagne/60 lg:flex-row lg:items-center lg:justify-between lg:pr-14">
            <p>© {new Date().getFullYear()} {STORE.name}, {areasLabel()}. All rights reserved.</p>
            <p className="lg:text-center">Product photos are representative · Send your picks on WhatsApp for today’s price.</p>
            <p className="flex flex-wrap items-center gap-x-1.5">
              <span>Designed &amp; Developed by</span>
              <a
                href={CREDIT.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex items-center gap-0.5 font-medium text-champagne transition-colors duration-300 hover:text-[#e3c07a]"
              >
                {CREDIT.name}
                <ArrowUpRight size={12} className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                <span aria-hidden className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-[#c49448] to-[#edd29a] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-x-100" />
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
