import { applyAdaptiveMark, watermarkSvg } from '../data/watermark';
import { STORE } from '../data/store';
// Browser-side client for the admin API (session cookie is httpOnly).

async function request(method, url, body, headers = {}) {
  const init = { method, credentials: 'same-origin', headers: { ...headers } };
  if (body !== undefined) {
    if (body instanceof Blob) init.body = body;
    else { init.body = JSON.stringify(body); init.headers['Content-Type'] = 'application/json'; }
  }
  let res;
  try { res = await fetch(url, init); } catch { throw new Error('Cannot reach the server. Check your internet connection.'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Request failed (${res.status})`), { status: res.status });
  return data;
}

export const api = {
  session: () => request('GET', '/api/admin/session'),
  setup: (password) => request('POST', '/api/admin/setup', { password }),
  login: (password) => request('POST', '/api/admin/login', { password }),
  logout: () => request('POST', '/api/admin/logout'),
  content: () => request('GET', '/api/content'),
  saveDoc: (name, value, baseVersion) => request('PUT', `/api/admin/doc/${name}`, { value, baseVersion }),
  liveRates: (force = false) => request(force ? 'POST' : 'GET', '/api/admin/rates/live'),
  media: () => request('GET', '/api/admin/media'),
  deleteMedia: (id) => request('DELETE', `/api/admin/media/${id}`),
  changePassword: (current, next) => request('POST', '/api/admin/password', { current, next }),
  uploadVideo: async (file) => {
    if (!['video/mp4', 'video/webm'].includes(file.type)) throw new Error('Please choose an MP4 or WebM video.');
    if (file.size > 4 * 1024 * 1024) throw new Error(`This video is ${(file.size / 1048576).toFixed(1)} MB — keep it under 4 MB (5–10 seconds, 720p). Or paste a video link instead.`);
    return request('POST', '/api/admin/media', file, { 'Content-Type': file.type });
  },
  /** `watermark`: burn the C.P. Jewellers mark into the photo (product photos). */
  uploadImage: async (file, { watermark = false } = {}) => {
    const blob = await resizeImage(file, MAX_SIDE, { watermark });
    const r = await request('POST', `/api/admin/media${watermark ? '?wm=1' : ''}`, blob, { 'Content-Type': blob.type });
    return { ...r, before: file.size, after: blob.size };
  },
};

const TARGET_BYTES = 350 * 1024; // aim for ≈350 KB per photo
const MAX_SIDE = 1920;

const encode = (canvas, type, q) => new Promise((r) => canvas.toBlob(r, type, q));

/**
 * Automatic image compressor for every admin upload: fixes phone rotation,
 * resizes to ≤1920px and encodes WebP (JPEG fallback), lowering quality — and
 * if needed the size — until the photo is ≈350 KB, keeping it sharp on a TV.
 */
export async function resizeImage(file, maxSide = MAX_SIDE, { watermark = false } = {}) {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file (JPG, PNG or WebP).');
  if (file.size > 30 * 1024 * 1024) throw new Error('That image is larger than 30 MB.');
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(file).catch(() => null));
  if (!bitmap) throw new Error('This image could not be read. Try a JPG or PNG.');

  const draw = async (side) => {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    if (watermark) await stampWatermark(ctx, canvas.width, canvas.height);
    return canvas;
  };

  // WebP keeps transparency and is ~30% smaller; fall back to JPEG where unsupported
  let type = 'image/webp';
  let canvas = await draw(maxSide);
  let blob = await encode(canvas, type, 0.82);
  if (!blob || blob.type !== 'image/webp') { type = 'image/jpeg'; blob = await encode(canvas, type, 0.82); }
  if (!blob) { bitmap.close?.(); throw new Error('Could not process this image.'); }

  // step quality down, then size, until it is small enough
  const qualities = [0.76, 0.7, 0.64, 0.58];
  let side = Math.max(canvas.width, canvas.height);
  for (let i = 0; blob.size > TARGET_BYTES && i < 8; i++) {
    const q = qualities[i];
    if (q) blob = (await encode(canvas, type, q)) || blob;
    else { side = Math.round(side * 0.82); canvas = await draw(side); blob = (await encode(canvas, type, 0.7)) || blob; }
  }
  bitmap.close?.();
  if (blob.size > 4 * 1024 * 1024) throw new Error('Image is still too large after compressing.');
  // never upload something bigger than the original (e.g. an already-tiny WebP)
  if (!watermark && file.size < blob.size && file.size <= TARGET_BYTES && ['image/webp', 'image/jpeg'].includes(file.type)) return file;
  return blob;
}

export const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 60);

const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/**
 * Burn the C.P. Jewellers watermark (same design as the site photos) into a
 * canvas: dark letters over light parts of the photo, light letters over dark.
 */
export async function stampWatermark(ctx, w, h) {
  const svg = watermarkSvg(w, h, { name: STORE.wordmark || String(STORE.name || '').toUpperCase() || undefined, solid: true });
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  let mark;
  try {
    mark = new Image();
    mark.src = url;
    await mark.decode();
  } finally {
    URL.revokeObjectURL(url);
  }
  // where the letters are
  const mctx = canvasOf(w, h).getContext('2d');
  mctx.drawImage(mark, 0, 0, w, h);
  const md = mctx.getImageData(0, 0, w, h).data;
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < mask.length; i++) mask[i] = md[i * 4 + 3];
  // softened brightness of the photo, from a small blurred copy
  const k = 8;
  const sw = Math.max(1, Math.round(w / k));
  const sh = Math.max(1, Math.round(h / k));
  const lctx = canvasOf(sw, sh).getContext('2d');
  lctx.filter = 'blur(2px)';
  lctx.drawImage(ctx.canvas, 0, 0, sw, sh);
  const ld = lctx.getImageData(0, 0, sw, sh).data;
  const lumAt = (x, y) => {
    const j = (Math.min(sh - 1, Math.floor((y * sh) / h)) * sw + Math.min(sw - 1, Math.floor((x * sw) / w))) * 4;
    return 0.299 * ld[j] + 0.587 * ld[j + 1] + 0.114 * ld[j + 2];
  };
  const img = ctx.getImageData(0, 0, w, h);
  applyAdaptiveMark(img.data, 4, w, h, mask, lumAt);
  ctx.putImageData(img, 0, 0);
}

/** Re-save an already uploaded photo with the watermark burned in; returns the new media id. */
export async function watermarkMedia(id) {
  const res = await fetch(`/api/media/${encodeURIComponent(id)}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Could not load photo ${id}.`);
  const blob = await res.blob();
  const file = new File([blob], `${id}`, { type: blob.type || 'image/webp' });
  return (await api.uploadImage(file, { watermark: true })).id;
}
