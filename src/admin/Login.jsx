import { useState } from 'react';
import { Lock, Loader2 } from 'lucide-react';
import { api } from './api';
import { STORE } from '../data/store';

/** First run: create the admin password. Afterwards: sign in. */
export default function Login({ setupRequired, onDone }) {
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (setupRequired) {
      if (pw.length < 8) return setError('Use at least 8 characters.');
      if (pw !== confirm) return setError('The two passwords do not match.');
    }
    setBusy(true);
    try {
      await (setupRequired ? api.setup(pw) : api.login(pw));
      onDone();
    } catch (err) {
      setError(err.message);
      setPw('');
    }
    setBusy(false);
    return undefined;
  };

  const input = 'w-full rounded-2xl bg-white/85 px-4 py-3.5 outline-none ring-1 ring-line focus:ring-2 focus:ring-cocoa';
  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-[28px] bg-[#EFE4D6] p-8 shadow-[0_30px_60px_-40px_rgba(51,37,29,.7)]">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-cocoa text-cream"><Lock size={20} /></span>
        <p className="mt-5 text-center font-display text-2xl tracking-[0.12em]">{STORE.wordmark}</p>
        <h1 className="mt-1 text-center text-sm text-muted">{setupRequired ? 'Create the admin password' : 'Sign in to manage your website'}</h1>
        <label htmlFor="pw" className="label mt-8 block text-xs text-muted">{setupRequired ? 'New password (8+ characters)' : 'Password'}</label>
        <input id="pw" type="password" autoFocus autoComplete={setupRequired ? 'new-password' : 'current-password'} value={pw} onChange={(e) => setPw(e.target.value)} className={`${input} mt-2`} />
        {setupRequired && (
          <>
            <label htmlFor="pw2" className="label mt-4 block text-xs text-muted">Confirm password</label>
            <input id="pw2" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={`${input} mt-2`} />
          </>
        )}
        {error && <p role="alert" className="mt-3 text-center text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy || !pw} className="btn btn-dark mt-6 w-full disabled:opacity-60">
          {busy && <Loader2 size={15} className="animate-spin" />} {setupRequired ? 'Create password' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
