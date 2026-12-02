// Live gold & silver rates — shared by the server (fetch + store) and the admin
// (preview). Pure JS, no Node-only imports, so the browser can import it too.
//
// Source: international spot price (USD / troy ounce) from gold-api.com and the
// USD→INR rate from exchangerate-api.com (fallback: frankfurter.app). Indian
// retail rates sit above spot because of import duty and local premium, so a
// single "premium %" (set in admin) is added, plus an optional ₹ adjustment per
// metal so the shop can match its local market exactly.

export const OUNCE_G = 31.1034768;
export const LIVE_TTL = 30 * 60 * 1000; // refresh at most every 30 minutes

export const METALS = [
  { id: 'gold24', label: 'Gold 24K', unit: '10 g', metal: 'gold', purity: 1, grams: 10, round: 10 },
  { id: 'gold22', label: 'Gold 22K', unit: '10 g', metal: 'gold', purity: 22 / 24, grams: 10, round: 10 },
  { id: 'gold20', label: 'Gold 20K', unit: '10 g', metal: 'gold', purity: 20 / 24, grams: 10, round: 10 },
  { id: 'gold18', label: 'Gold 18K', unit: '10 g', metal: 'gold', purity: 0.75, grams: 10, round: 10 },
  { id: 'silver', label: 'Silver', unit: '1 kg', metal: 'silver', purity: 1, grams: 1000, round: 100 },
];

export const defaultAuto = () => ({
  premiumPct: 6, // ≈ Indian import duty; tune until it matches the local market
  metals: Object.fromEntries(METALS.map((m) => [m.id, { on: true, adjust: 0 }])),
});

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

/** Clean an admin-supplied auto config. */
export function cleanAuto(a) {
  const base = defaultAuto();
  const out = { premiumPct: Math.min(50, Math.max(-20, num(a?.premiumPct, base.premiumPct))), metals: {} };
  for (const m of METALS) {
    const x = a?.metals?.[m.id] || {};
    out.metals[m.id] = { on: x.on === undefined ? true : !!x.on, adjust: Math.max(-1e7, Math.min(1e7, Math.round(num(x.adjust)))) };
  }
  return out;
}

/** Spot prices → rate rows ({ label, unit, price }) in INR. */
export function computeLiveItems(spot, auto) {
  if (!spot || !(spot.gold > 0) || !(spot.silver > 0) || !(spot.usdInr > 0)) return [];
  const cfg = cleanAuto(auto);
  const factor = 1 + cfg.premiumPct / 100;
  return METALS.filter((m) => cfg.metals[m.id].on).map((m) => {
    const perGram = ((m.metal === 'gold' ? spot.gold : spot.silver) / OUNCE_G) * spot.usdInr * factor * m.purity;
    const raw = perGram * m.grams + cfg.metals[m.id].adjust;
    return { id: m.id, label: m.label, unit: m.unit, price: Math.max(0, Math.round(raw / m.round) * m.round) };
  });
}

async function getJson(url, timeoutMs) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}

async function usdInr(timeoutMs) {
  try {
    const d = await getJson('https://open.er-api.com/v6/latest/USD', timeoutMs);
    if (d?.rates?.INR > 0) return d.rates.INR;
  } catch { /* try fallback */ }
  const d = await getJson('https://api.frankfurter.app/latest?from=USD&to=INR', timeoutMs);
  if (d?.rates?.INR > 0) return d.rates.INR;
  throw new Error('No USD→INR rate');
}

/** Fetch fresh spot prices. Throws if any part is missing. */
export async function fetchSpot(timeoutMs = 6000) {
  const [g, s, fx] = await Promise.all([
    getJson('https://api.gold-api.com/price/XAU', timeoutMs),
    getJson('https://api.gold-api.com/price/XAG', timeoutMs),
    usdInr(timeoutMs),
  ]);
  const gold = Number(g?.price);
  const silver = Number(s?.price);
  if (!(gold > 0) || !(silver > 0)) throw new Error('Spot price missing');
  return { gold, silver, usdInr: Number(fx), fetchedAt: Date.now() };
}
