// One request handler for the whole /api surface. Used by the Vite dev/preview
// middleware locally and by the Vercel function in production.
import { randomBytes } from 'node:crypto';
import { DEFAULT_TURSO_URL, kvGet, kvGetMany, kvSet, mediaDelete, mediaGet, mediaList, mediaPut, usingTurso } from './db.js';
import { LIVE_TTL, computeLiveItems, fetchSpot } from './liveRates.js';
import { generateReview, reviewAiEnabled } from './reviewAssist.js';
import { clearCookie, createSession, hashPassword, isAuthed, sessionCookie, verifyPassword } from './auth.js';

const DOCS = ['content', 'screen', 'rates'];
const MAX_JSON = 2 * 1024 * 1024; // 2 MB
const MAX_IMAGE = 4 * 1024 * 1024; // 4 MB (client resizes before upload)
const IMAGE_TYPES = new Set(['image/webp', 'image/jpeg', 'image/png']);
const VIDEO_TYPES = new Set(['video/mp4', 'video/webm']); // short clips, same 4 MB cap (Vercel body limit)

/* ---------- helpers ---------- */
function send(res, status, data, headers = {}) {
  const body = data === undefined ? '' : JSON.stringify(data);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(body);
}
const fail = (res, status, message) => send(res, status, { error: message });

async function readBody(req, limit) {
  if (req.body !== undefined && req.body !== null) {
    // already parsed by the platform (e.g. Vercel)
    if (Buffer.isBuffer(req.body)) return req.body;
    if (typeof req.body === 'string') return Buffer.from(req.body);
    return Buffer.from(JSON.stringify(req.body));
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw Object.assign(new Error('Request body too large'), { status: 413 });
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function readJson(req) {
  const buf = await readBody(req, MAX_JSON);
  if (!buf.length) return {};
  try { return JSON.parse(buf.toString('utf8')); } catch { throw Object.assign(new Error('Invalid JSON'), { status: 400 }); }
}

// Tiny in-memory throttle for login attempts (per IP, per instance).
const attempts = new Map();
function throttled(ip) {
  const a = attempts.get(ip);
  return a && a.count >= 5 && Date.now() < a.until;
}
function recordFailure(ip) {
  const a = attempts.get(ip) || { count: 0, until: 0 };
  a.count += 1;
  if (a.count >= 5) a.until = Date.now() + 5 * 60 * 1000;
  attempts.set(ip, a);
}
const clientIp = (req) => String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'local').split(',')[0].trim();
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

function validDoc(name, value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (name === 'screen') return Array.isArray(value.ads);
  if (name === 'rates') return Array.isArray(value.items);
  if (name === 'content') return ['store', 'hero', 'products', 'collections'].every((k) => !(k in value) || typeof value[k] === 'object');
  return false;
}

/* ---------- live rates ---------- */
// One refresh at a time per instance; back off for 5 min after a failure so a
// down rate source never slows the site.
let refreshing = null;
let failedAt = 0;
function refreshSpot() {
  if (!refreshing) {
    refreshing = fetchSpot()
      .then(async (spot) => { await kvSet('rates_live', spot); failedAt = 0; return spot; })
      .catch((e) => { failedAt = Date.now(); console.warn('[rates] live fetch failed:', e.message); return null; })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}
/** Cached spot if fresh, else try a refresh (waiting at most `waitMs` when a cached copy exists). */
async function liveSpot(cached, { force = false, waitMs = 1500 } = {}) {
  const fresh = cached && Date.now() - cached.fetchedAt < LIVE_TTL;
  if (fresh && !force) return cached;
  if (!force && Date.now() - failedAt < 5 * 60 * 1000) return cached || null;
  const p = refreshSpot();
  if (!cached || force) return (await p) || cached || null;
  const quick = await Promise.race([p, new Promise((r) => setTimeout(() => r(undefined), waitMs))]);
  return quick || cached;
}

/** In auto mode, swap the manual rows for live ones (manual rows kept for the admin). */
function withLiveRates(rates, spot) {
  if (!rates || rates.mode !== 'auto' || !spot) return rates;
  const items = computeLiveItems(spot, rates.auto);
  if (!items.length) return rates;
  return { ...rates, manualItems: rates.items, items, updatedAt: spot.fetchedAt, live: true };
}

/* ---------- database diagnostics ---------- */
/** Plain-language reason a database call failed (never includes secrets). */
function dbProblem(e) {
  const msg = String(e?.message || e || '');
  const onVercel = !!process.env.VERCEL;
  if (onVercel && !process.env.TURSO_DATABASE_URL) return 'Database is not set up on this deployment: add TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in Vercel → Settings → Environment Variables, then redeploy.';
  if (!process.env.TURSO_AUTH_TOKEN && process.env.TURSO_DATABASE_URL) return 'TURSO_AUTH_TOKEN is missing on this deployment: add it in Vercel → Settings → Environment Variables, then redeploy.';
  if (/status 40[013]\b|unauthori[sz]ed|jwt|token/i.test(msg)) return 'The database rejected the login: TURSO_AUTH_TOKEN is wrong, expired or for another database. Paste the token again (no spaces or quotes) and redeploy.';
  if (/status 50[234]\b|ENOTFOUND|EAI_AGAIN|getaddrinfo|status 404|not found|invalid url|URL_INVALID/i.test(msg)) return 'The database address could not be reached: check TURSO_DATABASE_URL (it should start with libsql:// and have no spaces or quotes).';
  if (/SQLITE_CANTOPEN|EROFS|read-only|unable to open/i.test(msg)) return 'No database configured (falling back to a local file, which Vercel cannot write). Add the TURSO_* settings and redeploy.';
  return '';
}

/* ---------- routes ---------- */
export async function handle(req, res, pathOverride) {
  const url = new URL(req.url, 'http://localhost');
  const path = (pathOverride || url.pathname).replace(/\/+$/, '') || '/';
  const method = req.method || 'GET';

  try {
    // Public: everything the site and TV need, with versions for change detection.
    // Health check: which settings this deployment sees (yes/no only) and whether the DB answers.
    if (method === 'GET' && path === '/api/health') {
      const env = { TURSO_DATABASE_URL: !!process.env.TURSO_DATABASE_URL, TURSO_AUTH_TOKEN: !!process.env.TURSO_AUTH_TOKEN, SESSION_SECRET: !!process.env.SESSION_SECRET };
      const url = String(process.env.TURSO_DATABASE_URL || '');
      const token = String(process.env.TURSO_AUTH_TOKEN || '');
      const info = {
        database: usingTurso() ? 'turso' : 'local',
        settings: env,
        urlLooksRight: !url || (url.startsWith('libsql://') && !/\s|["']/.test(url)),
        urlSource: url === DEFAULT_TURSO_URL ? 'built-in default' : url ? 'environment' : 'none',
        tokenLooksRight: !token || token.startsWith('eyJ'), // a Turso token is a JWT; a libsql:// value here means the boxes were swapped
        // names only (never values) of database-looking settings this deployment can see
        envNames: Object.keys(process.env).filter((k) => /TURSO|LIBSQL|DATABASE|SESSION_SECRET/i.test(k)).sort(),
      };
      try {
        await kvGet('admin_auth');
        return send(res, 200, { ok: true, ...info });
      } catch (e) {
        return send(res, 503, { ok: false, ...info, problem: dbProblem(e) || 'Database error.' });
      }
    }

    if (method === 'GET' && path === '/api/content') {
      const rows = await kvGetMany([...DOCS, 'rates_live']);
      const out = { versions: {} };
      for (const d of DOCS) { out[d] = rows[d]?.value ?? null; out.versions[d] = rows[d]?.updatedAt ?? 0; }
      // Nothing published yet → live rates on by default
      if (!out.rates) out.rates = { showOnSite: true, mode: 'auto', note: 'Indicative rates, excl. GST. Please confirm in store.', updatedAt: 0, items: [] };
      if (out.rates.mode === 'auto') {
        const spot = await liveSpot(rows.rates_live?.value);
        out.rates = withLiveRates(out.rates, spot);
        out.versions.live = spot?.fetchedAt ?? 0; // lets the TV notice new rates
      }
      return send(res, 200, out, { 'Cache-Control': 'no-cache' });
    }

    const mediaMatch = path.match(/^\/api\/media\/([a-z0-9_]+)$/i);
    if (method === 'GET' && mediaMatch) {
      const m = await mediaGet(mediaMatch[1]);
      if (!m) return fail(res, 404, 'Not found');
      res.setHeader('Content-Type', m.type);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable'); // ids are never reused
      res.setHeader('Accept-Ranges', 'bytes');
      // Byte ranges: Safari / smart-TV browsers need these to play video
      const range = String(req.headers.range || '').match(/^bytes=(\d*)-(\d*)$/);
      if (range) {
        const size = m.data.length;
        let start = range[1] === '' ? size - Number(range[2]) : Number(range[1]);
        let end = range[1] === '' || range[2] === '' ? size - 1 : Math.min(Number(range[2]), size - 1);
        if (!(start >= 0) || start >= size || end < start) {
          res.statusCode = 416;
          res.setHeader('Content-Range', `bytes */${size}`);
          return res.end();
        }
        res.statusCode = 206;
        res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
        res.setHeader('Content-Length', String(end - start + 1));
        return res.end(m.data.subarray(start, end + 1));
      }
      res.statusCode = 200;
      res.setHeader('Content-Length', String(m.data.length));
      return res.end(m.data);
    }

    if (path === '/api/admin/session' && method === 'GET') {
      const auth = await kvGet('admin_auth');
      return send(res, 200, { authed: await isAuthed(req), setupRequired: !auth, database: usingTurso() ? 'turso' : 'local' });
    }

    if (path === '/api/admin/setup' && method === 'POST') {
      if (await kvGet('admin_auth')) return fail(res, 409, 'Admin password is already set.');
      const { password } = await readJson(req);
      if (typeof password !== 'string' || password.length < 8) return fail(res, 400, 'Password must be at least 8 characters.');
      await kvSet('admin_auth', { hash: await hashPassword(password), createdAt: Date.now() });
      return send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(await createSession(), req) });
    }

    if (path === '/api/admin/login' && method === 'POST') {
      const ip = clientIp(req);
      if (throttled(ip)) return fail(res, 429, 'Too many attempts. Try again in a few minutes.');
      const { password } = await readJson(req);
      const auth = await kvGet('admin_auth');
      if (!auth || typeof password !== 'string' || !(await verifyPassword(password, auth.value.hash))) {
        recordFailure(ip);
        await delay(600);
        return fail(res, 401, 'Wrong password.');
      }
      attempts.delete(ip);
      return send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(await createSession(), req) });
    }

    // Public: review helper for the /review/:n page (customer's own notes → editable suggestion).
    if (path === '/api/review-assist' && method === 'GET') return send(res, 200, { enabled: reviewAiEnabled() });
    if (path === '/api/review-assist' && method === 'POST') {
      const body = await readJson(req);
      try {
        const { status, body: out } = await generateReview(body, clientIp(req));
        return send(res, status, out);
      } catch (e) {
        console.error('[review-assist]', e?.status || '', e?.message);
        return fail(res, 502, 'The suggestion service is busy. Please try again, or write your review yourself.');
      }
    }

    if (path === '/api/admin/logout' && method === 'POST') {
      return send(res, 200, { ok: true }, { 'Set-Cookie': clearCookie() });
    }

    // Everything below requires a valid session.
    if (path.startsWith('/api/admin/')) {
      if (!(await isAuthed(req))) return fail(res, 401, 'Please sign in again.');

      const docMatch = path.match(/^\/api\/admin\/doc\/(\w+)$/);
      if (docMatch && method === 'PUT') {
        const name = docMatch[1];
        if (!DOCS.includes(name)) return fail(res, 404, 'Unknown document');
        const { value, baseVersion } = await readJson(req);
        if (!validDoc(name, value)) return fail(res, 400, 'Invalid data.');
        if (name === 'rates') { delete value.manualItems; delete value.live; } // derived, never stored
        const current = await kvGet(name);
        if (baseVersion !== undefined && (current?.updatedAt ?? 0) !== baseVersion) {
          return fail(res, 409, 'This was changed somewhere else. Reload to get the latest version.');
        }
        const version = await kvSet(name, value);
        return send(res, 200, { ok: true, version });
      }

      // Latest spot prices for the admin preview (POST forces a refresh).
      if (path === '/api/admin/rates/live' && (method === 'GET' || method === 'POST')) {
        const cached = (await kvGet('rates_live'))?.value || null;
        const spot = await liveSpot(cached, { force: method === 'POST', waitMs: 6000 });
        if (!spot) return fail(res, 502, 'Could not reach the live rate service. Try again in a minute.');
        return send(res, 200, { spot, stale: Date.now() - spot.fetchedAt > LIVE_TTL });
      }

      if (path === '/api/admin/media' && method === 'GET') return send(res, 200, { items: await mediaList() });

      if (path === '/api/admin/media' && method === 'POST') {
        const type = String(req.headers['content-type'] || '').split(';')[0].trim();
        if (!IMAGE_TYPES.has(type) && !VIDEO_TYPES.has(type)) return fail(res, 415, 'Only WebP, JPEG or PNG images, or MP4 / WebM videos.');
        const bytes = await readBody(req, MAX_IMAGE);
        if (!bytes.length) return fail(res, 400, 'Empty upload.');
        // "w…" ids = photos uploaded with the C.P. Jewellers watermark burned in (see src/data/images.js)
        const prefix = url.searchParams.get('wm') === '1' && IMAGE_TYPES.has(type) ? 'w' : 'm';
        const id = `${prefix}${Date.now().toString(36)}${randomBytes(4).toString('hex')}`;
        await mediaPut(id, type, bytes);
        return send(res, 200, { id, url: `/api/media/${id}` });
      }

      const delMatch = path.match(/^\/api\/admin\/media\/([a-z0-9_]+)$/i);
      if (delMatch && method === 'DELETE') { await mediaDelete(delMatch[1]); return send(res, 200, { ok: true }); }

      if (path === '/api/admin/password' && method === 'POST') {
        const { current, next } = await readJson(req);
        const auth = await kvGet('admin_auth');
        if (!auth || !(await verifyPassword(String(current || ''), auth.value.hash))) return fail(res, 401, 'Current password is wrong.');
        if (typeof next !== 'string' || next.length < 8) return fail(res, 400, 'New password must be at least 8 characters.');
        await kvSet('admin_auth', { hash: await hashPassword(next), createdAt: Date.now() });
        return send(res, 200, { ok: true });
      }
    }

    return fail(res, 404, 'Not found');
  } catch (e) {
    console.error('[api]', method, path, e);
    const problem = e.status ? '' : dbProblem(e);
    return fail(res, e.status || (problem ? 503 : 500), e.status ? e.message : problem || 'Server error. Please try again.');
  }
}
