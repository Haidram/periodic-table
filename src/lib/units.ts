/**
 * UK vs US English: spelling and units of measure.
 *
 * UK (default): metric, g/cm³ and °C, British spellings (aluminium, caesium).
 * US: US customary, lb/ft³ and °F, American spellings (aluminum, cesium).
 *
 * Server-rendered markup prints both variants side by side (`.u-uk` / `.u-us`)
 * and CSS hides one based on `<html data-units>`, so switching never flashes.
 * Client-rendered text (the table inspector) calls these helpers directly.
 */

export type Units = 'uk' | 'us';
export const UNITS: Units[] = ['uk', 'us'];

/** A short unit or abbreviation plus its full form, shown as a tooltip. */
export interface Abbr {
  short: string;
  full: string;
}

export interface Measure {
  value: string;
  unit?: Abbr;
}

export type MeasureKind = 'density' | 'temp' | 'ppm';

export const ABBR = {
  gcm3: { short: 'g/cm³', full: 'grams per cubic centimetre' },
  gL: { short: 'g/L', full: 'grams per litre' },
  lbft3: { short: 'lb/ft³', full: 'pounds per cubic foot' },
  C: { short: '°C', full: 'degrees Celsius' },
  F: { short: '°F', full: 'degrees Fahrenheit' },
  K: { short: 'K', full: 'kelvin' },
  ppm: { short: 'ppm', full: 'parts per million (by mass)' },
  u: { short: 'u', full: 'unified atomic mass units (daltons)' },
} satisfies Record<string, Abbr>;

export const BLOCK_NAMES = { s: 'sharp', p: 'principal', d: 'diffuse', f: 'fundamental' } as const;

const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
export const sup = (s: string) => [...s].map((c) => SUP[c] ?? c).join('');

const num = new Intl.NumberFormat('en-GB', { maximumSignificantDigits: 4 });
const int = new Intl.NumberFormat('en-GB');

/** 1 g/cm³ in lb/ft³. */
const LB_FT3 = 62.42796;

export function density(d: number | null, units: Units): Measure {
  if (d === null) return { value: '—' };
  if (units === 'us') return { value: num.format(d * LB_FT3), unit: ABBR.lbft3 };
  if (d < 0.01) return { value: num.format(d * 1000), unit: ABBR.gL };
  return { value: num.format(d), unit: ABBR.gcm3 };
}

export function temp(k: number | null, units: Units, { round = false } = {}): Measure {
  if (k === null) return { value: '—' };
  const v = units === 'us' ? (k * 9) / 5 - 459.67 : k - 273.15;
  return {
    value: round ? int.format(Math.round(v)) : num.format(Math.round(v * 10) / 10),
    unit: units === 'us' ? ABBR.F : ABBR.C,
  };
}

export function ppm(p: number): Measure {
  if (!p) return { value: 'Not found in nature' };
  if (p >= 0.01) return { value: num.format(p), unit: ABBR.ppm };
  const [m, e] = p.toExponential(1).split('e');
  return { value: `${m.replace(/\.0$/, '')}×10${sup(String(Number(e)))}`, unit: ABBR.ppm };
}

export function measure(kind: MeasureKind, v: number | null, units: Units): Measure {
  if (kind === 'density') return density(v, units);
  if (kind === 'temp') return temp(v, units);
  return ppm(v ?? 0);
}

export const measureText = (m: Measure) => (m.unit ? `${m.value} ${m.unit.short}` : m.value);

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export const abbrHtml = (a: Abbr) => `<abbr title="${esc(a.full)}">${esc(a.short)}</abbr>`;
export const measureHtml = (m: Measure) => (m.unit ? `${esc(m.value)} ${abbrHtml(m.unit)}` : esc(m.value));

// ---------- Spelling ----------
const US_SPELLING: [RegExp, string][] = [
  [/aluminium/gi, 'aluminum'],
  [/caesium/gi, 'cesium'],
  [/litre/gi, 'liter'],
  [/metre/gi, 'meter'],
  [/colour/gi, 'color'],
  [/odour/gi, 'odor'],
  [/grey/gi, 'gray'],
  [/jewellery/gi, 'jewelry'],
  [/anaesthetic/gi, 'anesthetic'],
  [/aeroplane/gi, 'airplane'],
  [/crystallis/gi, 'crystalliz'],
  [/oxidis/gi, 'oxidiz'],
  [/anodis/gi, 'anodiz'],
  [/vaporis/gi, 'vaporiz'],
  [/memoris/gi, 'memoriz'],
  [/practis/gi, 'practic'],
  [/sterilis/gi, 'steriliz'],
  [/ionis/gi, 'ioniz'],
  [/sulph/gi, 'sulf'],
  [/fibre/gi, 'fiber'],
  [/polaris/gi, 'polariz'],
  [/specialis/gi, 'specializ'],
  [/organis(?=e|ed|es|ing|ation)/gi, 'organiz'],
  [/galvanis/gi, 'galvaniz'],
  [/vulcanis/gi, 'vulcaniz'],
  [/iodis/gi, 'iodiz'],
  [/authoris/gi, 'authoriz'],
  [/labell/gi, 'label'],
  [/behaviour/gi, 'behavior'],
  [/favour/gi, 'favor'],
  [/centre/gi, 'center'],
  [/licence/gi, 'license'],
  [/haemoglobin/gi, 'hemoglobin'],
];

/**
 * The other direction, for words the source writes the US/IUPAC way. Sulfur is
 * stored as "sulf…" (element data, URLs like /elements/sulfur, compound names),
 * and UK readers see "sulph…" (sulphur, sulphuric acid, sulphate, sulphide).
 */
const UK_SPELLING: [RegExp, string][] = [[/sulf/gi, 'sulph']];

const applyCase = (m: string, to: string) => (m[0] === m[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to);
const convert = (text: string, rules: [RegExp, string][]) => rules.reduce((t, [re, to]) => t.replace(re, (m) => applyCase(m, to)), text);

/** Text in the chosen spelling, preserving case. Source text may use either spelling. */
export function spell(text: string, units: Units): string {
  return convert(text, units === 'uk' ? UK_SPELLING : US_SPELLING);
}

/**
 * Text or HTML with every word that differs between UK and US printed both ways
 * (`.u-uk` / `.u-us` spans; CSS shows one). Tags are left untouched, so it works
 * on `set:html` content and on markup strings built in scripts.
 */
export function spellBoth(html: string): string {
  return html
    .split(/(<[^>]*>)/)
    .map((part) =>
      part.startsWith('<')
        ? part
        : part.replace(/[A-Za-z]+/g, (word) => {
            const uk = spell(word, 'uk');
            const us = spell(word, 'us');
            return uk === us ? word : `<span class="u-uk">${uk}</span><span class="u-us">${us}</span>`;
          }),
    )
    .join('');
}

/** Current preference on the client (set on <html> before first paint). */
export const currentUnits = (): Units => (document.documentElement.dataset.units === 'us' ? 'us' : 'uk');
