// The C.P. Jewellers watermark that gets burned into product photos.
// Pure JS (no imports) so both the build script (Node + sharp) and the admin
// (browser canvas, for new uploads) draw exactly the same mark.
//
// The mark adapts to the photo underneath: over light areas (white cards,
// silver) the letters are dark, over dark areas (black velvet, shadows) they
// are light — so it never blends into the background.

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Diagonal "C.P. JEWELLERS" pattern over the whole photo (survives cropping).
 * `solid: true` draws fully opaque white letters — used as a mask for the
 * adaptive mark. Without it: a faint white mark with a thin dark outline (CSS
 * overlay for photos that are not burned in).
 */
export function watermarkSvg(w, h, { name = 'C.P. JEWELLERS', solid = false } = {}) {
  const s = Math.min(w, h);
  const cx = w / 2;
  const cy = h / 2;
  const serif = "Georgia, 'Times New Roman', 'Noto Serif', serif";

  const pf = Math.max(9, Math.round(s * 0.026)); // pattern font size
  // the name is ≈ 0.87 × font size per letter (with its letter spacing); leave a
  // wide gap after each one and between rows so the mark stays light and sparse
  const textW = pf * name.length * 0.87;
  const tw = Math.round(textW + pf * 9); // tile width = name + ~9 letters of space
  const th = Math.round(pf * 11); // row pitch (two staggered rows per tile)
  const paint = solid
    ? 'fill="#fff"'
    : `fill="#fff" fill-opacity=".2" stroke="#000" stroke-opacity=".07" stroke-width="${Math.max(0.6, pf * 0.05)}"`;
  const text = (x, y) => `<text x="${x}" y="${y}" font-family="${serif}" font-size="${pf}" letter-spacing="${pf * 0.25}" ${paint}>${esc(name)}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
  <pattern id="p" width="${tw}" height="${th}" patternUnits="userSpaceOnUse" patternTransform="rotate(-28 ${cx} ${cy})">
    ${text(0, th * 0.35)}
    ${text(-tw / 2, th * 0.85)}
    ${text(tw / 2, th * 0.85)}
  </pattern>
</defs>
<rect width="${w}" height="${h}" fill="url(#p)"/>
</svg>`;
}

/** Ink and strength of the mark over a spot of brightness `lum` (0–255). */
function tone(lum) {
  // smooth hand-over between light and dark ink around mid-grey (no hard edges)
  const t = Math.min(1, Math.max(0, (lum - 105) / 60)); // 0 = dark spot, 1 = light spot
  return { ink: 255 * (1 - t), alpha: 0.26 - 0.1 * t }; // white at 26% over dark, black at 16% over light
}

/**
 * Burn the adaptive mark into raw pixels (in place).
 *  data     – Uint8 pixels, `channels` per pixel (3 = RGB, 4 = RGBA)
 *  mask     – Uint8 coverage of the letters, one byte per pixel (0–255)
 *  lumAt    – (x, y) → softened brightness of the photo around that pixel
 */
export function applyAdaptiveMark(data, channels, width, height, mask, lumAt) {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const m = mask[i];
      if (!m) continue;
      const { ink, alpha } = tone(lumAt(x, y));
      const a = (m / 255) * alpha;
      const p = i * channels;
      data[p] = data[p] + (ink - data[p]) * a;
      data[p + 1] = data[p + 1] + (ink - data[p + 1]) * a;
      data[p + 2] = data[p + 2] + (ink - data[p + 2]) * a;
    }
  }
  return data;
}
