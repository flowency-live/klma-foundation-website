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

const LIME = '#c6ff1a';
const BLUE = '#1a2b9e'; // Deep cobalt, matching --secondary in index.css.
const INK = '#0e0e10';
const PAPER = '#f5f5f5';

const FONTS =
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,800&family=Space+Mono:wght@400;700&display=block';

/** The 1200×630 card that shows up in Slack, WhatsApp, LinkedIn and X. */
const ogHtml = `<!doctype html>
<html><head><meta charset="utf-8"><link rel="stylesheet" href="${FONTS}">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    width: 1200px; height: 630px; background: ${INK}; color: ${PAPER};
    font-family: 'Space Mono', monospace; overflow: hidden; position: relative;
    background-image:
      linear-gradient(rgba(245,245,245,.07) 1px, transparent 1px),
      linear-gradient(90deg, rgba(245,245,245,.07) 1px, transparent 1px);
    background-size: 42px 42px;
  }
  .frame { position: absolute; inset: 40px; border: 2px solid ${PAPER}; padding: 44px 48px;
           display: flex; flex-direction: column; justify-content: space-between; }
  .top { display: flex; align-items: center; justify-content: space-between; }
  .mark { display: flex; align-items: center; gap: 14px; }
  .mark .box { width: 46px; height: 46px; border: 3px solid ${PAPER}; display: grid;
               place-items: center; font-family: 'Bricolage Grotesque', sans-serif;
               font-weight: 800; font-size: 30px; line-height: 1; }
  .mark .name { font-size: 13px; font-weight: 700; letter-spacing: .16em; line-height: 1.15; }
  .kicker { font-size: 13px; letter-spacing: .18em; text-transform: uppercase; color: ${LIME}; }
  .middle .kicker { display: block; margin-bottom: 18px; }
  h1 { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 118px;
       line-height: .9; letter-spacing: .01em; }
  h1 .hit { color: ${LIME}; position: relative; display: inline-block; }
  h1 .hit::after { content: ''; position: absolute; left: .04em; right: -.02em; bottom: -.03em;
                   height: .07em; background: ${LIME}; transform: rotate(-2.2deg);
                   transform-origin: left center; }
  .bottom { display: flex; align-items: flex-end; justify-content: space-between; gap: 40px; }
  .blurb { font-size: 18px; line-height: 1.45; max-width: 640px; }
  .stamp { width: 118px; height: 118px; flex: none; border: 2px solid ${LIME}; color: ${LIME};
           display: grid; place-items: center; text-align: center; font-size: 12px;
           font-weight: 700; letter-spacing: .12em; line-height: 1.3; transform: rotate(-7deg); }
  .rule { height: 10px; background: ${BLUE}; margin: 30px 0 0; }
</style></head>
<body>
  <div class="frame">
    <div class="top">
      <div class="mark"><span class="box">K</span><span class="name">KLMA<br>FOUNDATION</span></div>
      <span class="kicker">Forming 2026</span>
    </div>
    <div class="middle">
      <span class="kicker">A foundation for what comes next</span>
      <h1>Keep <span class="hit">LIVE</span><br>Music <span class="hit">ALIVE.</span></h1>
      <div class="rule"></div>
    </div>
    <div class="bottom">
      <p class="blurb">Pubs, clubs, social clubs and back rooms, where bands play to thirty
        people on a Tuesday. Those rooms are closing. We're here to keep them open.</p>
      <div class="stamp">NOT<br>FOR<br>PROFIT</div>
    </div>
  </div>
</body></html>`;

/** Square app icon. Lime ground so it survives a dark browser tab or home screen. */
const iconHtml = (size) => `<!doctype html>
<html><head><meta charset="utf-8"><link rel="stylesheet" href="${FONTS}">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { width: ${size}px; height: ${size}px; background: ${LIME}; display: grid;
         place-items: center; overflow: hidden; }
  span { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; color: ${INK};
         font-size: ${Math.round(size * 0.72)}px; line-height: 1;
         transform: translateY(${Math.round(size * 0.015)}px); }
</style></head><body><span>K</span></body></html>`;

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
