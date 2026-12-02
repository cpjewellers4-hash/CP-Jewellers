import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Clock, Copy, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { Card, Field, IconBtn, PageTitle, Segmented, Toggle, moveItem } from '../ui';
import AdEditor from '../AdEditor';
import { AdSlide, ScreenChrome, hasRateBoard } from '../../ads/AdSlide';
import { adEvery, adRepeat, adStatus, blankAd, buildPlaylist, cycleRounds, KINDS, newAdId } from '../../ads/defaults';

const STATUS = {
  live: { label: 'Live', cls: 'bg-emerald-100 text-emerald-800' },
  scheduled: { label: 'Scheduled', cls: 'bg-amber-100 text-amber-800' },
  expired: { label: 'Expired', cls: 'bg-stone-200 text-stone-600' },
  off: { label: 'Hidden', cls: 'bg-stone-200 text-stone-600' },
};

export default function ScreenTab({ screen, setScreen, data }) {
  const [editing, setEditing] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const { ads, settings } = screen;
  const selected = ads.find((a) => a.id === selectedId) || ads[0];
  const live = useMemo(() => ads.filter((a) => adStatus(a) === 'live'), [ads]);
  const playlist = useMemo(() => buildPlaylist(live), [live]);
  const rounds = cycleRounds(live);
  // average length of one round (rounds differ when some ads skip rounds)
  const loop = Math.round(playlist.reduce((n, a) => n + Number(a.duration || 0), 0) / rounds);

  const setAds = (fn) => setScreen((s) => ({ ...s, ads: fn(s.ads) }));
  const setSettings = (patch) => setScreen((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  const save = (ad) => {
    const rec = ad.id ? ad : { ...ad, id: newAdId() };
    setAds((list) => (list.some((x) => x.id === rec.id) ? list.map((x) => (x.id === rec.id ? rec : x)) : [...list, rec]));
    setSelectedId(rec.id);
    setEditing(null);
  };
  const kindLabel = (k) => KINDS.find((x) => x.id === k)?.label || 'Custom ad';
  const titleOf = (a) => (a.kind === 'product' ? data.products.find((p) => p.id === a.productId)?.name || 'Product spotlight' : a.title || kindLabel(a.kind));

  return (
    <>
      <PageTitle title={<>Screen <em>ads</em></>} description={`${live.length} live ads · ${rounds > 1 ? 'one round ≈ ' : 'loop '}${Math.floor(loop / 60)}:${String(loop % 60).padStart(2, '0')} min. The TV picks up published changes within 30 seconds.`}
        actions={<>
          <a href="/screen" target="_blank" rel="noopener" className="btn btn-light min-h-11 px-5 text-xs"><ExternalLink size={14} /> Open screen</a>
          <button type="button" onClick={() => setEditing(blankAd())} className="btn btn-dark min-h-11 px-5 text-xs"><Plus size={14} /> New ad</button>
        </>} />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <section aria-label="Ads" className="rounded-[24px] bg-[#EFE4D6] p-3 sm:p-4">
          <p className="px-2 pb-3 text-sm text-muted">Plays top to bottom. Edit an ad → “How it plays” to repeat it, skip rounds or play it right after another ad.</p>
          {ads.length === 0 && (
            <div className="rounded-2xl bg-cream p-8 text-center">
              <p className="font-display text-2xl">No ads yet</p>
              <button type="button" onClick={() => setEditing(blankAd())} className="btn btn-dark mt-5"><Plus size={14} /> Create your first ad</button>
            </div>
          )}
          <ul className="grid gap-2.5">
            {ads.map((ad, i) => {
              const st = STATUS[adStatus(ad)];
              return (
                <li key={ad.id} className={`grid grid-cols-[96px_1fr] gap-3 rounded-2xl bg-cream p-2.5 sm:grid-cols-[150px_1fr] ${selected?.id === ad.id ? 'ring-2 ring-cocoa' : ''}`}>
                  <button type="button" onClick={() => setSelectedId(ad.id)} aria-label={`Preview ${titleOf(ad)}`} className={ad.active ? '' : 'opacity-50'}>
                    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-cocoa [container-type:size]"><AdSlide ad={ad} data={data} /></div>
                  </button>
                  <div className="flex min-w-0 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <button type="button" onClick={() => setSelectedId(ad.id)} className="min-w-0 text-left">
                        <p className="truncate font-display text-lg leading-tight">{titleOf(ad)}</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                          <span className={`rounded-full px-2 py-0.5 font-medium ${st.cls}`}>{st.label}</span>
                          <span>{kindLabel(ad.kind)}</span>
                          <span className="flex items-center gap-1"><Clock size={11} /> {ad.duration}s</span>
                          {(ad.startDate || ad.endDate) && <span>{ad.startDate || '…'} → {ad.endDate || '…'}</span>}
                          {ads.some((x) => x.id === ad.after) && ad.after !== ad.id
                            ? <span className="rounded-full bg-sand px-2 py-0.5">After “{titleOf(ads.find((x) => x.id === ad.after))}”</span>
                            : adRepeat(ad) > 1 && <span className="rounded-full bg-sand px-2 py-0.5">{adRepeat(ad)}× per round</span>}
                          {adEvery(ad) > 1 && <span className="rounded-full bg-sand px-2 py-0.5">Every {['', '', '2nd', '3rd', '4th'][adEvery(ad)]} round</span>}
                        </p>
                      </button>
                      <Toggle checked={ad.active} onChange={() => setAds((l) => l.map((x) => (x.id === ad.id ? { ...x, active: !x.active } : x)))} />
                    </div>
                    <div className="mt-auto flex flex-wrap items-center pt-2">
                      <IconBtn label="Move up" onClick={() => setAds((l) => moveItem(l, i, i - 1))} disabled={i === 0}><ArrowUp size={15} /></IconBtn>
                      <IconBtn label="Move down" onClick={() => setAds((l) => moveItem(l, i, i + 1))} disabled={i === ads.length - 1}><ArrowDown size={15} /></IconBtn>
                      <IconBtn label="Edit" onClick={() => setEditing(ad)}><Pencil size={15} /></IconBtn>
                      <IconBtn label="Duplicate" onClick={() => setAds((l) => { const n = [...l]; n.splice(i + 1, 0, { ...ad, id: newAdId(), active: false }); return n; })}><Copy size={15} /></IconBtn>
                      <IconBtn label="Delete" danger onClick={() => { if (window.confirm('Delete this ad?')) setAds((l) => l.filter((x) => x.id !== ad.id)); }}><Trash2 size={15} /></IconBtn>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <Card title="Preview">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl shadow-[0_20px_50px_-30px_rgba(51,37,29,.8)]">
              <ScreenChrome settings={settings} rates={data.rates} store={data.store} duration={0} hideRates={hasRateBoard(settings, data.rates)} reviewQr={!hasRateBoard(settings, data.rates)}>
                {selected && <AdSlide key={selected.id} ad={selected} data={data} board={hasRateBoard(settings, data.rates) && selected.kind !== 'rates'} />}
              </ScreenChrome>
            </div>
          </Card>
          <Card title="Screen settings">
            <div className="mt-4 grid gap-3">
              <Toggle checked={settings.showClock} onChange={(v) => setSettings({ showClock: v })} label="Show clock" />
              <Toggle checked={settings.showProgress} onChange={(v) => setSettings({ showProgress: v })} label="Show progress bar" />
              <Toggle checked={settings.showTicker} onChange={(v) => setSettings({ showTicker: v })} label="Show info strip at the bottom" />
              <Toggle checked={settings.showRates !== false} onChange={(v) => setSettings({ showRates: v })} label="Gold & silver rate board on the left" hint="Rates stay on the left all the time and ads play on the right. Turn off for full-width ads." />
              <Toggle checked={settings.ratesInTicker} onChange={(v) => setSettings({ ratesInTicker: v })} label="Add today’s gold rates to the info strip" />
            </div>
            {settings.showTicker && (
              <Field id="ticker" className="mt-4" label="Info strip text" value={settings.tickerText} onChange={(e) => setSettings({ tickerText: e.target.value })} maxLength={160} hint="Use {name}, {address} (main store), {branch} (second store), {phone} or {area} to fill in your Store info automatically." />
            )}
          </Card>
        </div>
      </div>

      <AdEditor open={!!editing} initial={editing} settings={settings} data={data} ads={ads} titleOf={titleOf} onSave={save} onClose={() => setEditing(null)} />
    </>
  );
}
