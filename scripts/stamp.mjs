// Burns the adaptive C.P. Jewellers watermark into a photo (Node + sharp).
// Dark letters over light parts of the photo, light letters over dark parts.
import sharp from 'sharp';
import { watermarkSvg, applyAdaptiveMark } from '../src/data/watermark.js';

/** Returns a sharp instance of `input` (buffer/path) with the mark burned in. */
export async function stamp(input) {
  const { data, info } = await sharp(input).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  // softened brightness so each letter takes one colour, not a speckle
  const lum = await sharp(data, { raw: info }).greyscale().blur(Math.max(3, Math.min(width, height) / 60)).raw().toBuffer();
  const mask = await sharp(Buffer.from(watermarkSvg(width, height, { solid: true }))).resize(width, height).ensureAlpha().extractChannel(3).raw().toBuffer();
  applyAdaptiveMark(data, 3, width, height, mask, (x, y) => lum[y * width + x]);
  return sharp(data, { raw: { width, height, channels: 3 } });
}
