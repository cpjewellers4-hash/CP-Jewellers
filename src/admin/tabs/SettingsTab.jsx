import { useRef, useState } from 'react';
import { Download, Upload, LogOut, RotateCcw } from 'lucide-react';
import { Card, Field, PageTitle } from '../ui';
import { api } from '../api';
import { localDate } from '../../ads/defaults';

export default function SettingsTab({ docs, replaceDocs, resetDocs, database, onLogout }) {
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const fileRef = useRef(null);

  const changePassword = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    if (pw.next.length < 8) return setMsg({ type: 'error', text: 'New password must be at least 8 characters.' });
    if (pw.next !== pw.confirm) return setMsg({ type: 'error', text: 'The new passwords do not match.' });
    try {
      await api.changePassword(pw.current, pw.next);
      setPw({ current: '', next: '', confirm: '' });
      setMsg({ type: 'ok', text: 'Password changed.' });
    } catch (err) { setMsg({ type: 'error', text: err.message }); }
    return undefined;
  };

  const exportAll = () => {
    const blob = new Blob([JSON.stringify({ format: 'cp-jewellers-backup', version: 1, exportedAt: new Date().toISOString(), ...docs }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cp-jewellers-backup-${localDate()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  const importAll = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data?.format !== 'cp-jewellers-backup' || !data.content || !data.screen || !data.rates) throw new Error('This is not a C.P. Jewellers backup file.');
      if (!window.confirm('Load this backup into the editor? You can review it, then press Publish.')) return;
      replaceDocs({ content: data.content, screen: data.screen, rates: data.rates });
    } catch (err) { window.alert(err.message || 'Could not read this file.'); }
  };

  return (
    <>
      <PageTitle title={<>Sett<em>ings</em></>} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Change password">
          <form onSubmit={changePassword} className="grid gap-4">
            <Field id="pw-cur" type="password" label="Current password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
            <Field id="pw-new" type="password" label="New password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} hint="At least 8 characters." />
            <Field id="pw-new2" type="password" label="Confirm new password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
            {msg.text && <p role={msg.type === 'error' ? 'alert' : 'status'} className={`text-sm ${msg.type === 'error' ? 'text-red-600' : 'text-emerald-700'}`}>{msg.text}</p>}
            <button type="submit" className="btn btn-dark w-fit">Change password</button>
          </form>
        </Card>
        <Card title="Backup" description="Download everything (store info, products, collections, texts, screen ads and rates) as one file. Uploaded photos stay on the server.">
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={importAll} className="hidden" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={exportAll} className="btn btn-light min-h-11 px-5 text-xs"><Download size={14} /> Download backup</button>
            <button type="button" onClick={() => fileRef.current?.click()} className="btn btn-light min-h-11 px-5 text-xs"><Upload size={14} /> Restore backup</button>
            <button type="button" onClick={() => { if (window.confirm('Reset the editor to the original website content? Nothing changes until you publish.')) resetDocs(); }} className="btn btn-outline min-h-11 px-5 text-xs"><RotateCcw size={14} /> Reset to original</button>
          </div>
        </Card>
        <Card title="Database">
          <p className="text-sm">{database === 'turso' ? 'Connected to Turso — changes are live for every visitor and the TV.' : 'Local test database (data/local.db). Add TURSO_DATABASE_URL and TURSO_AUTH_TOKEN to go live.'}</p>
        </Card>
        <Card title="Session">
          <button type="button" onClick={onLogout} className="btn btn-outline min-h-11 px-5 text-xs"><LogOut size={14} /> Sign out</button>
        </Card>
      </div>
    </>
  );
}
