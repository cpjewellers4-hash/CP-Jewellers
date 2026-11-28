// Database access (server-side only — never imported by browser code).
// Uses Turso when TURSO_DATABASE_URL is set, otherwise a local SQLite file.
import { createClient } from '@libsql/client';
import { mkdirSync } from 'node:fs';

let client = null;
let ready = null;

// Pasted settings often carry stray spaces or quotes — tidy them.
const clean = (v) => String(v || '').trim().replace(/^["']+|["']+$/g, '').trim();
for (const k of ['TURSO_DATABASE_URL', 'TURSO_AUTH_TOKEN', 'SESSION_SECRET']) {
  if (process.env[k] !== undefined) process.env[k] = clean(process.env[k]);
}
// Accept the address under other common names too.
if (!process.env.TURSO_DATABASE_URL) {
  const alt = ['TURSO_URL', 'TURSO_DB_URL', 'TURSO_DATABASE', 'LIBSQL_URL', 'DATABASE_URL'].find((k) => clean(process.env[k]).startsWith('libsql://'));
  if (alt) process.env.TURSO_DATABASE_URL = clean(process.env[alt]);
}
// The shop's own Turso database. Its address is not a secret (the token is,
// and stays in the environment), so use it when only the token was set.
export const DEFAULT_TURSO_URL = 'libsql://cp-jeweller-cpjewellers.aws-ap-south-1.turso.io';
if (!process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN) process.env.TURSO_DATABASE_URL = DEFAULT_TURSO_URL;

export function getClient() {
  if (client) return client;
  const url = process.env.TURSO_DATABASE_URL;
  if (url) {
    client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  } else {
    try { mkdirSync('data', { recursive: true }); } catch { /* read-only fs */ }
    // LOCAL_DB_URL lets tests use a separate file (e.g. file:data/test.db)
    client = createClient({ url: process.env.LOCAL_DB_URL || 'file:data/local.db' });
  }
  return client;
}

export const usingTurso = () => !!process.env.TURSO_DATABASE_URL;

/** Create tables once per process. */
export function migrate() {
  if (!ready) {
    const db = getClient();
    ready = db.batch([
      `CREATE TABLE IF NOT EXISTS kv (
         key TEXT PRIMARY KEY,
         value TEXT NOT NULL,
         updated_at INTEGER NOT NULL
       )`,
      `CREATE TABLE IF NOT EXISTS media (
         id TEXT PRIMARY KEY,
         type TEXT NOT NULL,
         data BLOB NOT NULL,
         size INTEGER NOT NULL,
         created_at INTEGER NOT NULL
       )`,
    ], 'write').catch((e) => { ready = null; throw e; });
  }
  return ready;
}

export async function kvGet(key) {
  await migrate();
  const r = await getClient().execute({ sql: 'SELECT value, updated_at FROM kv WHERE key = ?', args: [key] });
  if (!r.rows.length) return null;
  return { value: JSON.parse(r.rows[0].value), updatedAt: Number(r.rows[0].updated_at) };
}

export async function kvSet(key, value) {
  await migrate();
  const now = Date.now();
  await getClient().execute({
    sql: 'INSERT INTO kv (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at',
    args: [key, JSON.stringify(value), now],
  });
  return now;
}

export async function kvGetMany(keys) {
  await migrate();
  const r = await getClient().execute({ sql: `SELECT key, value, updated_at FROM kv WHERE key IN (${keys.map(() => '?').join(',')})`, args: keys });
  const out = {};
  for (const row of r.rows) out[row.key] = { value: JSON.parse(row.value), updatedAt: Number(row.updated_at) };
  return out;
}

export async function mediaPut(id, type, bytes) {
  await migrate();
  await getClient().execute({ sql: 'INSERT INTO media (id, type, data, size, created_at) VALUES (?, ?, ?, ?, ?)', args: [id, type, bytes, bytes.byteLength, Date.now()] });
}

export async function mediaGet(id) {
  await migrate();
  const r = await getClient().execute({ sql: 'SELECT type, data FROM media WHERE id = ?', args: [id] });
  if (!r.rows.length) return null;
  return { type: r.rows[0].type, data: Buffer.from(r.rows[0].data) };
}

export async function mediaList() {
  await migrate();
  const r = await getClient().execute('SELECT id, type, size, created_at FROM media ORDER BY created_at DESC LIMIT 500');
  return r.rows.map((x) => ({ id: x.id, type: x.type, size: Number(x.size), createdAt: Number(x.created_at) }));
}

export async function mediaDelete(id) {
  await migrate();
  await getClient().execute({ sql: 'DELETE FROM media WHERE id = ?', args: [id] });
}
