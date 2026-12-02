// The C.P. Jewellers watermark that gets burned into product photos.
// Pure JS (no imports) so both the build script (Node + sharp) and the admin
// (browser canvas, for new uploads) draw exactly the same mark.

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * SVG overlay (same size as the photo) with:
 *  - a faint diagonal "C.P. JEWELLERS" pattern over the whole photo (survives cropping)
 *  (no centre logo — the pattern alone keeps the piece itself clear)
 */
export function watermarkSvg(w, h, { name = 'C.P. JEWELLERS' } = {}) {
  const s = Math.min(w, h);
  const cx = w / 2;
  const cy = h / 2;
  const serif = "Georgia, 'Times New Roman', 'Noto Serif', serif";

  // pattern
  const pf = Math.max(9, Math.round(s * 0.026)); // pattern font size
  const tw = Math.round(pf * name.length * 0.95); // tile width ≈ text width + gap
  const th = Math.round(pf * 5.2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
  <pattern id="p" width="${tw}" height="${th}" patternUnits="userSpaceOnUse" patternTransform="rotate(-28 ${cx} ${cy})">
    <text x="0" y="${th * 0.35}" font-family="${serif}" font-size="${pf}" letter-spacing="${pf * 0.25}" fill="#fff" fill-opacity=".2" stroke="#000" stroke-opacity=".07" stroke-width="${Math.max(0.6, pf * 0.05)}">${esc(name)}</text>
    <text x="${-tw / 2}" y="${th * 0.85}" font-family="${serif}" font-size="${pf}" letter-spacing="${pf * 0.25}" fill="#fff" fill-opacity=".2" stroke="#000" stroke-opacity=".07" stroke-width="${Math.max(0.6, pf * 0.05)}">${esc(name)}</text>
    <text x="${tw / 2}" y="${th * 0.85}" font-family="${serif}" font-size="${pf}" letter-spacing="${pf * 0.25}" fill="#fff" fill-opacity=".2" stroke="#000" stroke-opacity=".07" stroke-width="${Math.max(0.6, pf * 0.05)}">${esc(name)}</text>
  </pattern>
</defs>
<rect width="${w}" height="${h}" fill="url(#p)"/>
</svg>`;
}
