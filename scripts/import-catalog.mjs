// Builds the shop's real catalogue from a folder of numbered product photos
// (1.jpg, 2.jpg, …) as sent from the store:
//   node scripts/import-catalog.mjs <photo-folder>
//
// For every product below it writes a watermarked WebP per photo to
// public/images/p/<key>.webp, registers it in src/data/imageManifest.json
// (entries with `f`) and writes the product list to src/data/catalog.json.
// Numbers in [] are several photos of the same piece (first = main photo).
// Photos left out on purpose: 1 (screen screenshot), 214 (blurred) and the
// lower-resolution repeats of the same shots (161, 163–169, 171–186, 189, 382, 393).
import { readdir, readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { stamp } from './stamp.mjs';

const CATALOG = [
  { category: 'necklaces', groups: [
    { name: 'Long Gold Haar', items: [[14, 15], 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 16, 17, 18, 19, 152, 158, 170],
      text: 'A long gold haar with a statement pendant — made for weddings and festive days.' },
    { name: 'Antique Necklace', items: [13, 160], text: 'Antique-finish necklace with stone work and a rich traditional look.' },
    { name: 'Gold Choker', items: [[153, 154], 155, 156, 157, 159, 150], text: 'A close-fitting gold choker with fine traditional detailing.' },
    { name: 'Gold Necklace', items: [134, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 151, 191, 193, 195, 196, 197, 198, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 215, 216],
      text: 'A gold necklace with a handcrafted centre piece — light enough to wear often.' },
    { name: 'Gold Bib Necklace', items: [149], text: 'A layered gold bib necklace that sits beautifully at the neckline.' },
    { name: 'Stone Necklace', items: [20, 23, 133, 190, 192, 194, 199, 200], text: 'A modern necklace set with sparkling stones.' },
    { name: 'Gold Thushi Necklace', items: [25, 188], text: 'Traditional thushi-style gold bead necklace.' },
    { name: 'Bead Necklace', items: [21, 26, 162, 22, 187, 24], text: 'Coloured beads paired with gold and stone work.' },
  ] },
  { category: 'earrings', groups: [
    { name: 'Gold Earrings', items: [[48, 220], 31, 32, 33, 34, 36, 37, 38, 39, 41, 43, 44, 45, 47, 49, 51, 52, 55, 56, 57, 60, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 122, 219, 343, 344, 347, 348, 349, 350, 351, 352, 353, 354, 355, 356, 357, 358],
      text: 'Handcrafted gold earrings for daily wear and celebrations.' },
    { name: 'Stone Earrings', items: [27, 28, 29, 30, 35, 40, 42, 46, 50, 53, 54, 58, 59, 61, 217, 218, 221, 222],
      text: 'Earrings set with sparkling stones — made to catch the light.' },
  ] },
  { category: 'jhumkas', groups: [
    { name: 'Gold Jhumka', items: [369, 345, 359, 360, 361, 362, 363, 364, 365, 366, 367, 368, 370, 371, 372, 373, 374, 375, 377],
      text: 'Classic gold jhumkas with fine bead work and a graceful swing.' },
  ] },
  { category: 'sui-dhaga', groups: [
    { name: 'Sui Dhaga Earrings', items: [[84, 85], 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 86],
      text: 'Light sui dhaga (thread-through) gold earrings with delicate chain drops.' },
  ] },
  { category: 'tops', groups: [
    { name: 'Gold Tops', items: [108, 106, 109, 110, 111, 113, 114, 115, 118, 119, 120, 121, 334, 335, 337, 338, 339, 340, 341, 342, 346],
      text: 'Small gold tops — easy, everyday studs.' },
    { name: 'Stone Tops', items: [105, 107, 112, 116, 117, 123], text: 'Stone-set tops with a bright sparkle.' },
  ] },
  { category: 'pendants', groups: [
    { name: 'Gold Pendant', items: [386, 227, 228, 229, 231, 232, 233, 236, 238, 239, 240, 241, 242, 243, 244, 245, 246, 249, 385],
      text: 'A handcrafted gold pendant (double pendant) — wear it on a chain or mangalsutra.' },
    { name: 'Stone Pendant', items: [226, 230, 234, 235, 237, 247, 248, 250, 384], text: 'A pendant set with sparkling stones.' },
  ] },
  { category: 'bangles', groups: [
    { name: 'Gold Bangles', items: [[126, 129], [130, 132], 124, 125, 127, 128, 131, 135, 223, 224, 225, 255, 256, 257, 258, 259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282, 283, 284, 285, 286, 287],
      text: 'Gold bangles with handcrafted patterns — wear them as a set or mix them.' },
    { name: 'Gold Plastic Chudi', items: [[378, 379], 251, 252, 253, 254, 376, 380, 381, 383, 387, 388, 389],
      text: 'Traditional chudi with gold work on red, white or green — sold as a pair.' },
  ] },
  { category: 'rings', groups: [
    { name: 'Ladies Ring', items: [307, 288, 289, 290, 291, 292, 293, 294, 295, 296, 297, 298, 299, 300, 301, 302, 303, 304, 305, 306, 308, 309, 311, 390, 391, 392],
      text: 'A ladies ring in gold, many set with stones. Visit the store for sizing.' },
  ] },
  { category: 'bracelets', groups: [
    { name: 'Gold Bracelet', items: [327, 310, 313, 314, 315, 316, 318, 320, 325, 328, 329, 331, 333, 336], text: 'A gold bracelet that is easy to wear every day.' },
    { name: 'Ladies Kada', items: [[330, 332], 317, 321, 322, 324], text: 'A ladies kada in gold with stone or textured detailing.' },
    { name: 'Mangalsutra Bracelet', items: [319, 323, 326], text: 'Black-bead mangalsutra bracelet with a stone-set centre.' },
    { name: 'Kids Bangle', items: [312], text: 'An adjustable gold bangle for little ones.' },
  ] },
];

// Flat-lay necklace shots saved sideways: turn them so the pendant hangs at the bottom.
const ROTATE = {
  ...Object.fromEntries([20, 23, 134, 136, 137, 138, 139, 140, 141, 144, 192, 194, 195, 199, 202, 203, 205].map((n) => [n, 270])),
  ...Object.fromEntries([206, 207, 209, 210, 211, 212, 213, 215].map((n) => [n, 90])),
};

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2];
// optional: folder of white-background versions (<n>.jpg, already upright and resized);
// a photo found there replaces the original
const whiteArg = process.argv.find((a) => a.startsWith('--white='));
const white = whiteArg ? whiteArg.slice(8) : '';
if (!src) { console.error('Usage: node scripts/import-catalog.mjs <photo-folder> [--white=<folder>]'); process.exit(1); }
const whiteFiles = new Set(white ? (await readdir(white)).filter((f) => /^\d+\.jpg$/.test(f)).map((f) => parseInt(f, 10)) : []);

const files = Object.fromEntries((await readdir(src)).filter((f) => /^\d+\.(jpe?g|png|webp)$/i.test(f)).map((f) => [parseInt(f, 10), f]));
const outDir = path.join(root, 'public', 'images', 'p');
await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

const manifestPath = path.join(root, 'src', 'data', 'imageManifest.json');
const manifest = Object.fromEntries(Object.entries(JSON.parse(await readFile(manifestPath, 'utf8'))).filter(([, v]) => !v.f));
const pad = (n) => String(n).padStart(2, '0');
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const seen = new Set();
const catalog = [];

for (const { category, groups } of CATALOG) {
  for (const g of groups) {
    for (const [i, item] of g.items.entries()) {
      const nums = Array.isArray(item) ? item : [item];
      const name = `${g.name} ${pad(i + 1)}`;
      const id = slug(name);
      const images = [];
      for (const [j, n] of nums.entries()) {
        if (seen.has(n)) throw new Error(`photo ${n} used twice`);
        seen.add(n);
        if (!files[n]) throw new Error(`photo ${n} not found`);
        const key = j ? `${id}-${j + 1}` : id;
        let base;
        if (whiteFiles.has(n)) base = await sharp(path.join(white, `${n}.jpg`)).toBuffer();
        else {
          base = await sharp(path.join(src, files[n])).rotate().toBuffer();
          if (ROTATE[n]) base = await sharp(base).rotate(ROTATE[n]).toBuffer();
        }
        const buf = await sharp(base).resize({ width: 1000, height: 1600, fit: 'inside', withoutEnlargement: true }).toBuffer();
        const { width, height } = await sharp(buf).metadata();
        const out = await (await stamp(buf)).webp({ quality: 74 }).toBuffer();
        await writeFile(path.join(outDir, `${key}.webp`), out);
        // v = content hash: the site links /images/p/<key>.webp?v=… so a changed photo is never served from an old cache
        manifest[key] = { w: width, h: height, f: `p/${key}.webp`, v: createHash('sha1').update(out).digest('hex').slice(0, 8), src: n };
        images.push(key);
      }
      catalog.push({ id, name, category, images, alt: `${name} — ${g.name.toLowerCase()} from C.P. Jewellers`, description: g.text });
    }
  }
  console.log('✓', category, catalog.filter((p) => p.category === category).length);
}

await writeFile(manifestPath, JSON.stringify(manifest, null, 2));
await writeFile(path.join(root, 'src', 'data', 'catalog.json'), JSON.stringify(catalog, null, 1));
console.log(`${catalog.length} products, ${seen.size} photos`);
