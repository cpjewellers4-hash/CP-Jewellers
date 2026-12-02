import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Images, Link2, Loader2, Trash2, Upload, X, ImagePlus } from 'lucide-react';
import { SITE_IMAGE_KEYS, thumb } from '../data/images';
import { api, watermarkMedia } from './api';

const TABS = [
  { id: 'site', label: 'Site photos', Icon: Images },
  { id: 'uploads', label: 'Uploads', Icon: Upload },
  { id: 'url', label: 'Link', Icon: Link2 },
];

/** Modal for choosing an image. Returns a string ref via onPick. */
export function ImagePickerModal({ open, value, onPick, onClose, watermark = false }) {
  const [tab, setTab] = useState(value?.startsWith?.('media:') ? 'uploads' : /^https?:/.test(value || '') ? 'url' : 'site');
  const [uploads, setUploads] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const [url, setUrl] = useState(/^https?:/.test(value || '') ? value : '');
  const fileRef = useRef(null);

  const load = () => api.media().then((d) => setUploads(d.items.filter((x) => String(x.type).startsWith('image/')))).catch((e) => setError(e.message));
  useEffect(() => { if (open && tab === 'uploads' && uploads === null) load(); }, [open, tab, uploads]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const onFiles = async (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    if (!files.length) return;
    setError('');
    setSaved('');
    setBusy(true);
    let last = null;
    let before = 0;
    let after = 0;
    try {
      for (const f of files) { last = await api.uploadImage(f, { watermark }); before += last.before || 0; after += last.after || 0; }
      const size = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
      if (before) setSaved(`Compressed ${files.length > 1 ? `${files.length} photos` : 'photo'}: ${size(before)} → ${size(after)} (${Math.max(0, Math.round((1 - after / before) * 100))}% smaller)`);
      await load();
      if (last && files.length === 1) onPick(`media:${last.id}`);
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  // product photos: an older upload without the mark gets a marked copy first
  const pick = async (ref) => {
    if (watermark && /^media:m/.test(ref)) {
      setError('');
      setBusy(true);
      try { ref = `media:${await watermarkMedia(ref.slice(6))}`; await load(); }
      catch (err) { setError(err.message); setBusy(false); return; }
      setBusy(false);
    }
    onPick(ref);
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this uploaded photo? Anything still using it will show a blank image.')) return;
    try { await api.deleteMedia(id); await load(); } catch (err) { setError(err.message); }
  };

  const useUrl = () => {
    try {
      const u = new URL(url.trim());
      if (!/^https?:$/.test(u.protocol)) throw new Error();
      onPick(u.href);
    } catch { setError('Enter a full image link starting with https://'); }
  };

  const tile = (ref, selected, onClick, extra = null) => (
    <div key={ref} className="relative">
      <button type="button" onClick={onClick} aria-pressed={selected}
        className={`relative block aspect-square w-full overflow-hidden rounded-xl bg-sand ring-offset-2 ring-offset-cream transition ${selected ? 'ring-2 ring-cocoa' : 'hover:opacity-85'}`}>
        <img src={thumb(ref, { marked: watermark })} alt="" loading="lazy" className="h-full w-full object-cover" />
        {selected && <span className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-cocoa text-cream"><Check size={13} /></span>}
      </button>
      {extra}
    </div>
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div role="dialog" aria-modal="true" aria-label="Choose image" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
            className="flex max-h-[90svh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[28px] bg-cream sm:rounded-[28px]">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-display text-2xl">Choose image</h2>
              <button type="button" onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand"><X size={18} /></button>
            </div>
            <div className="px-5 pt-4">
              <div className="flex gap-1 rounded-full bg-ivory p-1" role="tablist">
                {TABS.map(({ id, label, Icon }) => (
                  <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => { setTab(id); setError(''); }}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-colors ${tab === id ? 'bg-cocoa text-cream' : 'hover:bg-sand'}`}>
                    <Icon size={13} /> {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-5" data-lenis-prevent>
              {tab === 'site' && (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {SITE_IMAGE_KEYS.map((k) => tile(k, value === k, () => onPick(k)))}
                </div>
              )}
              {tab === 'uploads' && (
                <>
                  <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={onFiles} className="hidden" />
                  <button type="button" onClick={() => fileRef.current?.click()} disabled={busy}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-white/60 px-4 py-6 text-sm transition-colors hover:border-cocoa disabled:opacity-60">
                    {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                    {busy ? 'Compressing & uploading…' : 'Upload photos from this device'}
                  </button>
                  <p className="mt-2 text-xs text-muted">JPG, PNG or WebP. Every photo is compressed automatically (≈350 KB, up to 1920px) so the site and TV stay fast.{watermark && ' The C.P. Jewellers marking is burned into product photos automatically.'}</p>
                  {saved && <p role="status" className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{saved}</p>}
                  {uploads === null ? (
                    <p className="mt-4 text-sm text-muted">Loading…</p>
                  ) : uploads.length === 0 ? (
                    <p className="mt-4 text-sm text-muted">No uploads yet.</p>
                  ) : (
                    <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
                      {uploads.map((m) => tile(`media:${m.id}`, value === `media:${m.id}`, () => pick(`media:${m.id}`),
                        <button type="button" onClick={() => remove(m.id)} aria-label="Delete photo" className="absolute bottom-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full bg-cream/95 text-cocoa shadow hover:bg-red-100 hover:text-red-700"><Trash2 size={13} /></button>))}
                    </div>
                  )}
                </>
              )}
              {tab === 'url' && (
                <div className="flex gap-2">
                  <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…/photo.jpg"
                    className="min-w-0 flex-1 rounded-2xl bg-white/85 px-4 py-3 text-sm outline-none ring-1 ring-line focus:ring-2 focus:ring-cocoa" />
                  <button type="button" onClick={useUrl} className="btn btn-dark min-h-11 px-5">Use</button>
                </div>
              )}
              {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Thumbnail + "Change" button that opens the picker. */
export function ImageField({ label, value, onChange, aspect = 'aspect-[4/3]', onRemove, watermark = false }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      {label && <p className="label mb-1.5 px-1 text-xs text-muted">{label}</p>}
      <div className="group relative">
        <button type="button" onClick={() => setOpen(true)} className={`relative block w-full overflow-hidden rounded-2xl bg-sand ring-1 ring-line ${aspect}`}>
          {value ? <img src={thumb(value, { marked: watermark })} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-muted"><ImagePlus size={22} /></span>}
          <span className="absolute inset-x-2 bottom-2 rounded-full bg-cream/95 px-3 py-1.5 text-center text-xs font-medium opacity-0 transition-opacity group-hover:opacity-100">Change photo</span>
        </button>
        {onRemove && (
          <button type="button" onClick={onRemove} aria-label="Remove photo" className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-cream/95 shadow hover:bg-red-100 hover:text-red-700"><X size={14} /></button>
        )}
      </div>
      <ImagePickerModal open={open} value={value} watermark={watermark} onPick={(ref) => { onChange(ref); setOpen(false); }} onClose={() => setOpen(false)} />
    </div>
  );
}
