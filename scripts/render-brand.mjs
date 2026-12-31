/**
 * Renders the brand images: og.png, the PNG icons and favicon.ico.
 *
 * These are committed to public/ and are NOT part of `npm run build`. They
 * change when the identity changes, not when the site rebuilds. Keeping them
 * out of the build means CI needs no browser and deploys stay fast.
 *
 * Run it after editing the palette, the strapline or the mark:
 *
 *   npm i -D playwright && npx playwright install chromium
 *   npm run brand
 *
 * Then commit whatever changed under public/.
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
mkdirSync(publicDir, { recursive: true });

const YELLOW = '#ffd60a';
const INK = '#0b0b0b';
const data = (file, type) =>
  `data:${type};base64,${readFileSync(path.join(publicDir, file)).toString('base64')}`;

const BASE = `
  @font-face { font-family: Archivo; font-weight: 400 700; src: url(${data('fonts/archivo-400-700.woff2', 'font/woff2')}); }
  * { margin: 0; box-sizing: border-box; }
  body { background: ${INK}; color: #fff; font-family: Archivo; font-weight: 700; overflow: hidden; }
  .stamp { display: grid; justify-items: center; width: max-content; border: .11em solid ${YELLOW};
           border-radius: .22em; outline: .035em solid ${YELLOW}; outline-offset: -.23em;
           line-height: 1.02; letter-spacing: -.035em; white-space: nowrap; }
  b { color: ${YELLOW}; }`;

/** The 1200x630 card that WhatsApp, Facebook and LinkedIn show for a link. */
const ogHtml = `<!doctype html><meta charset="utf-8"><style>${BASE}
  img { position: absolute; right: 64px; top: 30px; height: 570px; }
  .stamp { position: absolute; left: 60px; top: 150px; font-size: 96px; padding: .3em .42em .34em; rotate: -5deg; }
  p { position: absolute; left: 64px; bottom: 56px; font-size: 38px; letter-spacing: -.02em; }
</style><img src="${data('map.svg', 'image/svg+xml')}">
<div class="stamp"><span>Keep <b>LIVE</b></span><span>Music <b>ALIVE</b></span></div>
<p>Keeping Live Music Alive CIC</p>`;

/** The square icon: a stamped K. */
const iconHtml = (size) => `<!doctype html><meta charset="utf-8"><style>${BASE}
  body { width: ${size}px; height: ${size}px; display: grid; place-items: center; }
  .k { display: grid; place-items: center; width: 74%; height: 74%; border: ${size * 0.07}px solid ${YELLOW};
       border-radius: 19%; color: ${YELLOW}; font-size: ${size * 0.56}px; line-height: 1; rotate: -5deg; }
</style><span class="k">K</span>`;

const { chromium } = await import('playwright').catch(() => {
  console.error(
    'This script needs Playwright:\n  npm i -D playwright && npx playwright install chromium',
  );
  process.exit(1);
});

// Set CHROMIUM_PATH if you already have a Chromium and would rather not have
// Playwright download its own (CI images, corporate machines, this container).
const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
);

async function shoot(html, width, height, file) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(publicDir, file), type: 'png' });
  await page.close();
  console.log(`  ${file}  ${width}×${height}`);
}

console.log('Rendering brand assets…');
await shoot(ogHtml, 1200, 630, 'og.png');
await shoot(iconHtml(512), 512, 512, 'icon-512.png');
await shoot(iconHtml(192), 192, 192, 'icon-192.png');
await shoot(iconHtml(180), 180, 180, 'apple-touch-icon.png');
await shoot(iconHtml(32), 32, 32, 'favicon-32.png');
await browser.close();

// A modern .ico is just a PNG in a 22-byte container. No image library needed.
const png = readFileSync(path.join(publicDir, 'favicon-32.png'));
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(1, 4); // one image
header.writeUInt8(32, 6); // width
header.writeUInt8(32, 7); // height
header.writeUInt8(0, 8); // palette colours (0 = truecolour)
header.writeUInt8(0, 9); // reserved
header.writeUInt16LE(1, 10); // colour planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(png.length, 14);
header.writeUInt32LE(22, 18); // offset to image data
writeFileSync(path.join(publicDir, 'favicon.ico'), Buffer.concat([header, png]));
console.log('  favicon.ico  32×32');

console.log('Done. Commit whatever changed under public/.');
