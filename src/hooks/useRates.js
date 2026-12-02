import { useEffect, useState } from 'react';
import { SITE } from '../data/site';
import { fetchContent } from '../content';

const withPrice = (r) => ({ ...r, items: (r.items || []).filter((i) => Number(i.price) > 0) });

/**
 * Today's published rates (only rows with a price). Starts from what the site
 * booted with and re-checks every `everyMs` so live rates stay fresh.
 */
export function useRates(everyMs = 10 * 60 * 1000) {
  const [rates, setRates] = useState(() => withPrice(SITE.rates));
  useEffect(() => {
    const t = setInterval(async () => {
      try {
        const p = await fetchContent(8000);
        if (p?.rates?.items) setRates(withPrice(p.rates));
      } catch { /* keep showing the last rates */ }
    }, everyMs);
    return () => clearInterval(t);
  }, [everyMs]);
  return rates;
}
