import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Check, Copy, ExternalLink, Shuffle } from 'lucide-react';
import { STORE, storeLocations } from '../data/store';
import { ASPECTS, ITEMS, LANGS, OVERALL, RATINGS, SERVICES, buildReview } from '../data/reviewPhrases';

/**
 * /review/:n — opened from the "Scan to review" QR codes (1 = main store,
 * 2 = first branch …). The customer taps what actually happened on their
 * visit and the page writes it up as an editable review (free, no AI, works
 * offline). They copy it, then choose their own rating and post it on that
 * store's Google review page (Admin → Store info → Google review link).
 */

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall through */ }
  try {
    const t = document.createElement('textarea');
    t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    const ok = document.execCommand('copy');
    t.remove();
    return ok;
  } catch { return false; }
}

const chip = (on) => `min-h-9 rounded-full border px-3 text-xs transition-colors ${on ? 'border-cocoa bg-cocoa text-cream' : 'border-line bg-ivory hover:border-gold active:bg-sand'}`;
const toggle = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

function Step({ n, title, hint, children }) {
  return (
    <section className="rounded-2xl border border-line bg-cream p-4 shadow-sm sm:p-5">
      <p className="text-sm font-medium"><span className="mr-2 inline-grid size-5 place-items-center rounded-full bg-gold text-[11px] text-white">{n}</span>{title}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

export default function ReviewRedirect() {
  const { n } = useParams();
  const loc = storeLocations()[Math.max(0, (Number(n) || 1) - 1)] || storeLocations()[0];
  const target = loc?.reviewLink || STORE.reviewLink || STORE.mapsUrl;

  const [items, setItems] = useState([]);
  const [services, setServices] = useState([]);
  const [aspects, setAspects] = useState({});
  const [overall, setOverall] = useState('');
  const [lang, setLang] = useState('hl');
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1000));
  const [text, setText] = useState('');
  const [edited, setEdited] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => { document.title = `Review ${STORE.name}`; }, []);

  const built = useMemo(() => buildReview({ items, services, aspects, overall, lang, seed }), [items, services, aspects, overall, lang, seed]);
  // the text follows the choices until the customer types in it themselves
  useEffect(() => { if (!edited) { setText(built); setCopied(false); } }, [built, edited]);

  const setAspect = (id, r) => setAspects((a) => ({ ...a, [id]: a[id] === r ? undefined : r }));
  const finalText = text.trim();

  const copy = async () => { if (finalText) setCopied(await copyText(finalText)); };
  // copy (when there is a review) and open Google — one tap
  const onContinue = async (e) => {
    if (!finalText) return;
    e.preventDefault();
    await copyText(finalText);
    setCopied(true);
    window.location.href = target;
  };

  return (
    <main className="min-h-screen bg-ivory text-cocoa">
      <header className="bg-cocoa px-5 pb-8 pt-9 text-center text-champagne">
        <p className="font-display text-3xl tracking-[0.14em] text-cream sm:text-4xl">{STORE.wordmark}</p>
        <p className="mt-2 text-xs uppercase tracking-[0.22em]">{loc?.label}{loc?.area ? ` · ${loc.area}` : ''}</p>
        <h1 className="mx-auto mt-5 max-w-md font-display text-2xl text-cream sm:text-3xl">How was your visit?</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed">
          Tap what happened on your visit and we will write it up for you. Check it, then post it on Google with the rating you choose.
        </p>
      </header>

      <div className="mx-auto w-full max-w-xl space-y-4 px-4 py-6 sm:px-6">
        <Step n={1} title="What did you buy or come for?" hint="Tap all that apply.">
          <div className="flex flex-wrap gap-2">
            {ITEMS.map((i) => <button key={i.id} type="button" aria-pressed={items.includes(i.id)} onClick={() => setItems((l) => toggle(l, i.id))} className={chip(items.includes(i.id))}>{i.label}</button>)}
            {SERVICES.map((s) => <button key={s.id} type="button" aria-pressed={services.includes(s.id)} onClick={() => setServices((l) => toggle(l, s.id))} className={chip(services.includes(s.id))}>{s.label}</button>)}
          </div>
        </Step>

        <Step n={2} title="How was it?" hint="Answer only what you want to — skip the rest.">
          <div className="space-y-2.5">
            {ASPECTS.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm">{a.label}</span>
                <div className="flex gap-1.5">
                  {RATINGS.map((r) => <button key={r.id} type="button" aria-pressed={aspects[a.id] === r.id} onClick={() => setAspect(a.id, r.id)} className={chip(aspects[a.id] === r.id)}>{r.label}</button>)}
                </div>
              </div>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
              <span className="text-sm font-medium">Overall</span>
              <div className="flex gap-1.5">
                {OVERALL.map((o) => <button key={o.id} type="button" aria-pressed={overall === o.id} onClick={() => setOverall((v) => (v === o.id ? '' : o.id))} className={chip(overall === o.id)}>{o.label}</button>)}
              </div>
            </div>
          </div>
        </Step>

        <Step n={3} title="Your review" hint="Edit anything or add your own words.">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-muted">Language:</span>
            {LANGS.map((l) => <button key={l.id} type="button" aria-pressed={lang === l.id} onClick={() => { setLang(l.id); setEdited(false); }} className={chip(lang === l.id)}>{l.label}</button>)}
          </div>
          <textarea id="review" value={text} onChange={(e) => { setText(e.target.value); setEdited(true); setCopied(false); }}
            rows={6} maxLength={4000} placeholder="Tap your answers above — or just write your own review here."
            className="w-full resize-y rounded-xl border border-line bg-white p-3 text-[16px] leading-relaxed outline-none focus:border-gold" />
          <div className="mt-2 flex flex-wrap gap-2 text-xs">
            {built && (
              <button type="button" onClick={() => { setSeed((s) => s + 1 + Math.floor(Math.random() * 5)); setEdited(false); }}
                className="flex min-h-10 items-center gap-1.5 rounded-full border border-line px-3 hover:border-gold">
                <Shuffle size={14} /> {edited ? 'Back to my answers' : 'Different wording'}
              </button>
            )}
            {finalText && (
              <button type="button" onClick={() => { setText(''); setEdited(true); setCopied(false); }} className="min-h-10 px-2 text-muted underline underline-offset-4">Clear</button>
            )}
          </div>
          <button type="button" onClick={copy} disabled={!finalText}
            className="btn btn-outline mt-3 flex min-h-12 w-full items-center justify-center gap-2 text-sm disabled:opacity-50">
            {copied ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy Review</>}
          </button>
        </Step>

        <section className="pt-1 text-center">
          <a href={target} onClick={onContinue} rel="noopener"
            className="btn btn-dark flex min-h-12 w-full items-center justify-center gap-2 text-sm">
            Continue to Google Review <ExternalLink size={16} />
          </a>
          <p className="mx-auto mt-3 max-w-sm text-xs leading-relaxed text-muted">
            {finalText
              ? 'Your review gets copied. On Google, choose your stars, long-press the box and tap Paste, then Post.'
              : 'On Google you choose your own rating and write your review. Honest feedback — good or bad — helps us improve.'}
          </p>
        </section>
      </div>
    </main>
  );
}
