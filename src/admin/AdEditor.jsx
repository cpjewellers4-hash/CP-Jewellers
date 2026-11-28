import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Field, Segmented, Toggle } from './ui';
import { ImageField } from './ImagePicker';
import { AdSlide, ScreenChrome } from '../ads/AdSlide';
import { KINDS, LAYOUTS, THEMES, imageRef } from '../ads/defaults';

const EASE = [0.22, 1, 0.36, 1];

function validate(ad) {
  const e = {};
  if (ad.kind === 'custom' && !ad.title.trim()) e.title = 'Please add a headline.';
  if (ad.title.length > 60) e.title = 'Keep the headline under 60 characters so it fits the screen.';
  if (ad.kind === 'product' && !ad.productId) e.productId = 'Choose a product.';
  const d = Number(ad.duration);
  if (!Number.isFinite(d) || d < 3 || d > 120) e.duration = 'Between 3 and 120 seconds.';
  if (ad.startDate && ad.endDate && ad.endDate < ad.startDate) e.endDate = 'End date is before the start date.';
  return e;
}

/** Modal editor with a live 16:9 preview of exactly what the TV will show. */
export default function AdEditor({ open, initial, settings, data, onSave, onClose }) {
  const [ad, setAd] = useState(initial);
  const [errors, setErrors] = useState({});
  useEffect(() => { setAd(initial ? { ...initial, image: imageRef(initial.image) } : initial); setErrors({}); }, [initial]);

  const dirty = initial && ad && JSON.stringify(ad) !== JSON.stringify({ ...initial, image: imageRef(initial.image) });
  const close = () => { if (!dirty || window.confirm('Discard your changes to this ad?')) onClose(); };

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const set = (k) => (v) => setAd((a) => ({ ...a, [k]: v?.target ? v.target.value : v }));

  const submit = (e) => {
    e.preventDefault();
    const errs = validate(ad);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSave({ ...ad, title: ad.title.trim(), duration: Number(ad.duration) });
  };

  const products = data?.products || [];
  const isStd = ad?.kind === 'custom' || ad?.kind === 'product';

  return (
    <AnimatePresence>
      {open && ad && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.form onSubmit={submit} role="dialog" aria-modal="true" aria-label={initial?.id ? 'Edit ad' : 'New ad'}
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ duration: 0.5, ease: EASE }}
            className="flex max-h-[96svh] w-full max-w-6xl flex-col overflow-hidden rounded-t-[28px] bg-cream sm:rounded-[28px]">
            <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-7">
              <h2 className="font-display text-2xl">{initial?.id ? 'Edit ad' : 'New ad'}</h2>
              <button type="button" onClick={close} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand"><X size={18} /></button>
            </div>

            <div className="grid flex-1 gap-6 overflow-y-auto p-5 sm:p-7 lg:grid-cols-[1fr_1.1fr]" data-lenis-prevent>
              <div className="space-y-4">
                <div>
                  <p className="label mb-1.5 px-1 text-xs text-muted">Type of slide</p>
                  <div className="grid grid-cols-2 gap-2">
                    {KINDS.map((k) => (
                      <button key={k.id} type="button" onClick={() => setAd((a) => ({ ...a, kind: k.id }))} aria-pressed={ad.kind === k.id}
                        className={`rounded-2xl p-3 text-left text-sm transition-colors ${ad.kind === k.id ? 'bg-cocoa text-cream' : 'bg-white/70 ring-1 ring-line hover:bg-white'}`}>
                        <span className="block font-medium">{k.label}</span>
                        <span className={`mt-0.5 block text-xs ${ad.kind === k.id ? 'text-champagne' : 'text-muted'}`}>{k.hint}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {ad.kind === 'product' && (
                  <div>
                    <label htmlFor="ad-product" className="label mb-1.5 block px-1 text-xs text-muted">Product *</label>
                    <select id="ad-product" value={ad.productId} onChange={set('productId')} aria-invalid={!!errors.productId}
                      className={`w-full rounded-2xl bg-white/85 px-4 py-3 outline-none ring-1 focus:ring-2 ${errors.productId ? 'ring-red-400' : 'ring-line focus:ring-cocoa'}`}>
                      <option value="">Choose a product…</option>
                      {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    {errors.productId && <p role="alert" className="mt-1 px-1 text-xs text-red-600">{errors.productId}</p>}
                    <p className="mt-1 px-1 text-xs text-muted">Name, photo, price and collection come from the product. Fields below override them.</p>
                  </div>
                )}

                <Field id="ad-title" label={ad.kind === 'product' ? 'Headline (optional — product name is used)' : 'Headline *'} value={ad.title} onChange={set('title')} maxLength={80} error={errors.title}
                  placeholder={ad.kind === 'product' ? 'Leave empty to use the product name' : 'e.g. Festive Collection'} disabled={ad.kind === 'product'} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="ad-tagline" label="Script line (gold)" value={ad.tagline} onChange={set('tagline')} maxLength={40} placeholder="e.g. Timeless Elegance" />
                  {isStd && <Field id="ad-badge" label="Badge" value={ad.badge} onChange={set('badge')} maxLength={24} placeholder="e.g. New, Offer" />}
                </div>
                {isStd && (
                  <>
                    <Field id="ad-sub" as="textarea" rows={2} label="Description" value={ad.subtitle} onChange={set('subtitle')} maxLength={140} hint="One short sentence reads best on a TV." />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field id="ad-price" label="Price / offer chip" value={ad.price} onChange={set('price')} maxLength={32} placeholder="e.g. Starting ₹24,500" />
                      <Field id="ad-cta" label="Call to action" value={ad.cta} onChange={set('cta')} maxLength={48} placeholder="e.g. Ask in store" />
                    </div>
                  </>
                )}

                {ad.kind !== 'product' && <ImageField label={ad.kind === 'custom' ? 'Photo' : 'Background photo'} value={ad.image} onChange={set('image')} aspect="aspect-[16/7]" />}

                <div className="grid gap-4 sm:grid-cols-2">
                  {isStd && <Segmented label="Layout" value={ad.layout} options={LAYOUTS} onChange={set('layout')} />}
                  <Segmented label="Theme" value={ad.theme} options={THEMES} onChange={set('theme')} />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Field id="ad-dur" type="number" min={3} max={120} label="Show for (sec)" value={ad.duration} onChange={set('duration')} error={errors.duration} />
                  <Field id="ad-start" type="date" label="Start date" value={ad.startDate} onChange={set('startDate')} hint="Optional" />
                  <Field id="ad-end" type="date" label="End date" value={ad.endDate} onChange={set('endDate')} error={errors.endDate} hint="Optional" />
                </div>
                <Toggle checked={ad.active} onChange={set('active')} label={ad.active ? 'Showing on screen' : 'Hidden from screen'} />
              </div>

              <div className="lg:sticky lg:top-0 lg:self-start">
                <p className="label mb-2 px-1 text-xs text-muted">Live preview (TV 16:9)</p>
                <div className="relative aspect-video w-full overflow-hidden rounded-2xl shadow-[0_20px_50px_-30px_rgba(51,37,29,.8)]">
                  <ScreenChrome settings={settings} rates={data?.rates} store={data?.store} duration={0}>
                    <AdSlide ad={ad} data={data} />
                  </ScreenChrome>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-line px-5 py-4 sm:px-7">
              <button type="button" onClick={close} className="btn btn-outline min-h-11 px-6">Cancel</button>
              <button type="submit" className="btn btn-dark min-h-11 px-7">Done</button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
