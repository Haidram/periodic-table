/**
 * Renders public/og-image.png (1200×630), the social share card.
 * Run with: node scripts/og-image.ts
 */
import sharp from 'sharp';
import { elements, type Element } from '../src/data/elements.ts';

const COLORS: Record<string, string> = {
  'alkali-metal': '#ee0000',
  'alkaline-earth': '#f5a623',
  transition: '#0070f3',
  'post-transition': '#8f8f8f',
  metalloid: '#7928ca',
  nonmetal: '#16a34a',
  halogen: '#e5b400',
  'noble-gas': '#00b8c4',
  lanthanide: '#ff0080',
  actinide: '#ab570a',
  unknown: '#a1a1a1',
};

const W = 1200;
const H = 630;
const CELL = 54;
const GAP = 6;
const SPACER = 14;
const X0 = (W - (18 * CELL + 17 * GAP)) / 2;
const Y0 = (H - (9 * CELL + 8 * GAP + SPACER)) / 2;

function position(el: Element) {
  if (el.category === 'lanthanide' || (el.category === 'actinide' && el.group === null)) {
    const base = el.period === 6 ? 57 : 89;
    return { row: el.period === 6 ? 9 : 10, col: 3 + (el.number - base) };
  }
  return { row: el.period, col: el.group ?? 3 };
}

/** Mix `pct` of a hex color into white. */
function tint(hex: string, pct: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.round(255 + (v - 255) * pct);
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

const xOf = (col: number) => X0 + (col - 1) * (CELL + GAP);
const yOf = (row: number) => Y0 + (row - 1) * (CELL + GAP) - (row >= 9 ? CELL + GAP - SPACER : 0);

const cells = elements
  .map((el) => {
    const { row, col } = position(el);
    const x = xOf(col);
    const y = yOf(row);
    const c = COLORS[el.category];
    return `
  <g>
    <clipPath id="c${el.number}"><rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="6"/></clipPath>
    <rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="6" fill="${tint(c, 0.1)}" stroke="#ebebeb"/>
    <rect x="${x}" y="${y}" width="${CELL}" height="3" fill="${c}" clip-path="url(#c${el.number})"/>
    <text x="${x + 5}" y="${y + 14}" font-size="9" fill="#4d4d4d" font-family="Consolas, monospace">${el.number}</text>
    <text x="${x + CELL / 2}" y="${y + 38}" font-size="20" font-weight="600" fill="#171717" text-anchor="middle">${el.symbol}</text>
  </g>`;
  })
  .join('');

// Title block sits in the natural gap above the transition metals (cols 3–12, rows 1–3).
const tx = xOf(3) + 8;
const ty = yOf(1);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Geist, Segoe UI, Arial, sans-serif">
  <rect width="${W}" height="${H}" fill="#fafafa"/>
  ${cells}
  <text x="${tx}" y="${ty + 22}" font-size="14" fill="#8f8f8f" font-family="Consolas, monospace" letter-spacing="1">PERIODICTABLEFREE.COM</text>
  <text x="${tx}" y="${ty + 78}" font-size="52" font-weight="700" fill="#171717" letter-spacing="-2">Periodic Table</text>
  <text x="${tx}" y="${ty + 118}" font-size="24" font-weight="600" fill="#171717" letter-spacing="-0.5">of Elements, labeled and interactive</text>
  <text x="${tx}" y="${ty + 152}" font-size="18" fill="#4d4d4d">Names, symbols, atomic mass, charges &amp; electronegativity</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(new URL('../public/og-image.png', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
console.log('Wrote public/og-image.png');
