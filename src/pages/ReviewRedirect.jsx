import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { STORE, storeLocations } from '../data/store';

/**
 * /review/:n — short link used inside the "Scan to review" QR codes, so the
 * codes stay small and easy to scan. Sends the visitor to store n's Google
 * review page (1 = main store, 2 = first branch …), as set in Admin → Store info.
 */
export default function ReviewRedirect() {
  const { n } = useParams();
  const loc = storeLocations()[Math.max(0, (Number(n) || 1) - 1)] || storeLocations()[0];
  const target = loc?.reviewLink || STORE.reviewLink || STORE.mapsUrl;
  useEffect(() => { window.location.replace(target); }, [target]);
  return (
    <div className="grid min-h-screen place-items-center bg-cocoa p-6 text-center text-champagne">
      <div>
        <p className="font-display text-3xl tracking-[0.14em] text-cream">{STORE.wordmark}</p>
        <p className="mt-3 text-sm">Opening Google reviews…</p>
        <a href={target} className="mt-6 inline-block text-sm text-gold underline underline-offset-4">Tap here if nothing happens</a>
      </div>
    </div>
  );
}
