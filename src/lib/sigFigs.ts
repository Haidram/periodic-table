/**
 * Significant figures engine for /learn/significant-figures-calculator.
 *
 * Every number is kept as the string the student typed (so trailing zeros and
 * the decimal point survive) and as an exact value: a BigInt fraction. Nothing
 * passes through a JavaScript float, so 0.1 + 0.2 is exactly 0.3 and 2/3 rounds
 * correctly at any precision.
 *
 * Three jobs:
 *  - analyze(): classify every digit (significant, placeholder, ambiguous).
 *  - roundToSigFigs(): round to n significant figures, half up or half to even.
 *  - calculate(): evaluate + − × ÷ expressions with the chemistry precision rules
 *    (decimal places for addition/subtraction, significant figures for
 *    multiplication/division), tracking precision through each step and
 *    rounding only the final answer.
 *
 * Convention for whole numbers with trailing zeros and no decimal point (1000):
 * the count is ambiguous (1 to 4). Like most US textbooks, calculations treat
 * those zeros as placeholders (1000 → 1 significant figure) and say so.
 */

/* ------------------------------------------------------------------ */
/* Exact rational arithmetic                                           */
/* ------------------------------------------------------------------ */

/** An exact rational number n/d with d > 0, in lowest terms. */
export interface Rat {
  n: bigint;
  d: bigint;
}

const babs = (x: bigint) => (x < 0n ? -x : x);
const bgcd = (a: bigint, b: bigint): bigint => {
  a = babs(a);
  b = babs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};

export const rat = (n: bigint, d = 1n): Rat => {
  if (d === 0n) throw new RangeError('Division by zero');
  if (d < 0n) [n, d] = [-n, -d];
  const g = bgcd(n, d) || 1n;
  return { n: n / g, d: d / g };
};
export const ZERO = rat(0n);
export const add = (a: Rat, b: Rat) => rat(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Rat, b: Rat) => rat(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Rat, b: Rat) => rat(a.n * b.n, a.d * b.d);
export const div = (a: Rat, b: Rat) => rat(a.n * b.d, a.d * b.n);
export const neg = (a: Rat): Rat => ({ n: -a.n, d: a.d });
export const isZero = (a: Rat) => a.n === 0n;
export const cmp = (a: Rat, b: Rat) => {
  const x = a.n * b.d - b.n * a.d;
  return x < 0n ? -1 : x > 0n ? 1 : 0;
};
export const eq = (a: Rat, b: Rat) => a.n === b.n && a.d === b.d;
/** 10^k as a rational, for any integer k. */
export const pow10 = (k: number): Rat => (k >= 0 ? rat(10n ** BigInt(k)) : rat(1n, 10n ** BigInt(-k)));

const digitLen = (x: bigint) => babs(x).toString().length;

/** floor(log10(|r|)) for r ≠ 0: the place value of the first nonzero digit. */
export function floorLog10(r: Rat): number {
  const n = babs(r.n);
  let k = digitLen(n) - digitLen(r.d);
  // n/d lies in [10^(k-1), 10^(k+1)), so k is the answer or one too high.
  if (cmp(rat(n, r.d), pow10(k)) < 0) k--;
  return k;
}

/* ------------------------------------------------------------------ */
/* Decimal results                                                     */
/* ------------------------------------------------------------------ */

/**
 * A rounded value: (negative ? −1 : 1) × int × 10^place. Every digit of int is
 * significant, and place is the place value of the last one (−2 = hundredths).
 * int is 0n for a zero result.
 */
export interface Dec {
  negative: boolean;
  int: bigint;
  place: number;
}

export type RoundingMode = 'half-up' | 'half-even';

/** Rounds r to a multiple of 10^place. Exactly-half cases are detected exactly. */
export function roundToPlace(r: Rat, place: number, mode: RoundingMode = 'half-up'): Dec {
  const negative = r.n < 0n;
  const scaled = div(rat(babs(r.n), r.d), pow10(place));
  let q = scaled.n / scaled.d;
  const rem2 = 2n * (scaled.n - q * scaled.d); // compare remainder with d/2
  if (rem2 > scaled.d || (rem2 === scaled.d && (mode === 'half-up' || q % 2n === 1n))) q += 1n;
  return { negative: negative && q !== 0n, int: q, place };
}

export const decToRat = (d: Dec): Rat => mul(rat(d.negative ? -d.int : d.int), pow10(d.place));

/**
 * Rounds r (≠ 0) to n significant figures. A carry that adds a digit
 * (9.99 → 10.0) moves the last significant place one to the left, so the
 * result still has exactly n significant digits (9.99 to 2 s.f. is 10.).
 */
export function roundSig(r: Rat, n: number, mode: RoundingMode = 'half-up'): Dec {
  const k = floorLog10(r);
  const d = roundToPlace(r, k - n + 1, mode);
  if (d.int >= 10n ** BigInt(n)) return { ...d, int: d.int / 10n, place: d.place + 1 };
  return d;
}

/** Number of significant figures in a rounded result (null for zero). */
export const decSigFigs = (d: Dec) => (d.int === 0n ? null : d.int.toString().length);

const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
export const superscript = (k: number) => [...String(k)].map((c) => SUP[c]).join('');

/** Plain decimal digits for a Dec, every significant digit shown (no trailing point added). */
export function plainString(d: Dec): string {
  const s = d.int.toString();
  let out: string;
  if (d.place >= 0) out = d.int === 0n ? '0' : s + '0'.repeat(d.place);
  else {
    const frac = -d.place;
    const padded = s.padStart(frac + 1, '0');
    out = padded.slice(0, -frac) + '.' + padded.slice(-frac);
  }
  return (d.negative ? '−' : '') + out;
}

/**
 * How well standard notation shows the significant figures of a result:
 *  - clear: every significant digit is visible and nothing else is (12.0, 0.0450, 100.)
 *  - ambiguous: the reader can't tell placeholder zeros from measured ones,
 *    but the usual textbook reading gives the right count (1200 for 2 s.f.)
 *  - misleading: the usual reading undercounts (2000 meant as 3 s.f.)
 */
export type Clarity = 'clear' | 'ambiguous' | 'misleading';

export interface Formatted {
  /** Standard notation, with a trailing decimal point when that alone makes it exact (100.). */
  standard: string;
  /** Scientific notation with a real × and superscript exponent: 4.50 × 10⁻³. */
  scientific: string;
  /** E notation for spreadsheets and calculators: 4.50e-3. */
  e: string;
  clarity: Clarity;
  sigFigs: number | null;
  /** False when standard notation would be too long to be useful (beyond 10¹⁵ or 10⁻⁹). */
  standardUsable: boolean;
  /** What to show first: standard when it is clear and not too long, otherwise scientific. */
  primary: string;
  primaryIsScientific: boolean;
}

export function formatDec(d: Dec, preferScientific = false): Formatted {
  const sign = d.negative ? '−' : '';
  if (d.int === 0n) {
    const z = plainString(d);
    const sci = d.place < 0 ? `0.${'0'.repeat(-d.place)}` : '0';
    const usable = d.place > -10;
    return { standard: usable ? z : '0', scientific: usable ? sci : '0', e: usable ? sci : '0', clarity: 'clear', sigFigs: null, standardUsable: usable, primary: usable ? z : '0', primaryIsScientific: false };
  }
  const s = d.int.toString();
  const exp = d.place + s.length - 1;
  const mant = s[0] + (s.length > 1 ? '.' + s.slice(1) : '');
  const scientific = `${sign}${mant} × 10${superscript(exp)}`;
  const e = `${d.negative ? '-' : ''}${mant}e${exp}`;
  const standardUsable = exp <= 15 && exp >= -9;
  let standard = standardUsable ? plainString(d) : scientific;
  let clarity: Clarity = 'clear';
  if (d.place === 0 && s.endsWith('0')) {
    if (standardUsable) standard += '.';
  } else if (d.place > 0) clarity = s.endsWith('0') ? 'misleading' : 'ambiguous';
  const tooLong = exp > 9 || exp < -6;
  const primaryIsScientific = clarity !== 'clear' || tooLong || preferScientific;
  return { standard, scientific, e, clarity, sigFigs: s.length, standardUsable, primary: primaryIsScientific ? scientific : standard, primaryIsScientific };
}

/**
 * A readable decimal for an unrounded intermediate value, showing the digits
 * through `place` (the last significant one) plus up to three guard digits.
 * Returns the significant part and the guard part separately so the page can
 * dim the guard digits; `exact` is false when more digits follow (…).
 */
export function guardDigits(r: Rat, place: number): { sig: string; guard: string; exact: boolean } {
  // Very large or small values: scientific notation at the significant precision, no guard digits.
  if (!isZero(r) && (Math.abs(floorLog10(r)) > 12 || Math.abs(place) > 12)) {
    const d = roundToPlace(r, place);
    return { sig: formatDec(d).scientific, guard: '', exact: eq(decToRat(d), r) };
  }
  const g = place - 3;
  const d = roundToPlace(r, g, 'half-up');
  const exact = eq(decToRat(d), r);
  const s = plainString(d).replace('−', '');
  const sign = r.n < 0n ? '−' : '';
  // Split after the digit at `place`.
  const point = s.indexOf('.');
  const intLen = point === -1 ? s.length : point;
  let cut = place >= 0 ? intLen - place : point + -place + 1;
  cut = Math.max(0, Math.min(cut, s.length));
  let sigPart = s.slice(0, cut);
  let guard = s.slice(cut);
  if (exact) {
    // Drop guard zeros that add nothing (31.1230 → 31.123), and a bare trailing point.
    if (guard.includes('.') || point !== -1) guard = guard.replace(/0+$/, '').replace(/\.$/, '');
  }
  return { sig: sign + sigPart, guard, exact };
}

/* ------------------------------------------------------------------ */
/* Parsing a typed number                                              */
/* ------------------------------------------------------------------ */

export interface DigitPos {
  ch: string;
  /** Index of the digit in the raw string. */
  index: number;
}

export interface ParsedNumber {
  /** The text exactly as typed (surrounding spaces removed). */
  raw: string;
  negative: boolean;
  /** Digits before the decimal point (commas removed). */
  intPart: string;
  /** Digits after the decimal point. */
  fracPart: string;
  hasPoint: boolean;
  /** Power of ten (0 when none was typed). */
  exponent: number;
  scientific: boolean;
  /** Mantissa digits in order, with their position in raw. */
  digits: DigitPos[];
  /** [start, end) of the power-of-ten part in raw, when present. */
  exponentSpan?: [number, number];
}

export type ParseError = { ok: false; error: string };

const MINUS = /[-−–]/;
const SUPER_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const MAX_EXPONENT = 1000;
export const MAX_DIGITS = 60;

/**
 * Reads one unsigned number starting at `pos`: digits with an optional decimal
 * point and thousands commas, then an optional power of ten written as e5,
 * E-5, × 10^5, x10^-5, *10^5 or × 10⁵. Returns null if no number starts here.
 */
export function scanNumber(src: string, pos: number): { end: number; parsed: Omit<ParsedNumber, 'raw' | 'negative'> } | ParseError | null {
  let i = pos;
  const digits: DigitPos[] = [];
  let intPart = '';
  let fracPart = '';
  let hasPoint = false;
  let sawComma = false;
  const intGroups: string[] = [''];
  while (i < src.length) {
    const c = src[i];
    if (c >= '0' && c <= '9') {
      digits.push({ ch: c, index: i });
      if (hasPoint) fracPart += c;
      else {
        intPart += c;
        intGroups[intGroups.length - 1] += c;
      }
      i++;
    } else if (c === '.' && !hasPoint) {
      hasPoint = true;
      i++;
    } else if (c === '.') {
      return { ok: false, error: 'A number can have only one decimal point.' };
    } else if (c === ',' && !hasPoint && /\d/.test(src[i + 1] ?? '') && intPart !== '') {
      sawComma = true;
      intGroups.push('');
      i++;
    } else break;
  }
  if (digits.length === 0) {
    if (hasPoint) return { ok: false, error: 'A decimal point needs at least one digit next to it.' };
    return null;
  }
  if (sawComma && !(intGroups[0].length >= 1 && intGroups[0].length <= 3 && intGroups.slice(1).every((g) => g.length === 3))) {
    return { ok: false, error: 'Commas must separate groups of three digits (1,000 or 12,500.0). Or leave them out.' };
  }
  if (digits.length > MAX_DIGITS) return { ok: false, error: `Use at most ${MAX_DIGITS} digits.` };

  // Power of ten.
  let exponent = 0;
  let scientific = false;
  let exponentSpan: [number, number] | undefined;
  const rest = src.slice(i);
  const eMatch = /^[eE]([+\-−]?)(\d+)/.exec(rest);
  const timesMatch = /^\s*[×xX*·⋅]\s*10\s*(?:\^|\*\*)\s*\(?\s*([+\-−]?)\s*(\d+)\s*\)?/.exec(rest);
  const supMatch = new RegExp(`^\\s*[×xX*·⋅]\\s*10([⁺⁻]?)([${SUPER_DIGITS}]+)`).exec(rest);
  if (/^[eE]/.test(rest) && !eMatch) return { ok: false, error: 'Put a whole-number exponent after e, as in 1.2e5 or 4.5e-3.' };
  const m = eMatch ?? timesMatch;
  if (m) {
    exponent = Number(m[2]) * (MINUS.test(m[1]) ? -1 : 1);
    scientific = true;
    exponentSpan = [i, i + m[0].length];
    i += m[0].length;
  } else if (supMatch) {
    const value = Number([...supMatch[2]].map((c) => SUPER_DIGITS.indexOf(c)).join(''));
    exponent = supMatch[1] === '⁻' ? -value : value;
    scientific = true;
    exponentSpan = [i, i + supMatch[0].length];
    i += supMatch[0].length;
  }
  if (Math.abs(exponent) > MAX_EXPONENT) return { ok: false, error: `Exponents from −${MAX_EXPONENT} to ${MAX_EXPONENT} only.` };
  // Normalize −0 to 0 so the exponent never prints as "-0".
  exponent = exponent || 0;
  return { end: i, parsed: { intPart, fracPart, hasPoint, exponent, scientific, digits, exponentSpan } };
}

/** Parses one number as typed in the Count or Round tab. */
export function parseNumber(input: string): ({ ok: true } & ParsedNumber) | ParseError {
  const raw = input.trim();
  if (!raw) return { ok: false, error: 'Enter a number.' };
  let i = 0;
  let negative = false;
  if (raw[0] === '+' || MINUS.test(raw[0])) {
    negative = MINUS.test(raw[0]);
    i = 1;
    while (raw[i] === ' ') i++;
  }
  const s = scanNumber(raw, i);
  if (s === null) return { ok: false, error: invalidReason(raw) };
  if ('ok' in s) return s;
  if (s.end !== raw.length) {
    const extra = raw.slice(s.end).trim();
    if (/^\/\s*\d+$/.test(extra)) return { ok: false, error: invalidReason(raw) };
    if (/^[+\-−–×xX*/÷·]/.test(extra)) return { ok: false, error: 'That looks like a calculation. Use the Calculate tab for + − × ÷.' };
    return { ok: false, error: invalidReason(raw) };
  }
  return { ok: true, raw, negative, ...s.parsed };
}

function invalidReason(raw: string): string {
  if (/^\s*\d+\s*\/\s*\d+\s*$/.test(raw)) return 'Fractions aren’t measurements. Enter a decimal, or use the Calculate tab to divide.';
  if (/\d\s+\d/.test(raw)) return 'Remove the spaces inside the number (or use commas: 1,000).';
  if (/[a-df-wyz]/i.test(raw)) return 'Use only digits, a decimal point, a minus sign and an optional power of ten (1.2e5 or 1.2 × 10^5).';
  return 'That isn’t a number this tool can read. Try 0.004500, -12.30 or 1.2300e5.';
}

/* ------------------------------------------------------------------ */
/* Counting significant figures                                        */
/* ------------------------------------------------------------------ */

export type DigitRole =
  | 'nonzero' // always significant
  | 'captive' // zero between nonzero digits: significant
  | 'leading' // zero before the first nonzero digit: placeholder
  | 'trailing' // trailing zero in a number with a decimal point: significant
  | 'ambiguous' // trailing zero in a whole number without a decimal point
  | 'zero'; // a digit of a number that is zero

export const SIGNIFICANT_ROLES: ReadonlySet<DigitRole> = new Set(['nonzero', 'captive', 'trailing']);

export interface Analysis {
  parsed: ParsedNumber;
  kind: 'definite' | 'ambiguous' | 'zero';
  roles: DigitRole[];
  /** Significant figures; for an ambiguous number, the textbook (minimum) count. null for zero. */
  sigFigs: number | null;
  /** Largest possible count for an ambiguous number (all trailing zeros measured). */
  maxSigFigs: number | null;
  /** Place value of the last significant digit (textbook reading for ambiguous numbers). */
  place: number;
  /** Place value of the first nonzero digit (undefined for zero). */
  firstPlace?: number;
  /** Decimal places as written (digits after the point, adjusted for any exponent). */
  decimalPlaces: number;
  value: Rat;
}

/** Place value of each mantissa digit, e.g. 4 in 0.0045 → −3. */
export function digitPlaces(p: ParsedNumber): number[] {
  const n = p.intPart.length;
  return p.digits.map((_, k) => (k < n ? n - 1 - k : -(k - n + 1)) + p.exponent);
}

export function analyze(p: ParsedNumber): Analysis {
  const ds = p.digits.map((d) => d.ch);
  const first = ds.findIndex((c) => c !== '0');
  const places = digitPlaces(p);
  const mantissa = BigInt(ds.join(''));
  const value = mul(rat(p.negative ? -mantissa : mantissa), pow10(p.exponent - p.fracPart.length));
  const decimalPlaces = Math.max(0, p.fracPart.length - p.exponent);
  if (first === -1) {
    const place = p.exponent - p.fracPart.length;
    return { parsed: p, kind: 'zero', roles: ds.map(() => 'zero'), sigFigs: null, maxSigFigs: null, place, decimalPlaces, value };
  }
  let last = ds.length - 1;
  while (ds[last] === '0') last--;
  const roles: DigitRole[] = ds.map((c, k) => {
    if (k < first) return 'leading';
    if (c !== '0') return 'nonzero';
    if (k < last) return 'captive';
    return p.hasPoint ? 'trailing' : 'ambiguous';
  });
  const definite = roles.filter((r) => SIGNIFICANT_ROLES.has(r)).length;
  const ambiguous = roles.filter((r) => r === 'ambiguous').length;
  const lastSig = roles.findLastIndex((r) => SIGNIFICANT_ROLES.has(r));
  return {
    parsed: p,
    kind: ambiguous ? 'ambiguous' : 'definite',
    roles,
    sigFigs: definite,
    maxSigFigs: definite + ambiguous,
    place: places[lastSig],
    firstPlace: places[first],
    decimalPlaces,
    value,
  };
}

/** Name of a place value for explanations: 0 → ones, −3 → thousandths. */
export function placeName(k: number): string {
  const big = ['ones', 'tens', 'hundreds', 'thousands', 'ten-thousands', 'hundred-thousands', 'millions', 'ten-millions', 'hundred-millions', 'billions'];
  const small = ['tenths', 'hundredths', 'thousandths', 'ten-thousandths', 'hundred-thousandths', 'millionths', 'ten-millionths', 'hundred-millionths', 'billionths'];
  if (k >= 0 && k < big.length) return big[k];
  if (k < 0 && -k <= small.length) return small[-k - 1];
  return `10${superscript(k)}`;
}

/**
 * Ways to write an ambiguous whole number unambiguously: one line per possible
 * count, in scientific notation, plus a trailing decimal point for the
 * all-significant reading.
 */
export function ambiguityOptions(a: Analysis): { sigFigs: number; scientific: string; e: string; standard?: string }[] {
  if (a.kind !== 'ambiguous' || a.sigFigs === null || a.maxSigFigs === null) return [];
  const out = [];
  for (let n = a.sigFigs; n <= a.maxSigFigs; n++) {
    const f = formatDec(roundSig(a.value, n));
    const standard = n === a.maxSigFigs && a.parsed.exponent === 0 ? a.parsed.raw.replace(/^\+/, '') + '.' : undefined;
    out.push({ sigFigs: n, scientific: f.scientific, e: f.e, standard });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Rounding                                                            */
/* ------------------------------------------------------------------ */

export interface RoundResult {
  analysis: Analysis;
  n: number;
  mode: RoundingMode;
  /** null when the input is zero (nothing to round). */
  dec: Dec | null;
  formatted: Formatted;
  /** Index (in parsed.digits) of the last kept digit, and of the first dropped digit if any. */
  lastKept: number;
  firstDropped: number | null;
  /** up: the last kept digit increased; down: digits simply dropped; none: nothing dropped. */
  direction: 'up' | 'down' | 'none';
  /** Exactly half (a 5 followed only by zeros), where the two rounding rules differ. */
  tie: boolean;
  /** A carry added a digit (9.99 → 10.0). */
  carry: boolean;
  /** Zeros had to be added beyond the digits typed. */
  padded: boolean;
}

export function roundToSigFigs(a: Analysis, n: number, mode: RoundingMode = 'half-up'): RoundResult {
  const p = a.parsed;
  if (a.kind === 'zero') {
    const z: Dec = { negative: false, int: 0n, place: a.place };
    return { analysis: a, n, mode, dec: null, formatted: formatDec(z), lastKept: -1, firstDropped: null, direction: 'none', tie: false, carry: false, padded: false };
  }
  const ds = p.digits.map((d) => d.ch);
  const first = ds.findIndex((c) => c !== '0');
  const lastKept = first + n - 1;
  const available = ds.length - first;
  const dec = roundSig(a.value, n, mode);
  const truncated = roundToPlace(a.value, firstPlaceOf(a) - n + 1, 'half-up');
  const dropped = ds.slice(lastKept + 1);
  const tie = dropped.length > 0 && dropped[0] === '5' && dropped.slice(1).every((c) => c === '0');
  const allZero = dropped.every((c) => c === '0');
  // Rounded up iff the magnitude grew past the truncated digits.
  const truncInt = BigInt(ds.slice(first, lastKept + 1).join('').padEnd(n, '0'));
  const carry = dec.place > truncated.place;
  const up = carry || dec.int > truncInt;
  const preferSci = p.scientific;
  return {
    analysis: a,
    n,
    mode,
    dec,
    formatted: formatDec(dec, preferSci),
    lastKept: Math.min(lastKept, ds.length - 1),
    firstDropped: lastKept + 1 < ds.length ? lastKept + 1 : null,
    direction: dropped.length === 0 || (allZero && !up) ? 'none' : up ? 'up' : 'down',
    tie,
    carry,
    padded: n > available,
  };
}

const firstPlaceOf = (a: Analysis) => a.firstPlace ?? 0;

/* ------------------------------------------------------------------ */
/* Calculations                                                        */
/* ------------------------------------------------------------------ */

type Token =
  | { t: 'num'; parsed: ParsedNumber; start: number; end: number }
  | { t: 'op'; op: '+' | '-' | '*' | '/'; start: number }
  | { t: 'open' | 'close'; start: number };

const OPS: Record<string, '+' | '-' | '*' | '/'> = { '+': '+', '-': '-', '−': '-', '–': '-', '*': '*', '×': '*', x: '*', X: '*', '·': '*', '⋅': '*', '/': '/', '÷': '/' };

function tokenize(src: string): Token[] | ParseError {
  const out: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === ' ' || c === '\t') {
      i++;
      continue;
    }
    if ((c >= '0' && c <= '9') || c === '.') {
      const s = scanNumber(src, i);
      if (s === null) return { ok: false, error: `Unexpected “${c}”.` };
      if ('ok' in s) return s;
      out.push({ t: 'num', parsed: { raw: src.slice(i, s.end).trim(), negative: false, ...s.parsed, digits: s.parsed.digits.map((d) => ({ ...d, index: d.index - i })), exponentSpan: s.parsed.exponentSpan && [s.parsed.exponentSpan[0] - i, s.parsed.exponentSpan[1] - i] }, start: i, end: s.end });
      i = s.end;
      continue;
    }
    if (c in OPS) {
      out.push({ t: 'op', op: OPS[c], start: i });
      i++;
      continue;
    }
    if (c === '(' || c === '[') {
      out.push({ t: 'open', start: i });
      i++;
      continue;
    }
    if (c === ')' || c === ']') {
      out.push({ t: 'close', start: i });
      i++;
      continue;
    }
    if (c === '^') return { ok: false, error: 'Powers aren’t supported. For scientific notation, write the number as 1.2e5 or 1.2 × 10^5.' };
    if (c === '=') return { ok: false, error: 'Leave out the equals sign; type just the calculation.' };
    return { ok: false, error: `“${c}” isn’t a number or one of + − × ÷ ( ).` };
  }
  return out;
}

/** Expression tree. Sums and products are n-ary so a chain like a + b − c is one step. */
export type Node =
  | { type: 'num'; analysis: Analysis }
  | { type: 'sum'; terms: { sign: 1 | -1; node: Node }[] }
  | { type: 'product'; factors: { op: '*' | '/'; node: Node }[] }
  | { type: 'neg'; node: Node };

export const MAX_TERMS = 30;

export function parseExpression(src: string): { ok: true; node: Node; count: number } | ParseError {
  const text = src.trim();
  if (!text) return { ok: false, error: 'Type a calculation, such as 12.11 + 18.0 + 1.013.' };
  const tokens = tokenize(text);
  if (!Array.isArray(tokens)) return tokens;
  let k = 0;
  let count = 0;
  const fail = (msg: string): never => {
    throw new Error(msg);
  };
  const expr = (): Node => {
    const terms: { sign: 1 | -1; node: Node }[] = [{ sign: 1, node: term() }];
    while (tokens[k]?.t === 'op' && ((tokens[k] as { op: string }).op === '+' || (tokens[k] as { op: string }).op === '-')) {
      const sign = (tokens[k] as { op: string }).op === '+' ? 1 : -1;
      k++;
      terms.push({ sign, node: term() });
    }
    return terms.length === 1 ? terms[0].node : { type: 'sum', terms };
  };
  const term = (): Node => {
    const factors: { op: '*' | '/'; node: Node }[] = [{ op: '*', node: factor() }];
    while (tokens[k]?.t === 'op' && ((tokens[k] as { op: string }).op === '*' || (tokens[k] as { op: string }).op === '/')) {
      const op = (tokens[k] as { op: '*' | '/' }).op;
      k++;
      factors.push({ op, node: factor() });
    }
    return factors.length === 1 ? factors[0].node : { type: 'product', factors };
  };
  const factor = (): Node => {
    const tok = tokens[k];
    if (!tok) return fail('The calculation ends too early. Add a number after the last operator.');
    if (tok.t === 'op' && (tok.op === '-' || tok.op === '+')) {
      k++;
      const inner = factor();
      return tok.op === '-' ? { type: 'neg', node: inner } : inner;
    }
    if (tok.t === 'num') {
      k++;
      if (++count > MAX_TERMS) fail(`Use at most ${MAX_TERMS} numbers.`);
      if (tokens[k]?.t === 'num' || tokens[k]?.t === 'open') fail('Put an operator (+ − × ÷) between numbers.');
      return { type: 'num', analysis: analyze(tok.parsed) };
    }
    if (tok.t === 'open') {
      k++;
      const inner = expr();
      if (tokens[k]?.t !== 'close') fail('A parenthesis is missing a closing “)”.');
      k++;
      if (tokens[k]?.t === 'num' || tokens[k]?.t === 'open') fail('Put an operator (+ − × ÷) after “)”.');
      return inner;
    }
    if (tok.t === 'close') return fail(k === 0 ? 'Unexpected “)”.' : 'Something is missing before “)”.');
    return fail('Two operators in a row. Put a number between them.');
  };
  try {
    const node = expr();
    if (k < tokens.length) {
      const tok = tokens[k];
      return { ok: false, error: tok.t === 'close' ? 'There is a “)” without a matching “(”.' : 'Put an operator (+ − × ÷) between numbers.' };
    }
    return { ok: true, node, count };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Precision carried by a value during a calculation. */
export interface Tracked {
  value: Rat;
  /** Significant figures (null if nothing significant is left, e.g. 1.2 − 1.2). */
  sigFigs: number | null;
  /** Place value of the last significant digit. */
  place: number;
  /** Display text: the typed number, or a short label for a step result. */
  label: string;
}

export interface Operand {
  raw: string;
  analysis: Analysis;
}

export interface CalcStep {
  kind: 'sum' | 'product';
  /** Inputs to this step, in order, with the operator before each (first has none). */
  inputs: { op: string | null; item: Tracked; fromStep: number | null }[];
  value: Rat;
  /** Which inputs limited the precision (indexes into inputs). */
  limiting: number[];
  result: Tracked;
  /** The step's value rounded as if it were the final answer. */
  rounded: Dec;
}

export type CalcResult =
  | { ok: false; error: string }
  | {
      ok: true;
      operands: Operand[];
      steps: CalcStep[];
      final: Tracked;
      rounded: Dec;
      formatted: Formatted;
      /** The rule that set the final precision. */
      rule: 'sum' | 'product' | 'single';
      warnings: string[];
      expression: string;
    };

/** Sig figs of a value known to `place` (null if it rounds to zero there). */
function sigFigsAt(value: Rat, place: number): number | null {
  const r = roundToPlace(value, place);
  if (r.int === 0n) return null;
  return r.int.toString().length;
}

export function calculate(src: string): CalcResult {
  const parsed = parseExpression(src);
  if (!parsed.ok) return parsed;
  const operands: Operand[] = [];
  const steps: CalcStep[] = [];
  const warnings: string[] = [];
  const evaluate = (node: Node): { t: Tracked; step: number | null } => {
    if (node.type === 'num') {
      const a = node.analysis;
      operands.push({ raw: a.parsed.raw, analysis: a });
      return { t: { value: a.value, sigFigs: a.sigFigs, place: a.place, label: a.parsed.raw }, step: null };
    }
    if (node.type === 'neg') {
      const r = evaluate(node.node);
      return { t: { ...r.t, value: neg(r.t.value), label: `−${r.t.label}` }, step: r.step };
    }
    if (node.type === 'sum') {
      const items = node.terms.map((x) => ({ sign: x.sign, ...evaluate(x.node) }));
      const value = items.reduce((acc, x) => (x.sign === 1 ? add(acc, x.t.value) : sub(acc, x.t.value)), ZERO);
      const place = Math.max(...items.map((x) => x.t.place));
      const limiting = items.flatMap((x, i) => (x.t.place === place ? [i] : []));
      const result: Tracked = { value, sigFigs: sigFigsAt(value, place), place, label: `Step ${steps.length + 1}` };
      steps.push({
        kind: 'sum',
        inputs: items.map((x, i) => ({ op: i === 0 ? (x.sign === -1 ? '−' : null) : x.sign === 1 ? '+' : '−', item: x.t, fromStep: x.step })),
        value,
        limiting,
        result,
        rounded: roundToPlace(value, place),
      });
      return { t: result, step: steps.length - 1 };
    }
    // product
    const items = node.factors.map((x) => ({ op: x.op, ...evaluate(x.node) }));
    for (const x of items) {
      if (x.op === '/' && isZero(x.t.value)) throw new Error(`You can’t divide by zero (${x.t.label}).`);
    }
    const value = items.reduce((acc, x, i) => (i === 0 ? x.t.value : x.op === '*' ? mul(acc, x.t.value) : div(acc, x.t.value)), ZERO);
    const noSig = items.findIndex((x) => x.t.sigFigs === null);
    let result: Tracked;
    let limiting: number[];
    if (noSig !== -1) {
      const z = items[noSig].t;
      if (items[noSig].op === '/' && noSig > 0) throw new Error(`${z.label} has no significant digits left, so dividing by it has no meaningful answer.`);
      warnings.push(
        isZero(z.value)
          ? `${z.label} is zero, so the product is zero.`
          : `${z.label} has no significant digits left after rounding to the ${placeName(z.place)} place, so the result is zero within its precision.`,
      );
      result = { value: ZERO, sigFigs: null, place: z.place, label: `Step ${steps.length + 1}` };
      limiting = [noSig];
    } else {
      const sf = Math.min(...items.map((x) => x.t.sigFigs!));
      limiting = items.flatMap((x, i) => (x.t.sigFigs === sf ? [i] : []));
      const d = roundSig(value, sf);
      result = { value, sigFigs: sf, place: d.place, label: `Step ${steps.length + 1}` };
    }
    steps.push({
      kind: 'product',
      inputs: items.map((x, i) => ({ op: i === 0 ? null : x.op === '*' ? '×' : '÷', item: x.t, fromStep: x.step })),
      value: result.value,
      limiting,
      result,
      rounded: roundToPlace(result.value, result.place),
    });
    return { t: result, step: steps.length - 1 };
  };

  let top: Tracked;
  try {
    top = evaluate(parsed.node).t;
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
  const rounded = roundToPlace(top.value, top.place);
  const ambiguous = operands.filter((o) => o.analysis.kind === 'ambiguous');
  for (const o of ambiguous) {
    const a = o.analysis;
    warnings.unshift(
      `${o.raw} has ambiguous trailing zeros. It was treated as ${a.sigFigs} significant figure${a.sigFigs === 1 ? '' : 's'} (known to the ${placeName(a.place)} place), the usual textbook reading. If all ${a.maxSigFigs} digits were measured, type ${ambiguityOptions(a).at(-1)!.standard ?? ambiguityOptions(a).at(-1)!.e} instead.`,
    );
  }
  if (rounded.int === 0n && !isZero(top.value) && steps.length) warnings.push(`The answer rounds to zero at the ${placeName(top.place)} place: the numbers cancel to within their precision.`);
  const rule = steps.length === 0 ? 'single' : steps.at(-1)!.kind;
  return {
    ok: true,
    operands,
    steps,
    final: top,
    rounded,
    formatted: formatDec(rounded, operands.some((o) => o.analysis.parsed.scientific)),
    rule,
    warnings,
    expression: src.trim(),
  };
}

/* ------------------------------------------------------------------ */
/* Checking a student's answer (practice questions)                    */
/* ------------------------------------------------------------------ */

/**
 * Compares a typed answer with the expected rounded result: right value AND
 * the right number of significant figures. Accepts standard or scientific
 * notation. An ambiguous whole number is read at its textbook count, so
 * "1200" passes for 2 s.f. but "2000" does not pass for 3 s.f. (2.00 × 10³ does).
 */
export function checkAnswer(typed: string, expected: Dec): 'correct' | 'wrong-value' | 'wrong-precision' | 'invalid' {
  const p = parseNumber(typed);
  if (!p.ok) return 'invalid';
  const a = analyze(p);
  const want = decSigFigs(expected);
  if (!eq(a.value, decToRat(expected))) return 'wrong-value';
  if (want === null) return a.kind === 'zero' && a.place === expected.place ? 'correct' : 'wrong-precision';
  return a.sigFigs === want ? 'correct' : 'wrong-precision';
}
