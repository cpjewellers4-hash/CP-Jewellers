import { ArrowDown, ArrowUp, Copy, Loader2, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { Card, Field, IconBtn, PageTitle, Segmented, Toggle, moveItem } from '../ui';
import { AdSlide, ScreenChrome, hasRateBoard } from '../../ads/AdSlide';
import { blankAd } from '../../ads/defaults';
import { METALS, cleanAuto, computeLiveItems } from '../../../server/liveRates.js';
import { formatPrice } from '../../data/products';

const when = (t) => (t ? new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—');

export default function RatesTab({ rates, setRates, settings, data, spot, spotState = {}, refreshSpot }) {
  const auto = cleanAuto(rates.auto);
  const isAuto = rates.mode === 'auto';
  const setAuto = (fn) => setRates((r) => ({ ...r, auto: fn(cleanAuto(r.auto)) }));
  const setMetal = (id, patch) => setAuto((a) => ({ ...a, metals: { ...a.metals, [id]: { ...a.metals[id], ...patch } } }));
  const setItems = (fn) => setRates((r) => ({ ...r, items: fn(r.items) }));
  const setItem = (i, k) => (e) => setItems((items) => items.map((it, j) => (j === i ? { ...it, [k]: e.target.value } : it)));

  const liveItems = spot ? computeLiveItems(spot, auto) : [];
  const liveById = Object.fromEntries(liveItems.map((x) => [x.id, x]));
  const copyToManual = () => setRates((r) => ({ ...r, mode: 'manual', items: liveItems.map(({ label, unit, price }) => ({ label, unit, price })) }));

  return (
    <>
      <PageTitle
        title={<>Gold <em>rates</em></>}
        description={`Rates for the website band, the TV and the rate board. ${isAuto ? 'Auto mode: updates by itself from live market prices.' : `Manual mode. Last published: ${when(rates.updatedAt)}.`}`}
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
        <div className="grid content-start gap-6">
          <Card title="How rates are set">
            <Segmented value={isAuto ? 'auto' : 'manual'} onChange={(v) => setRates((r) => ({ ...r, mode: v }))}
              options={[{ id: 'auto', label: 'Auto (live market)' }, { id: 'manual', label: 'Manual (I type them)' }]} />
            <p className="mt-3 text-xs leading-relaxed text-muted">
              {isAuto
                ? 'Live international gold & silver prices are converted to ₹ and refreshed every 30 minutes — no daily typing needed. Switch to Manual any time to type your own rates.'
                : 'You type each rate. They stay the same until you change and publish them again.'}
            </p>
          </Card>

          {isAuto ? (
            <Card title="Live rates"
              actions={<button type="button" onClick={refreshSpot} disabled={spotState.loading} className="btn btn-light min-h-10 px-4 text-xs disabled:opacity-50">
                {spotState.loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />} Refresh</button>}>
              {spotState.error && <p className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{spotState.error}</p>}
              {spot ? (
                <p className="mb-4 text-xs text-muted">
                  Market: gold ${spot.gold.toFixed(2)}/oz · silver ${spot.silver.toFixed(2)}/oz · $1 = ₹{spot.usdInr.toFixed(2)} · fetched {when(spot.fetchedAt)}
                </p>
              ) : !spotState.error && <p className="mb-4 text-xs text-muted">Loading market prices…</p>}

              <Field id="r-prem" type="number" step="0.1" label="Duty + local premium (%)" value={auto.premiumPct}
                onChange={(e) => setAuto((a) => ({ ...a, premiumPct: e.target.value === '' ? 0 : Number(e.target.value) }))}
                hint="Added on top of the international price (import duty ≈ 6%). Compare with your local market once and adjust until the numbers match." />

              <ul className="mt-4 grid gap-2">
                {METALS.map((m) => {
                  const on = auto.metals[m.id].on;
                  return (
                    <li key={m.id} className={`grid grid-cols-[1fr_auto] items-center gap-3 rounded-2xl bg-cream p-3 sm:grid-cols-[1.2fr_1fr_0.9fr] ${on ? '' : 'opacity-60'}`}>
                      <div>
                        <Toggle checked={on} onChange={(v) => setMetal(m.id, { on: v })} label={m.label} hint={`per ${m.unit}`} />
                      </div>
                      <p className="text-right font-display text-xl sm:order-last">{on && liveById[m.id] ? formatPrice(liveById[m.id].price) : '—'}</p>
                      <Field id={`adj-${m.id}`} type="number" label="Adjust (₹ ±)" value={auto.metals[m.id].adjust}
                        onChange={(e) => setMetal(m.id, { adjust: e.target.value === '' ? 0 : Number(e.target.value) })} className="col-span-2 sm:col-span-1" />
                    </li>
                  );
                })}
              </ul>
              <button type="button" onClick={copyToManual} disabled={!liveItems.length} className="btn btn-light mt-4 min-h-10 px-4 text-xs disabled:opacity-40">
                <Copy size={14} /> Copy these to Manual and edit
              </button>
            </Card>
          ) : (
            <Card title="Rates" actions={<button type="button" disabled={rates.items.length >= 8} onClick={() => setItems((it) => [...it, { label: '', unit: '10 g', price: 0 }])} className="btn btn-dark min-h-10 px-4 text-xs disabled:opacity-40"><Plus size={14} /> Add row</button>}>
              <ul className="grid gap-2">
                {rates.items.map((it, i) => (
                  <li key={i} className="grid grid-cols-[1fr_auto] items-end gap-2 rounded-2xl bg-cream p-3 sm:grid-cols-[1.3fr_0.8fr_1fr_auto]">
                    <Field id={`r-l-${i}`} label="Metal" value={it.label} onChange={setItem(i, 'label')} maxLength={40} placeholder="e.g. Gold 22K" className="col-span-2 sm:col-span-1" />
                    <Field id={`r-u-${i}`} label="Per" value={it.unit} onChange={setItem(i, 'unit')} maxLength={20} placeholder="10 g" />
                    <Field id={`r-p-${i}`} type="number" min={0} label="Rate (₹)" value={it.price} onChange={setItem(i, 'price')} />
                    <div className="flex pb-1">
                      <IconBtn label="Move up" disabled={i === 0} onClick={() => setItems((x) => moveItem(x, i, i - 1))}><ArrowUp size={15} /></IconBtn>
                      <IconBtn label="Move down" disabled={i === rates.items.length - 1} onClick={() => setItems((x) => moveItem(x, i, i + 1))}><ArrowDown size={15} /></IconBtn>
                      <IconBtn label="Remove" danger onClick={() => setItems((x) => x.filter((_, j) => j !== i))}><Trash2 size={15} /></IconBtn>
                    </div>
                  </li>
                ))}
              </ul>
              {spot && liveItems.length > 0 && (
                <button type="button" onClick={() => setItems(() => liveItems.map(({ label, unit, price }) => ({ label, unit, price })))} className="btn btn-light mt-4 min-h-10 px-4 text-xs">
                  <Copy size={14} /> Fill with today’s live rates
                </button>
              )}
            </Card>
          )}

          <Card title="Where to show">
            <div className="grid gap-3">
              <Toggle checked={rates.showOnSite} onChange={(v) => setRates((r) => ({ ...r, showOnSite: v }))} label="Rate band on the website" hint="A slim moving strip with all rates at the very top of every page." />
              <p className="text-xs text-muted">On the TV, rates show in the top bar (Screen ads → Screen settings) and on any “Gold rate board” slide.</p>
            </div>
            <Field id="r-note" className="mt-4" label="Note" value={rates.note} onChange={(e) => setRates((r) => ({ ...r, note: e.target.value }))} maxLength={160}
              hint="Shown under the rate board, e.g. “Indicative rates, excl. GST. Please confirm in store.”" />
          </Card>
        </div>

        <div>
          <p className="label mb-2 px-1 text-xs text-muted">TV preview</p>
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl shadow-[0_20px_50px_-30px_rgba(51,37,29,.8)]">
            <ScreenChrome settings={settings} rates={data.rates} store={data.store} duration={0} hideRates>
              {hasRateBoard(settings, data.rates) ? <AdSlide ad={blankAd('visit')} data={data} board /> : <AdSlide ad={blankAd('rates')} data={data} />}
            </ScreenChrome>
          </div>
        </div>
      </div>
    </>
  );
}
