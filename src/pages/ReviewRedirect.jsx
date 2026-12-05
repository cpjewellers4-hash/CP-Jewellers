import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Check, Copy, ExternalLink, PenLine, RefreshCw, Sparkles } from 'lucide-react';
import { STORE, storeLocations } from '../data/store';

/**
 * /review/:n — opened from the "Scan to review" QR codes (1 = main store,
 * 2 = first branch …). Helps the customer put their OWN experience into words
 * before they go to that store's Google review page (Admin → Store info →
 * Google review link). Nothing is posted from here: the customer copies the
 * text, then picks their rating and posts it on Google themselves.
 */

// Sentence starters, not ready-made claims: the [ ] parts must be filled in.
const TEMPLATES = [
  { label: 'What I bought', text: 'I bought [item] from C.P. Jewellers.' },
  { label: 'Occasion', text: 'We came to shop for [wedding / festival / gift].' },
  { label: 'Staff & service', text: 'The staff [how they helped you].' },
  { label: 'Designs', text: 'The designs and range were [your view].' },
  { label: 'Purity & billing', text: 'About hallmark, purity and billing: [your experience].' },
  { label: 'Exchange / repair', text: 'I came for [old gold exchange / repair / resizing] and [how it went].' },
];
const LANGS = [
  { id: 'same', label: 'Same as mine' },
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिंदी' },
];
const hasBlanks = (s) => /\[[^\]]*\]/.test(s);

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

export default function ReviewRedirect() {
  const { n } = useParams();
  const loc = storeLocations()[Math.max(0, (Number(n) || 1) - 1)] || storeLocations()[0];
  const target = loc?.reviewLink || STORE.reviewLink || STORE.mapsUrl;
  const place = [STORE.name, loc?.area].filter(Boolean).join(', ');

  const [notes, setNotes] = useState('');
  const [review, setReview] = useState('');
  const [lang, setLang] = useState('same');
  const [aiOn, setAiOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const notesRef = useRef(null);
  const reviewRef = useRef(null);

  useEffect(() => {
    document.title = `Review ${STORE.name}`;
    fetch('/api/review-assist').then((r) => r.json()).then((d) => setAiOn(!!d.enabled)).catch(() => setAiOn(false));
  }, []);

  const addTemplate = (t) => {
    const next = notes.trim() ? `${notes.trim()} ${t.text}` : t.text;
    setNotes(next);
    setMsg('');
    // put the cursor on the first blank so the customer can type straight away
    requestAnimationFrame(() => {
      const el = notesRef.current;
      if (!el) return;
      el.focus();
      const start = next.indexOf('[', next.length - t.text.length);
      const end = next.indexOf(']', start) + 1;
      if (start >= 0 && end > start) el.setSelectionRange(start, end);
    });
  };

  const generate = async (again = false) => {
    setMsg('');
    if (hasBlanks(notes)) { setMsg('Please replace the [ ] parts with your own words first.'); notesRef.current?.focus(); return; }
    if (notes.trim().length < 12) { setMsg('Please write a little about your visit first.'); notesRef.current?.focus(); return; }
    setBusy(true);
    try {
      const r = await fetch('/api/review-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes, lang, store: place, previous: again ? review : '' }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) setMsg(d.error || 'Could not create a suggestion. You can write the review yourself.');
      else if (d.hint) setMsg(d.hint);
      else { setReview(d.review); setCopied(false); requestAnimationFrame(() => reviewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })); }
    } catch {
      setMsg('No connection. You can still write the review yourself and copy it.');
    } finally { setBusy(false); }
  };

  const useMine = () => { setReview(notes.trim()); setCopied(false); setMsg(''); requestAnimationFrame(() => reviewRef.current?.focus()); };

  const finalText = review.trim();
  const blanksLeft = hasBlanks(finalText);

  const copy = async () => {
    if (!finalText) return;
    if (blanksLeft) { setMsg('Please replace the [ ] parts before copying.'); return; }
    setCopied(await copyText(finalText));
  };
  // copy (when there is a review) and open Google — one tap
  const onContinue = async (e) => {
    if (finalText && !blanksLeft) { e.preventDefault(); await copyText(finalText); setCopied(true); window.location.href = target; }
  };

  return (
    <main className="min-h-screen bg-ivory text-cocoa">
      <header className="bg-cocoa px-5 pb-8 pt-9 text-center text-champagne">
        <p className="font-display text-3xl tracking-[0.14em] text-cream sm:text-4xl">{STORE.wordmark}</p>
        <p className="mt-2 text-xs uppercase tracking-[0.22em]">{loc?.label}{loc?.area ? ` · ${loc.area}` : ''}</p>
        <h1 className="mx-auto mt-5 max-w-md font-display text-2xl text-cream sm:text-3xl">How was your visit?</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed">
          Write a few words in your own language. We can tidy them into a review — you check it, then post it on Google with the rating you choose.
        </p>
      </header>

      <div className="mx-auto w-full max-w-xl space-y-5 px-4 py-6 sm:px-6">
        {/* 1 — the customer's own experience */}
        <section className="rounded-2xl border border-line bg-cream p-4 shadow-sm sm:p-5">
          <label htmlFor="notes" className="flex items-center gap-2 text-sm font-medium">
            <PenLine size={16} className="text-gold" /> Your experience
          </label>
          <p className="mt-1 text-xs text-muted">Tap a starter to add it, then fill in the [ ] part — or just type.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {TEMPLATES.map((t) => (
              <button key={t.label} type="button" onClick={() => addTemplate(t)}
                className="min-h-9 rounded-full border border-line bg-ivory px-3 text-xs transition-colors hover:border-gold hover:bg-sand active:bg-sand">
                + {t.label}
              </button>
            ))}
          </div>
          <textarea id="notes" ref={notesRef} value={notes} onChange={(e) => { setNotes(e.target.value); setMsg(''); }}
            rows={5} maxLength={1200}
            placeholder="e.g. Bought gold earrings for my sister's wedding. Staff showed many designs and explained the hallmark."
            className="mt-3 w-full resize-y rounded-xl border border-line bg-white p-3 text-[16px] leading-relaxed outline-none focus:border-gold" />

          {aiOn && (
            <>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-muted">Review language:</span>
                {LANGS.map((l) => (
                  <button key={l.id} type="button" onClick={() => setLang(l.id)} aria-pressed={lang === l.id}
                    className={`min-h-8 rounded-full border px-3 ${lang === l.id ? 'border-cocoa bg-cocoa text-cream' : 'border-line bg-ivory'}`}>
                    {l.label}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => generate(false)} disabled={busy}
                className="btn btn-dark mt-4 flex min-h-12 w-full items-center justify-center gap-2 text-sm disabled:opacity-60">
                <Sparkles size={16} /> {busy ? 'Writing…' : 'Generate Review'}
              </button>
              <p className="mt-2 text-center text-[11px] text-muted">Uses only what you wrote above — nothing is added or posted for you.</p>
            </>
          )}
          {!review && notes.trim() && (
            <button type="button" onClick={useMine} className="mt-3 w-full text-center text-xs text-cocoa underline underline-offset-4">
              Use my text as the review
            </button>
          )}
          {msg && <p role="status" className="mt-3 rounded-lg bg-sand px-3 py-2 text-sm">{msg}</p>}
        </section>

        {/* 2 — the review to post (always editable) */}
        {review !== '' && (
          <section className="rounded-2xl border border-gold/60 bg-white p-4 shadow-sm sm:p-5">
            <label htmlFor="review" className="text-sm font-medium">Your review <span className="font-normal text-muted">— edit anything</span></label>
            <textarea id="review" ref={reviewRef} value={review} onChange={(e) => { setReview(e.target.value); setCopied(false); }}
              rows={6} maxLength={4000}
              className="mt-2 w-full resize-y rounded-xl border border-line bg-cream/40 p-3 text-[16px] leading-relaxed outline-none focus:border-gold" />
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:flex sm:flex-wrap">
              {aiOn && (
                <button type="button" onClick={() => generate(true)} disabled={busy}
                  className="flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-line px-3 hover:border-gold disabled:opacity-60">
                  <RefreshCw size={14} className={busy ? 'animate-spin' : ''} /> Regenerate
                </button>
              )}
              <button type="button" onClick={useMine} className="flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-line px-3 hover:border-gold">
                <PenLine size={14} /> Use my own text
              </button>
              <button type="button" onClick={() => { setReview(''); setCopied(false); notesRef.current?.focus(); }}
                className="col-span-2 min-h-10 rounded-full px-3 text-muted underline underline-offset-4 sm:col-span-1">
                Start again
              </button>
            </div>
            <button type="button" onClick={copy} disabled={!finalText}
              className="btn btn-outline mt-4 flex min-h-12 w-full items-center justify-center gap-2 text-sm disabled:opacity-50">
              {copied ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy Review</>}
            </button>
          </section>
        )}

        {/* 3 — Google (the existing review link) */}
        <section className="text-center">
          <a href={target} onClick={onContinue} rel="noopener"
            className="btn btn-dark flex min-h-12 w-full items-center justify-center gap-2 text-sm">
            Continue to Google Review <ExternalLink size={16} />
          </a>
          <p className="mx-auto mt-3 max-w-sm text-xs leading-relaxed text-muted">
            {finalText && !blanksLeft
              ? 'Your review is copied. On Google, choose your stars, long-press the box and tap Paste, then Post.'
              : 'On Google you choose your own rating and write or paste your review. Honest feedback — good or bad — helps us improve.'}
          </p>
        </section>
      </div>
    </main>
  );
}
