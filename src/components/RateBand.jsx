import { useEffect, useLayoutEffect, useState } from 'react';
import { SITE } from '../data/site';
import { formatPrice } from '../data/products';
import { fetchContent } from '../content';

const REFRESH_MS = 10 * 60 * 1000;
const snapshot = () => ({ ...SITE.rates, items: SITE.rates.items.filter((r) => r.price > 0) });

/**
 * Slim moving strip with today's gold & silver rates, pinned above the navbar.
 * Turned on in Admin → Gold rates. Re-checks every 10 minutes (live mode).
 */
export default function RateBand() {
  const [rates, setRates] = useState(snapshot);
  const show = rates.showOnSite && rates.items.length > 0;

  // tell the navbar / page how tall the band is
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (show) root.style.setProperty('--band-h', window.matchMedia('(min-width: 1024px)').matches ? '36px' : '32px');
    else root.style.removeProperty('--band-h');
    return () => root.style.removeProperty('--band-h');
  }, [show]);

  useEffect(() => {
    const t = setInterval(async () => {
      try {
        const p = await fetchContent(8000);
        if (p?.rates?.items) setRates({ ...p.rates, items: p.rates.items.filter((r) => Number(r.price) > 0) });
      } catch { /* keep showing the last rates */ }
    }, REFRESH_MS);
    return () => clearInterval(t);
  }, []);

  if (!show) return null;
  const time = rates.updatedAt ? new Date(rates.updatedAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : '';
  const group = (
    <>
      {rates.items.map((r) => (
        <span key={r.label} className="flex items-center gap-2 pr-10">
          <span className="text-champagne/70">{r.label}</span>
          <span className="font-semibold text-cream">{formatPrice(r.price)}</span>
          {r.unit && <span className="text-champagne/50 normal-case">/ {r.unit}</span>}
          <span className="pl-8 text-gold/70" aria-hidden="true">◆</span>
        </span>
      ))}
      {time && <span className="pr-10 text-champagne/50">Updated {time}</span>}
    </>
  );

  return (
    <div
      role="region"
      aria-label="Today's gold and silver rates"
      className="rate-band fixed inset-x-0 top-0 z-[55] flex h-[var(--band-h,32px)] items-center overflow-hidden bg-cocoa font-label text-[0.68rem] uppercase tracking-[0.2em] text-cream lg:text-[0.72rem]"
    >
      <span className="relative z-10 flex h-full shrink-0 items-center gap-2 bg-cocoa pl-4 pr-4 text-gold shadow-[12px_0_14px_-6px_#33251D] sm:pl-6 lg:pl-12 xl:pl-16">
        <span className="relative flex h-1.5 w-1.5">
          {rates.live && <span className="absolute inset-0 animate-ping rounded-full bg-gold/70" />}
          <span className="relative h-1.5 w-1.5 rounded-full bg-gold" />
        </span>
        {rates.live ? 'Live rate' : 'Today’s rate'}
      </span>
      <div className="min-w-0 flex-1 overflow-hidden">
        <div className="rate-band-track flex w-max whitespace-nowrap">
          {[0, 1].map((half) => (
            <div key={half} className="flex" aria-hidden={half === 1 || undefined}>
              {group}{group}{group}{group}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
