import { ExternalLink, MonitorPlay, Coins, Package, LayoutGrid, Database, AlertTriangle } from 'lucide-react';
import { Card, PageTitle } from '../ui';
import { adStatus } from '../../ads/defaults';

const fmt = (ts) => (ts ? new Date(ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : 'Never');

export default function OverviewTab({ docs, versions, database, go }) {
  const products = docs.content.products;
  const liveAds = docs.screen.ads.filter((a) => adStatus(a) === 'live').length;
  const stats = [
    { label: 'Products on site', value: products.filter((p) => !p.hidden).length, sub: `${products.filter((p) => p.hidden).length} hidden`, Icon: Package, tab: 'products' },
    { label: 'Collections', value: docs.content.collections.length, sub: 'shown in menu', Icon: LayoutGrid, tab: 'collections' },
    { label: 'Live screen ads', value: liveAds, sub: `${docs.screen.ads.length} total`, Icon: MonitorPlay, tab: 'screen' },
    { label: 'Gold rates', value: docs.rates.mode === 'auto' ? 'Live' : docs.rates.items.filter((r) => r.price > 0).length ? 'Set' : '—', sub: docs.rates.mode === 'auto' ? 'Auto · every 30 min' : `Updated ${fmt(docs.rates.updatedAt)}`, Icon: Coins, tab: 'rates' },
  ];

  return (
    <>
      <PageTitle
        title={<>Welcome <em>back</em></>}
        description="Manage everything on your website and the shop TV from here. Edit, then press Publish to make changes live."
        actions={<>
          <a href="/" target="_blank" rel="noopener" className="btn btn-light min-h-11 px-5 text-xs"><ExternalLink size={14} /> View website</a>
          <a href="/screen" target="_blank" rel="noopener" className="btn btn-dark min-h-11 px-5 text-xs"><MonitorPlay size={14} /> Open TV screen</a>
        </>}
      />

      {database === 'local' && (
        <div className="mb-6 flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <p><strong>Using a local test database.</strong> Changes are saved on this computer only. Add your Turso URL and token (see <code>.env.example</code>) to make them live everywhere.</p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, sub, Icon, tab }) => (
          <button key={label} type="button" onClick={() => go(tab)} className="group rounded-[22px] bg-[#EFE4D6] p-5 text-left transition-transform duration-300 hover:-translate-y-0.5">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-cocoa text-cream transition-colors group-hover:bg-gold"><Icon size={17} /></span>
            <p className="mt-4 font-display text-4xl">{value}</p>
            <p className="label mt-1 text-xs">{label}</p>
            <p className="mt-0.5 text-xs text-muted">{sub}</p>
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Quick actions">
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              ['Update today’s gold rates', 'rates'],
              ['Add a new product', 'products'],
              ['Add a TV ad', 'screen'],
              ['Change hero photos', 'home'],
              ['Edit address & phone', 'store'],
              ['Edit page texts', 'home'],
            ].map(([t, tab]) => (
              <button key={t} type="button" onClick={() => go(tab)} className="rounded-2xl bg-cream px-4 py-3 text-left text-sm transition-colors hover:bg-white">{t}</button>
            ))}
          </div>
        </Card>
        <Card title="Last published">
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between gap-4"><span className="text-muted">Website content</span><span>{fmt(versions.content)}</span></li>
            <li className="flex justify-between gap-4"><span className="text-muted">Screen ads</span><span>{fmt(versions.screen)}</span></li>
            <li className="flex justify-between gap-4"><span className="text-muted">Gold rates</span><span>{fmt(versions.rates)}</span></li>
            <li className="flex justify-between gap-4 border-t border-line pt-2"><span className="flex items-center gap-1.5 text-muted"><Database size={13} /> Database</span><span>{database === 'turso' ? 'Turso (live)' : 'Local test file'}</span></li>
          </ul>
        </Card>
      </div>
    </>
  );
}
