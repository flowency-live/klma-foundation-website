/**
 * Draws public/map.svg: the venues on bndy, as a halftone map. A bigger dot
 * means more venues in that square. Reads bndy's public venue list.
 *
 * Run by hand (`npm run map`) and commit the result. It is not in the build,
 * so a slow API can never stop a deploy.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const API = 'https://api.bndy.co.uk/api/venues/list';
const INK = '#FFD60A';
const CELL = 0.105; // degrees of latitude
const SQUASH = Math.cos((54.5 * Math.PI) / 180);
const WEST = -8.8;
const NORTH = 59.6;
const SOUTH = 49.8;
const EAST = 2;
const UNIT = 10;

const cells = new Map();
let total = 0;
for (let offset = 0, more = true; more; offset += 500) {
  const response = await fetch(`${API}?limit=500&offset=${offset}`);
  if (!response.ok) throw new Error(`Venue list answered ${response.status}`);
  const { venues, pagination } = await response.json();
  more = pagination.hasMore;
  for (const { latitude: lat, longitude: lng } of venues) {
    if (typeof lat !== 'number' || typeof lng !== 'number') continue;
    if (lat < SOUTH || lat > NORTH || lng < WEST || lng > EAST) continue;
    const key = `${Math.floor(((lng - WEST) * SQUASH) / CELL)},${Math.floor((NORTH - lat) / CELL)}`;
    cells.set(key, (cells.get(key) ?? 0) + 1);
    total += 1;
  }
}

// Venues in a square, up to and including the first number: the dot's width.
const SIZES = [
  [1, 3],
  [3, 4.6],
  [8, 6.4],
  [20, 8.2],
  [Infinity, 9.8],
];
const paths = SIZES.map(() => '');
const keys = [...cells].map(([key, n]) => [...key.split(',').map(Number), n]);
const left = Math.min(...keys.map(([x]) => x));
const top = Math.min(...keys.map(([, y]) => y));
const wide = Math.max(...keys.map(([x]) => x)) - left + 1;
const tall = Math.max(...keys.map(([, y]) => y)) - top + 1;
for (const [x, y, n] of keys.sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
  paths[SIZES.findIndex(([max]) => n <= max)] +=
    `M${(x - left) * UNIT + UNIT / 2} ${(y - top) * UNIT + UNIT / 2}h0`;
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${wide * UNIT} ${tall * UNIT}" fill="none" stroke="${INK}" stroke-linecap="round">${paths
  .map((d, i) => `<path stroke-width="${SIZES[i][1]}" d="${d}"/>`)
  .join('')}</svg>\n`;
writeFileSync(fileURLToPath(new URL('../public/map.svg', import.meta.url)), svg);
console.log(
  `${total} venues, ${cells.size} dots, ${wide * UNIT}x${tall * UNIT}, ${svg.length} bytes`,
);
