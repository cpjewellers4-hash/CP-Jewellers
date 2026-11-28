// Admin authentication: scrypt password hash + HMAC-signed session cookie.
import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { kvGet, kvSet } from './db.js';

const scrypt = promisify(scryptCb);
const COOKIE = 'cp_admin';
const SESSION_DAYS = 7;

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`;
}

export async function verifyPassword(password, stored) {
  const [alg, saltB64, keyB64] = String(stored || '').split('$');
  if (alg !== 'scrypt' || !saltB64 || !keyB64) return false;
  const expected = Buffer.from(keyB64, 'base64');
  const key = await scrypt(password, Buffer.from(saltB64, 'base64'), expected.length);
  return timingSafeEqual(key, expected);
}

/** Signing secret: SESSION_SECRET env, else one generated and kept in the DB. */
async function secret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  const row = await kvGet('session_secret');
  if (row?.value) return row.value;
  const s = randomBytes(32).toString('hex');
  await kvSet('session_secret', s);
  return s;
}

const b64url = (buf) => Buffer.from(buf).toString('base64url');

export async function createSession() {
  const payload = { exp: Date.now() + SESSION_DAYS * 864e5, n: randomBytes(8).toString('hex') };
  const body = b64url(JSON.stringify(payload));
  const sig = b64url(createHmac('sha256', await secret()).update(body).digest());
  return `${body}.${sig}`;
}

export async function verifySession(token) {
  if (!token || !token.includes('.')) return false;
  const [body, sig] = token.split('.');
  const expected = b64url(createHmac('sha256', await secret()).update(body).digest());
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(body, 'base64url').toString());
    return typeof exp === 'number' && exp > Date.now();
  } catch { return false; }
}

export function readCookie(req, name = COOKIE) {
  const header = req.headers.cookie || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

export function sessionCookie(token, req) {
  const secure = (req.headers['x-forwarded-proto'] || '').includes('https') || process.env.NODE_ENV === 'production';
  const attrs = [`${COOKIE}=${encodeURIComponent(token)}`, 'Path=/', 'HttpOnly', 'SameSite=Strict', `Max-Age=${SESSION_DAYS * 86400}`];
  if (secure) attrs.push('Secure');
  return attrs.join('; ');
}

export const clearCookie = () => `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`;

export async function isAuthed(req) {
  return verifySession(readCookie(req));
}
