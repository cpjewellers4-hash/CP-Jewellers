import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Film, Loader2, Trash2, Upload, X } from 'lucide-react';
import { Field, Segmented, Toggle } from './ui';
import { ImageField } from './ImagePicker';
import { AdSlide, ScreenChrome, hasRateBoard } from '../ads/AdSlide';
import { EVERY_OPTIONS, INTRO_VIDEO, KINDS, LAYOUTS, PHONE_POS, PLAY_MODES, REPEAT_OPTIONS, THEMES, adEvery, adRepeat, imageRef, isStdKind, videoSrc } from '../ads/defaults';
import { api } from './api';
import { phoneList } from '../data/store';

const EASE = [0.22, 1, 0.36, 1];

function validate(ad) {
  const e = {};
  if (ad.kind === 'custom' && !ad.title.trim()) e.title = 'Please add a headline.';
  if (ad.title.length > 60) e.title = 'Keep the headline under 60 characters so it fits the screen.';
  if (ad.kind === 'product' && !ad.productId) e.productId = 'Choose a product.';
  const d = Number(ad.duration);
  if (!Number.isFinite(d) || d < 3 || d > 120) e.duration = 'Between 3 and 120 seconds.';
  if (ad.startDate && ad.endDate && ad.endDate < ad.startDate) e.endDate = 'End date is before the start date.';
  if (ad.kind === 'offer') {
    if (!ad.title.trim()) e.title = 'Please add a headline, e.g. “Dhanteras offer”.';
    if (!ad.offerEnds) e.offerEnds = 'When does the offer end?';
    else if (new Date(ad.offerEnds) <= new Date()) e.offerEnds = 'This time has already passed.';
  }
  if (ad.video && !videoSrc(ad.video)) e.video = 'Use an uploaded video, a link starting with https:// or /videos/cp-intro.webm';
  return e;
}

/** Optional short clip: upload (≤ 4 MB) or paste a link. */
function VideoField({ value, onChange, error }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const isLink = typeof value === 'string' && (value.startsWith('https://') || value.startsWith('/videos/'));
  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true); setMsg('');
    try { const r = await api.uploadVideo(file); onChange(`media:${r.id}`); }
    catch (err) { setMsg(err.message); }
    finally { setBusy(false); }
  };
  return (
    <div>
      <p className="label mb-1.5 px-1 text-xs text-muted">Video (optional)</p>
      <div className="rounded-2xl bg-white/70 p-3 ring-1 ring-line">
        {videoSrc(value) ? (
          <div className="flex items-center gap-3">
            <video src={videoSrc(value)} muted loop autoPlay playsInline className="h-20 w-32 shrink-0 rounded-xl bg-ink object-cover" />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-medium">{isLink ? 'Video link' : 'Uploaded video'}</p>
              <p className="truncate text-xs text-muted">{isLink ? value : 'Plays on the TV instead of the photo (muted, looping).'}</p>
            </div>
            <button type="button" onClick={() => onChange('')} aria-label="Remove video" className="grid h-10 w-10 place-items-center rounded-full text-red-600 hover:bg-red-50"><Trash2 size={16} /></button>
          </div>
        ) : (
          <div className="grid gap-3">
            <button type="button" onClick={() => input.current?.click()} disabled={busy} className="btn btn-light min-h-11 w-fit px-5 text-xs disabled:opacity-50">
              {busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />} {busy ? 'Uploading…' : 'Upload MP4 / WebM'}
            </button>
            <input ref={input} type="file" accept="video/mp4,video/webm" className="hidden" onChange={pick} />
            <Field id="ad-video-url" label="…or paste a video link" placeholder="https://…/clip.mp4" value={isLink ? value : ''} onChange={(e) => onChange(e.target.value.trim())} />
            <button type="button" onClick={() => onChange(INTRO_VIDEO)} className="btn btn-light min-h-10 w-fit px-4 text-xs"><Film size={14} /> Use the C.P. Jewellers intro video</button>
          </div>
        )}
        <p className="mt-2 flex items-start gap-1.5 text-xs text-muted"><Film size={13} className="mt-0.5 shrink-0" /> Best: 5–10 seconds, 720p, under 4 MB. The photo is still used as the cover.</p>
        {(msg || error) && <p role="alert" className="mt-2 text-xs text-red-600">{msg || error}</p>}
      </div>
    </div>
  );
}

/** Modal editor with a live 16:9 preview of exactly what the TV will show. */
export default function AdEditor({ open, initial, settings, data, ads, titleOf = (a) => a.title || 'Ad', onSave, onClose }) {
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
  const isStd = isStdKind(ad?.kind);
  // other ads this one can follow (not itself, and not ads that already follow another)
  const afterChoices = (ads || []).filter((x) => x.id && x.id !== ad?.id && !x.after).map((x) => ({ id: x.id, name: titleOf(x) }));
  const afterName = afterChoices.find((x) => x.id === ad?.after)?.name;
  const playSummary = !ad ? '' : [
    afterName ? `Plays right after “${afterName}”, each time it plays` : adRepeat(ad) > 1 ? `Plays ${adRepeat(ad)} times in each round, spread out` : 'Plays once per round',
    adEvery(ad) > 1 ? `only in every ${['', '', '2nd', '3rd', '4th'][adEvery(ad)]} round` : '',
  ].filter(Boolean).join(', ') + '.';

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
                {ad.kind === 'offer' && (
                  <Field id="ad-offer-ends" type="datetime-local" label="Offer ends *" value={ad.offerEnds || ''} onChange={set('offerEnds')} error={errors.offerEnds}
                    hint="A live countdown runs to this time. The slide hides itself when the offer is over." />
                )}
                {isStd && (
                  <>
                    <Field id="ad-sub" as="textarea" rows={2} label="Description" value={ad.subtitle} onChange={set('subtitle')} maxLength={140} hint="One short sentence reads best on a TV." />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field id="ad-price" label="Price / offer chip" value={ad.price} onChange={set('price')} maxLength={32} placeholder="e.g. Starting ₹24,500" />
                      <Field id="ad-cta" label="Call to action" value={ad.cta} onChange={set('cta')} maxLength={48} placeholder="e.g. Ask in store" />
                    </div>
                  </>
                )}

                {ad.kind !== 'product' && <ImageField label={isStd ? 'Photo' : 'Background photo'} value={ad.image} onChange={set('image')} aspect="aspect-[16/7]" />}
                {isStd && <VideoField value={ad.video || ''} onChange={set('video')} error={errors.video} />}
                {isStd && videoSrc(ad.video) && (
                  <div className="rounded-2xl bg-white/70 p-3 ring-1 ring-line">
                    <Toggle checked={ad.fullVideo !== false} onChange={set('fullVideo')} label="Play the video full screen"
                      hint="Rates, stand and text fade away while it plays, then everything comes back and the next ad starts. Off: the video plays inside the card." />
                    {ad.fullVideo !== false && (
                      <div className="mt-4 border-t border-line pt-4">
                        <Toggle checked={!!ad.phoneStrip} onChange={set('phoneStrip')} label="Show phone numbers on the video"
                          hint="A strip with your numbers sits over the video — change the numbers any time without editing the clip." />
                        {ad.phoneStrip && (
                          <div className="mt-3 grid gap-3">
                            <Field id="ad-phones" label="Numbers to show" value={ad.phoneText || ''} onChange={set('phoneText')} maxLength={90}
                              placeholder={phoneList(data?.store).join('  ·  ') || '088171 99991  ·  98xxx xxxxx'}
                              hint="Leave empty to use every number from Store info. Separate numbers with ·" />
                            <Segmented label="Strip position" value={ad.phonePos === 'top' ? 'top' : 'bottom'} options={PHONE_POS} onChange={set('phonePos')} />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
                {isStd && (
                  <div className="rounded-2xl bg-white/70 p-3 ring-1 ring-line">
                    <Toggle checked={ad.waQr !== false} onChange={set('waQr')} label="WhatsApp QR on this ad"
                      hint="Customers scan it and a WhatsApp chat opens with a message about this piece." />
                    {ad.waQr !== false && (
                      <Field id="ad-wa" className="mt-3" as="textarea" rows={2} label="WhatsApp message (optional)" value={ad.waText || ''} onChange={set('waText')} maxLength={240}
                        placeholder={`Namaste, mujhe "${ad.title || 'this piece'}" ke baare mein jaanna hai…`} hint="Leave empty for an automatic message with the ad’s name." />
                    )}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  {isStd && <Segmented label="Layout" value={ad.layout} options={LAYOUTS} onChange={set('layout')} />}
                  <Segmented label="Theme" value={ad.theme} options={THEMES} onChange={set('theme')} />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Field id="ad-dur" type="number" min={3} max={120} label="Show for (sec)" value={ad.duration} onChange={set('duration')} error={errors.duration} />
                  <Field id="ad-start" type="date" label="Start date" value={ad.startDate} onChange={set('startDate')} hint="Optional" />
                  <Field id="ad-end" type="date" label="End date" value={ad.endDate} onChange={set('endDate')} error={errors.endDate} hint="Optional" />
                </div>
                <div className="rounded-2xl bg-white/70 p-3 ring-1 ring-line">
                  <p className="font-medium">How it plays</p>
                  <p className="mb-3 text-xs text-muted">One round = every live ad once, top to bottom.</p>
                  <div className="grid gap-3">
                    <Segmented label="Plays" value={PLAY_MODES.some((m) => m.id === ad.playMode) ? ad.playMode : 'always'} options={PLAY_MODES} onChange={set('playMode')} />
                    {ad.playMode === 'start' && <p className="-mt-1 px-1 text-xs text-muted">Plays one time each time the TV screen is opened, then stays off until the screen is reloaded.</p>}
                    {ad.playMode === 'daily' && <p className="-mt-1 px-1 text-xs text-muted">Plays one time a day on this TV, then stays off until tomorrow.</p>}
                    {!afterName && <Segmented label="Times in each round" value={String(adRepeat(ad))} options={REPEAT_OPTIONS} onChange={(v) => setAd((a) => ({ ...a, repeat: Number(v) }))} />}
                    <Segmented label="Which rounds" value={String(adEvery(ad))} options={EVERY_OPTIONS} onChange={(v) => setAd((a) => ({ ...a, every: Number(v) }))} />
                    <div>
                      <label htmlFor="ad-after" className="label mb-1.5 block px-1 text-xs text-muted">Play right after</label>
                      <select id="ad-after" value={afterChoices.some((x) => x.id === ad.after) ? ad.after : ''} onChange={set('after')}
                        className="w-full rounded-2xl bg-white/85 px-4 py-3 outline-none ring-1 ring-line focus:ring-2 focus:ring-cocoa">
                        <option value="">Its own place in the list (normal order)</option>
                        {afterChoices.map((x) => <option key={x.id} value={x.id}>After “{x.name}”</option>)}
                      </select>
                    </div>
                    <p className="text-xs text-muted">{playSummary}</p>
                  </div>
                </div>
                <Toggle checked={ad.active} onChange={set('active')} label={ad.active ? 'Showing on screen' : 'Hidden from screen'} />
              </div>

              <div className="lg:sticky lg:top-0 lg:self-start">
                <p className="label mb-2 px-1 text-xs text-muted">Live preview (TV 16:9)</p>
                <div className="relative aspect-video w-full overflow-hidden rounded-2xl shadow-[0_20px_50px_-30px_rgba(51,37,29,.8)]">
                  <ScreenChrome settings={settings} rates={data?.rates} store={data?.store} duration={0} hideRates={hasRateBoard(settings, data?.rates)} reviewQr={!hasRateBoard(settings, data?.rates)}>
                    <AdSlide ad={ad} data={data} board={hasRateBoard(settings, data?.rates) && ad.kind !== 'rates'} />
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
