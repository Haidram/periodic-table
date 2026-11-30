import { elements, type Category, type Element } from '../data/elements';
import { density, measureText, ppm, sup, temp } from './units';

export { elements };
export type { Category, Element };

export const SITE = {
  name: 'Periodic Table',
  domain: 'periodictablefree.com',
  url: 'https://periodictablefree.com',
  /** Public contact address shown on the Contact, Privacy and Terms pages. */
  email: 'hello@periodictablefree.com',
  homeTitle: 'Periodic Table of Elements: Labeled, With Names & Charges',
  description:
    'Free interactive periodic table of elements with names, symbols, atomic mass, charges, electronegativity and groups. Metals and nonmetals color-coded.',
  imageAlt:
    'Labeled periodic table of elements showing all 118 element symbols and atomic numbers, color-coded by group: metals, metalloids and nonmetals.',
};

export const CATEGORIES: Record<Category, { label: string; color: string }> = {
  'alkali-metal': { label: 'Alkali metal', color: '#ee0000' },
  'alkaline-earth': { label: 'Alkaline earth metal', color: '#f5a623' },
  transition: { label: 'Transition metal', color: '#0070f3' },
  'post-transition': { label: 'Post-transition metal', color: '#8f8f8f' },
  metalloid: { label: 'Metalloid', color: '#7928ca' },
  nonmetal: { label: 'Reactive nonmetal', color: '#16a34a' },
  halogen: { label: 'Halogen', color: '#e5b400' },
  'noble-gas': { label: 'Noble gas', color: '#00b8c4' },
  lanthanide: { label: 'Lanthanide', color: '#ff0080' },
  actinide: { label: 'Actinide', color: '#ab570a' },
  unknown: { label: 'Unknown properties', color: '#a1a1a1' },
};

/** Prefix a root-relative path with the deploy base (e.g. "/periodic-table" on GitHub Pages). */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (path: string) => (path === '/' ? BASE || '/' : BASE + path);

export const slugOf = (el: Pick<Element, 'name'>) => el.name.toLowerCase();

/** Grid placement: main body rows 1–7, f-block rows 9–10 (row 8 is a spacer). */
export function position(el: Element): { row: number; col: number } {
  if (el.category === 'lanthanide' || (el.category === 'actinide' && el.group === null)) {
    const base = el.period === 6 ? 57 : 89;
    return { row: el.period === 6 ? 9 : 10, col: 3 + (el.number - base) };
  }
  return { row: el.period, col: el.group ?? 3 };
}

export function block(el: Element): 's' | 'p' | 'd' | 'f' {
  if (el.group === null) return 'f';
  if (el.group <= 2 || el.number === 2) return 's';
  if (el.group >= 13) return 'p';
  return 'd';
}

export type Rarity = {
  label: string;
  /** 0–1 position on a log scale from ultra-trace to the most abundant. */
  level: number;
};

export function rarity(el: Pick<Element, 'crust'>): Rarity {
  const ppm = el.crust;
  if (!ppm) return { label: 'Synthetic', level: 0 };
  const level = Math.min(1, Math.max(0.02, (Math.log10(ppm) + 10) / (Math.log10(461000) + 10)));
  if (ppm >= 10000) return { label: 'Very abundant', level };
  if (ppm >= 100) return { label: 'Abundant', level };
  if (ppm >= 1) return { label: 'Common', level };
  if (ppm >= 0.01) return { label: 'Scarce', level };
  if (ppm >= 0.0001) return { label: 'Rare', level };
  return { label: 'Ultra-rare', level };
}

export type State = 'solid' | 'liquid' | 'gas' | 'unknown';

/** Physical state at a given temperature (K) and ~1 atm. */
export function stateAt(el: Pick<Element, 'melt' | 'boil'>, kelvin: number): State {
  const { melt, boil } = el;
  if (boil !== null && kelvin >= boil) return 'gas';
  if (melt !== null) return kelvin >= melt ? 'liquid' : 'solid';
  // Helium: no melting point at 1 atm, stays liquid down to absolute zero.
  if (boil !== null) return 'liquid';
  return 'unknown';
}

const num = new Intl.NumberFormat('en-GB', { maximumSignificantDigits: 4 });

// Plain-text (UK) formatters, used for meta descriptions and other non-visual text.
export const formatDensity = (d: number | null) => measureText(density(d, 'uk'));
export const formatTemp = (k: number | null) => measureText(temp(k, 'uk'));
export const formatPpm = (p: number) => measureText(ppm(p));

export const formatMass = (m: number) => (Number.isInteger(m) ? `[${m}]` : num.format(m));

/** Superscript electron-configuration exponents: "[Ar] 3d6 4s2" -> "[Ar] 3d⁶ 4s²". */
export function prettyConfig(cfg: string): string {
  return cfg.replace(/([spdf])(\d+)/g, (_, orb: string, n: string) => orb + sup(n));
}
