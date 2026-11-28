import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Newsletter form with inline validation (demo: no data leaves the browser). */
export default function Newsletter({ tone = 'dark' }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | error | loading | success
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const v = email.trim();
    if (!v) { setStatus('error'); setError('Please enter your email address.'); return; }
    if (!EMAIL_RE.test(v)) { setStatus('error'); setError('That email address doesn’t look quite right.'); return; }
    setStatus('loading');
    setTimeout(() => setStatus('success'), 900);
  };

  const dark = tone === 'dark';
  if (status === 'success') {
    return (
      <p role="status" className={`flex items-center gap-3 font-display text-2xl font-light ${dark ? 'text-champagne' : 'text-cocoa'}`}>
        <Check size={18} /> Thank you! (Demo — no email was sent.)
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="w-full">
      <label htmlFor={`nl-${tone}`} className="sr-only">Email address</label>
      <div className={`flex items-center border-b pb-3 transition-colors ${status === 'error' ? 'border-red-400' : dark ? 'border-champagne/40 focus-within:border-champagne' : 'border-cocoa/30 focus-within:border-cocoa'}`}>
        <input
          id={`nl-${tone}`}
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); if (status === 'error') setStatus('idle'); }}
          placeholder="Your email address"
          autoComplete="email"
          aria-invalid={status === 'error'}
          aria-describedby={status === 'error' ? `nl-${tone}-err` : undefined}
          className={`w-full bg-transparent py-2 text-base focus:outline-none ${dark ? 'text-cream placeholder:text-champagne/50' : 'text-cocoa placeholder:text-muted'}`}
        />
        <button type="submit" disabled={status === 'loading'} aria-label="Subscribe" className="group grid h-11 w-11 shrink-0 place-items-center">
          <ArrowRight size={18} strokeWidth={1.2} className={`transition-transform duration-500 group-hover:translate-x-1 ${status === 'loading' ? 'animate-pulse' : ''}`} />
        </button>
      </div>
      {status === 'error' && <p id={`nl-${tone}-err`} role="alert" className="mt-2 text-xs text-red-300">{error}</p>}
      <p className={`mt-3 text-xs ${dark ? 'text-champagne/50' : 'text-muted'}`}>Hear about new designs and festive offers first.</p>
    </form>
  );
}
