import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { applyContent, fetchContent } from '../content';
import { STORE, whatsappUrl } from '../data/store';
import { products } from '../data/products';
import { collections } from '../data/collections';
import { adWhatsApp } from '../ads/AdSlide';

/**
 * /w/:id — target of the WhatsApp QR on TV ads. A short link keeps the QR
 * big and easy to scan; here we build the message for that ad and hand over
 * to WhatsApp.
 */
export default function WaRedirect() {
  const { id } = useParams();

  useEffect(() => {
    let done = false;
    const go = (url) => { if (!done) { done = true; window.location.replace(url); } };
    const fallback = () => whatsappUrl(`Namaste ${STORE.name},\n\nMujhe aapki jewellery ke baare mein jaanna hai.\n\nDhanyavaad!`);
    fetchContent(6000)
      .then((p) => {
        applyContent(p);
        const ad = (p?.screen?.ads || []).find((a) => a.id === id);
        go((ad && adWhatsApp({ ...ad, waQr: true }, { products, collections, store: STORE })) || fallback());
      })
      .catch(() => go(fallback()));
  }, [id]);

  return (
    <div className="grid min-h-screen place-items-center bg-cocoa px-6 text-center text-champagne">
      <Helmet><title>{`WhatsApp — ${STORE.name}`}</title><meta name="robots" content="noindex" /></Helmet>
      <div>
        <p className="font-display text-3xl text-cream">{STORE.name}</p>
        <p className="mt-3 text-sm">Opening WhatsApp…</p>
      </div>
    </div>
  );
}
