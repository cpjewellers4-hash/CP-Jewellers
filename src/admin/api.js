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
  uploadImage: async (file) => {
    const blob = await resizeImage(file);
    return request('POST', '/api/admin/media', blob, { 'Content-Type': blob.type });
  },
};

/** Resize to ≤1920px on the long side and encode as WebP (JPEG fallback). */
export async function resizeImage(file, maxSide = 1920) {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file (JPG, PNG or WebP).');
  if (file.size > 25 * 1024 * 1024) throw new Error('That image is larger than 25 MB.');
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error('This image could not be read. Try a JPG or PNG.');
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  let blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.85));
  if (!blob || blob.type !== 'image/webp') blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.86));
  if (!blob) throw new Error('Could not process this image.');
  if (blob.size > 4 * 1024 * 1024) throw new Error('Image is still too large after resizing.');
  return blob;
}

export const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 60);
