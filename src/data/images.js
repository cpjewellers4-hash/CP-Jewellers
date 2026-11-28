import manifest from './imageManifest.json';

// 1×1 warm-beige placeholder for missing/unknown images (never crash the page).
const PLACEHOLDER = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 5"%3E%3Crect width="4" height="5" fill="%23E9DFD4"/%3E%3C/svg%3E';

export const isSiteImage = (ref) => typeof ref === 'string' && !!manifest[ref];
export const SITE_IMAGE_KEYS = Object.keys(manifest);

/**
 * Responsive image props for an image reference:
 *  - a built-in photo key (e.g. "roseRing")      → /images/<key>-800|1600.webp
 *  - "media:<id>" (uploaded in the admin)         → /api/media/<id>
 *  - a full https:// link
 */
export function img(ref) {
  if (typeof ref === 'string' && manifest[ref]) {
    const m = manifest[ref];
    return {
      src: `/images/${ref}-1600.webp`,
      srcSet: `/images/${ref}-800.webp 800w, /images/${ref}-1600.webp 1600w`,
      width: m.w,
      height: m.h,
    };
  }
  if (typeof ref === 'string' && ref.startsWith('media:')) {
    return { src: `/api/media/${encodeURIComponent(ref.slice(6))}`, srcSet: undefined, width: undefined, height: undefined };
  }
  if (typeof ref === 'string' && /^https?:\/\//i.test(ref)) {
    return { src: ref, srcSet: undefined, width: undefined, height: undefined };
  }
  return { src: PLACEHOLDER, srcSet: undefined, width: 4, height: 5 };
}

/** Small thumbnail URL for admin pickers. */
export const thumb = (ref) => (isSiteImage(ref) ? `/images/${ref}-800.webp` : img(ref).src);
