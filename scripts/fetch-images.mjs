// Downloads curated Unsplash photographs (Unsplash License) and writes
// optimized WebP renditions + a manifest with intrinsic dimensions.
// To replace an asset: change its photo id below (or drop your own file in
// public/images/<key>-{800,1600}.webp) and re-run `npm run images`.
import sharp from 'sharp';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const IMAGES = {
  heroModel: '1599459183200-59c7687a0275',
  editorialModel: '1601821765780-754fa98637c1',
  ringStack: '1543294001-f7cd5d7fb516',
  hoopsStone: '1617038220319-276d3cfab638',
  goldPendant: '1599643478518-a784e5dc4c8f',
  intentionModel: '1611652022419-a9419f74343d',
  neckLayers: '1610694955371-d4a3e0ce4b52',
  ringsStone: '1608042314453-ae338d80c427',
  hoopModel: '1600721391776-b5cd0e0048f9',
  earringsBook: '1603974372039-adc49044b6bd',
  hoopsBlur: '1617038260897-41a1f14a8ca0',
  ringsBox: '1584302179602-e4c3d3fd629d',
  ringTray: '1631982690223-8aa4be0a2497',
  stillLife: '1576053139778-7e32f2ae3cfd',
  handsBracelet: '1596944924616-7b38e7cfac36',
  pendantModel: '1620656798579-1984d9e87df7',
  layeredOlive: '1590548784585-643d2b9f2925',
  shirtModel: '1611085583191-a3b181a88401',
  handsRings: '1633934542430-0905ccb5f050',
  solitaire: '1605100804763-247f67b3557e',
  diamondPendant: '1589128777073-263566ae5e4d',
  cushionPendant: '1598560917505-59a3ad559071',
  goldBracelet: '1602173574767-37ac01994b2a',
  tennisBracelet: '1619119069152-a2b331eb392a',
  dropEarrings: '1629224316810-9d8805b95e76',
  sapphireRing: '1603561591411-07134e71a2a9',
  goldBands: '1622398925373-3f91b1e275f5',
  roseRing: '1611955167811-4711904bb9f8',
  layeredChains: '1635767798638-3e25273a8236',
  diamondStuds: '1626784215021-2e39ccf971cd',
  heartNecklace: '1588444837495-c6cfeb53f32d',
  roseBracelet: '1611591437281-460bfbe1220a',
  bangles: '1611107683227-e9060eccd846',
  pearlNecklace: '1515562141207-7a88fb7ce338',
  stackRing: '1588909006332-2e30f95291bc',
  portrait: '1531746020798-e6953c6e8e04',
};

await mkdir('public/images', { recursive: true });
// keep the store's product photos (added by import-catalog.mjs)
const old = JSON.parse(await readFile('src/data/imageManifest.json', 'utf8').catch(() => '{}'));
const manifest = Object.fromEntries(Object.entries(old).filter(([, v]) => v.f));
await Promise.all(Object.entries(IMAGES).map(async ([key, id]) => {
  const res = await fetch(`https://images.unsplash.com/photo-${id}?w=1800&q=85`);
  if (!res.ok) throw new Error(`${key}: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const meta = await sharp(buf).metadata();
  for (const w of [800, 1600]) {
    await sharp(buf).resize({ width: w, withoutEnlargement: true }).webp({ quality: w === 800 ? 72 : 78 }).toFile(`public/images/${key}-${w}.webp`);
  }
  manifest[key] = { w: meta.width, h: meta.height, id };
  console.log('✓', key);
}));
await writeFile('src/data/imageManifest.json', JSON.stringify(manifest, null, 2));
