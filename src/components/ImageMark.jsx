import { STORE } from '../data/store';
import { isMarked } from '../data/images';
import { watermarkSvg } from '../data/watermark';

const tileCache = new Map();
/** Same diagonal pattern as the burned-in watermark, as a repeating CSS tile (solid white letters). */
function tileUrl(name) {
  if (!tileCache.has(name)) tileCache.set(name, `url("data:image/svg+xml,${encodeURIComponent(watermarkSvg(600, 600, { name, solid: true }))}")`);
  return tileCache.get(name);
}

/**
 * Layer over a product photo (inside its `position: relative` box).
 *
 * Photos with the watermark burned in (`photos` all pass isMarked) get only an
 * invisible guard that catches long-press / right-click, so "Save image" grabs
 * nothing useful. Others (e.g. pasted links) also get the diagonal
 * C.P. Jewellers pattern drawn on top. Clicks still reach a surrounding link;
 * `passThrough` lets every pointer event through (TV).
 */
export default function ImageMark({ photos = [], store = STORE, passThrough = false, className = '' }) {
  const baked = photos.length > 0 && photos.filter(Boolean).every(isMarked);
  const name = store?.wordmark || String(store?.name || 'C.P. Jewellers').toUpperCase();
  return (
    <div
      aria-hidden="true"
      data-mark
      onContextMenu={passThrough ? undefined : (e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      className={`absolute inset-0 z-[1] select-none overflow-hidden [-webkit-touch-callout:none] ${passThrough ? 'pointer-events-none' : ''} ${className}`}
      // difference blend: the white letters turn dark over light photos and light over dark ones
      style={baked ? undefined : { backgroundImage: tileUrl(name), backgroundSize: 'min(600px, 100%) auto', mixBlendMode: 'difference', opacity: 0.22 }}
    />
  );
}
