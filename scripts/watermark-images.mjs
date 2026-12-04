// Burns the C.P. Jewellers watermark into every built-in site photo:
//   public/images/<key>-800.webp  →  public/images/<key>-wm-800.webp   (and -1600)
// Product photos on the site and TV use the -wm copies. Run after adding or
// replacing site photos:  npm run watermark   (or: node scripts/watermark-images.mjs [key …] [--preview])
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { watermarkSvg } from '../src/data/watermark.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'public', 'images');
const manifest = JSON.parse(await readFile(path.join(root, 'src', 'data', 'imageManifest.json'), 'utf8'));

const args = process.argv.slice(2);
const preview = args.includes('--preview');
const keys = args.filter((a) => !a.startsWith('--'));
// store product photos (entries with `f`) are watermarked by import-catalog.mjs
const list = keys.length ? keys : Object.keys(manifest).filter((k) => !manifest[k].f);

for (const key of list) {
  for (const size of [800, 1600]) {
    const src = path.join(dir, `${key}-${size}.webp`);
    const input = sharp(src);
    const { width, height } = await input.metadata();
    const svg = Buffer.from(watermarkSvg(width, height));
    const out = input.composite([{ input: svg, top: 0, left: 0 }]);
    if (preview) {
      await out.clone().jpeg({ quality: 82 }).toFile(path.join(root, `wm-preview-${key}-${size}.jpg`));
    } else {
      await writeFile(path.join(dir, `${key}-wm-${size}.webp`), await out.webp({ quality: 80 }).toBuffer());
    }
  }
  console.log('marked', key);
}
