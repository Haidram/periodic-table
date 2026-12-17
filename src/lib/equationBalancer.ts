/**
 * Chemical equation balancer for /learn/chemical-equation-balancer.
 *
 * Pure functions, no DOM, so the page script, the server-rendered worked
 * examples and the unit tests (equationBalancer.test.ts) all run the same code.
 *
 * Method: each element (and the electric charge, for ionic equations) gives one
 * linear equation in the unknown coefficients. Those equations form a matrix
 * A (rows = elements, columns = species, products negated), and the balanced
 * coefficients are a vector x with A·x = 0, i.e. the null space of A. The matrix
 * is reduced to reduced row echelon form with exact fractions (BigInt numerator
 * and denominator), so there is no rounding at any step:
 *   nullity 0   → no balance exists (impossible)
 *   nullity 1   → one reaction; scale the basis vector to the smallest positive integers
 *   nullity ≥ 2 → several independent reactions mixed together (ambiguous)
 * Every answer is then checked by recounting the atoms of each element on both
 * sides from the parsed formulas, independently of the matrix.
 *
 * Formulas are parsed by the same parser as the molar mass calculator
 * (./formula.ts). Never uses eval or a network request.
 */

import { normalizeFormula, parseFormula } from './formula';

/* ------------------------------------------------------------------ */
/* Exact rational arithmetic                                           */
/* ------------------------------------------------------------------ */

/** A fraction n/d in lowest terms with d > 0. */
export interface Frac {
  n: bigint;
  d: bigint;
}

const abs = (a: bigint) => (a < 0n ? -a : a);
export const gcd = (a: bigint, b: bigint): bigint => {
  a = abs(a);
  b = abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};
export const lcm = (a: bigint, b: bigint): bigint => (a === 0n || b === 0n ? 0n : abs(a / gcd(a, b)) * abs(b));

export const frac = (n: bigint | number, d: bigint | number = 1n): Frac => {
  let nn = BigInt(n);
  let dd = BigInt(d);
  if (dd === 0n) throw new RangeError('Division by zero');
  if (dd < 0n) {
    nn = -nn;
    dd = -dd;
  }
  const g = gcd(nn, dd) || 1n;
  return { n: nn / g, d: dd / g };
};
export const fAdd = (a: Frac, b: Frac) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
export const fSub = (a: Frac, b: Frac) => frac(a.n * b.d - b.n * a.d, a.d * b.d);
export const fMul = (a: Frac, b: Frac) => frac(a.n * b.n, a.d * b.d);
export const fDiv = (a: Frac, b: Frac) => frac(a.n * b.d, a.d * b.n);
export const fNeg = (a: Frac): Frac => ({ n: -a.n, d: a.d });
export const fIsZero = (a: Frac) => a.n === 0n;
export const fIsOne = (a: Frac) => a.n === 1n && a.d === 1n;
/** "3", "−1/2" (with a true minus sign). */
export const fText = (a: Frac) => (a.n < 0n ? '−' : '') + (a.d === 1n ? `${abs(a.n)}` : `${abs(a.n)}/${a.d}`);

/* ------------------------------------------------------------------ */
/* Matrix: reduced row echelon form with a log of row operations      */
/* ------------------------------------------------------------------ */

export interface Rref {
  matrix: Frac[][];
  /** Pivot column of each nonzero row, in row order. */
  pivots: number[];
  /** Human-readable row operations, in order, e.g. "R2 → R2 − 2·R1". */
  ops: string[];
}

export function rref(input: Frac[][]): Rref {
  const m = input.map((row) => row.slice());
  const rows = m.length;
  const cols = rows ? m[0].length : 0;
  const pivots: number[] = [];
  const ops: string[] = [];
  let r = 0;
  for (let c = 0; c < cols && r < rows; c++) {
    let p = r;
    while (p < rows && fIsZero(m[p][c])) p++;
    if (p === rows) continue; // no pivot in this column: a free variable
    if (p !== r) {
      [m[p], m[r]] = [m[r], m[p]];
      ops.push(`Swap R${r + 1} and R${p + 1}`);
    }
    const pivot = m[r][c];
    if (!fIsOne(pivot)) {
      m[r] = m[r].map((x) => fDiv(x, pivot));
      ops.push(`R${r + 1} → R${r + 1} ÷ ${paren(pivot)}`);
    }
    for (let k = 0; k < rows; k++) {
      const f = m[k][c];
      if (k === r || fIsZero(f)) continue;
      m[k] = m[k].map((x, j) => fSub(x, fMul(f, m[r][j])));
      const coef = f.n < 0n ? fNeg(f) : f;
      ops.push(`R${k + 1} → R${k + 1} ${f.n < 0n ? '+' : '−'} ${fIsOne(coef) ? '' : `${paren(coef)}·`}R${r + 1}`);
    }
    pivots.push(c);
    r++;
  }
  return { matrix: m, pivots, ops };
}
const paren = (f: Frac) => (f.n < 0n || f.d !== 1n ? `(${fText(f)})` : fText(f));

/** Basis of the null space {x : A·x = 0}, one vector per free column. */
export function nullSpace(reduced: Rref, cols: number): { basis: Frac[][]; free: number[] } {
  const pivotSet = new Set(reduced.pivots);
  const free = [...Array(cols).keys()].filter((c) => !pivotSet.has(c));
  const basis = free.map((f) => {
    const v = Array.from({ length: cols }, () => frac(0));
    v[f] = frac(1);
    reduced.pivots.forEach((p, r) => (v[p] = fNeg(reduced.matrix[r][f])));
    return v;
  });
  return { basis, free };
}

/** Smallest integer vector with the same direction: multiply by the LCM of the denominators, divide by the GCD. */
export function toIntegers(v: Frac[]): { ints: bigint[]; multiplier: bigint } {
  const multiplier = v.reduce((acc, x) => lcm(acc, x.d), 1n);
  const scaled = v.map((x) => (x.n * multiplier) / x.d);
  const g = scaled.reduce((acc, x) => gcd(acc, x), 0n) || 1n;
  return { ints: scaled.map((x) => x / g), multiplier };
}

/* ------------------------------------------------------------------ */
/* Parsing an equation                                                 */
/* ------------------------------------------------------------------ */

export type Side = 'reactant' | 'product';

export interface Species {
  /** The species as typed, without its coefficient. */
  text: string;
  /** Formula part only (no charge or state), digits plain, e.g. "Fe2(SO4)3"; "e" for an electron. */
  formula: string;
  /** Net charge, e.g. 3 for Fe³⁺, −1 for e⁻. */
  charge: number;
  /** State symbol without brackets: s, l, g or aq. */
  state: string | null;
  /** Atoms of each element in one formula unit. */
  counts: Map<string, number>;
  side: Side;
  /** Coefficient typed in front of the species, if any (it is ignored when balancing). */
  given: number | null;
}

export interface ParsedEquation {
  species: Species[];
  /** Conservation rows: elements in order of first appearance, then "charge" if any species is charged. */
  rows: string[];
}

export type ParseResult = ({ ok: true } & ParsedEquation) | { ok: false; error: string };

export const MAX_EQUATION_LENGTH = 400;
export const MAX_SPECIES = 20;

const ARROW = /<=+>|<-+>|⇌|⇄|↔|⟶|→|=+>|-+>|=+/g;
const SUPER: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-' };
const STATE = /\((s|l|g|aq)\)$/;

/** Splits one side at the "+" signs that separate species, keeping "+" that are charges (Fe^3+, Na+ + Cl-). */
function splitSide(side: string): string[] {
  const out: string[] = [];
  let cur = '';
  for (let i = 0; i < side.length; i++) {
    const c = side[i];
    if (c === '^') {
      // A charge: ^3+, ^+, ^2-, ^-, ^+2
      const m = /^\^(\d*[+-]\d*)/.exec(side.slice(i));
      if (m) {
        cur += m[0];
        i += m[0].length - 1;
        continue;
      }
    }
    if (c === '+') {
      const rest = side.slice(i + 1);
      // "Na+ + Cl-": a "+" followed by another "+", or a "+" ending the side, belongs to the species.
      if (cur.trim() && (/^\s*\+/.test(rest) || !rest.trim())) {
        cur += '^+';
        continue;
      }
      out.push(cur);
      cur = '';
      continue;
    }
    cur += c;
  }
  out.push(cur);
  return out;
}

/** One term of an equation, split into its parts before the formula is parsed. */
export interface SpeciesParts {
  /** The term as typed (whitespace removed, superscript charges written with ^). */
  text: string;
  /** Coefficient typed in front, if any. */
  given: number | null;
  /** The formula itself, e.g. "Fe2(SO4)3", "e" for an electron. Case is not checked here. */
  core: string;
  charge: number;
  state: string | null;
}

/** Splits one term into coefficient, formula, charge and state, e.g. "2Fe^3+(aq)". */
export function splitSpecies(raw: string): SpeciesParts | string {
  // Superscript charges pasted from other pages: Fe³⁺ → Fe^3+.
  let t = raw.trim().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻]/g, (m) => '^' + [...m].map((c) => SUPER[c]).join(''));
  t = normalizeFormula(t);
  if (!t) return 'There is an empty term. Check for a stray "+" or a missing formula.';
  const text = t;

  let given: number | null = null;
  const coeff = /^(\d+)(?=[A-Za-z([])/.exec(t);
  if (coeff) {
    given = Number(coeff[1]);
    if (given === 0) return `"${raw.trim()}" has a coefficient of 0. Remove the substance instead.`;
    t = t.slice(coeff[1].length);
  } else if (/^\d+$/.test(t)) {
    return `"${t}" is a number, not a substance.`;
  }

  let state: string | null = null;
  const st = STATE.exec(t);
  if (st) {
    state = st[1].toLowerCase();
    t = t.slice(0, -st[0].length);
  }

  let charge = 0;
  const caret = /\^(?:(\d*)([+-])|([+-])(\d+))$/.exec(t);
  if (caret) {
    const digits = caret[1] ?? caret[4];
    const sign = caret[2] ?? caret[3];
    charge = (digits ? Number(digits) : 1) * (sign === '-' ? -1 : 1);
    if (charge === 0) return `"${raw.trim()}" has a charge of 0. Leave the charge out instead.`;
    t = t.slice(0, -caret[0].length);
  } else if (t.includes('^')) {
    return `Could not read the charge in "${raw.trim()}". Write charges after a caret, e.g. Fe^3+, SO4^2- or e^-.`;
  } else if (/[A-Za-z)\]]-$/.test(t)) {
    charge = -1; // "Cl-", "OH-"
    t = t.slice(0, -1);
  } else if (/\d-$/.test(t)) {
    return `Is "${raw.trim()}" an ion? Write charges after a caret so the subscript and the charge can't be mixed up, e.g. SO4^2-.`;
  }
  // State written after the charge: Fe^3+(aq) is handled above; Fe(aq)^3+ here.
  if (!state) {
    const st2 = STATE.exec(t);
    if (st2) {
      state = st2[1].toLowerCase();
      t = t.slice(0, -st2[0].length);
    }
  }
  return { text, given, core: t, charge, state };
}

/** A term written back from its parts, optionally with another formula: "2Fe^3+(aq)". */
export function partsText(p: SpeciesParts, core = p.core): string {
  const q = p.charge === 0 ? '' : `^${Math.abs(p.charge) === 1 ? '' : Math.abs(p.charge)}${p.charge > 0 ? '+' : '-'}`;
  return `${p.given ?? ''}${core}${q}${p.state ? `(${p.state})` : ''}`;
}

/** Parses one species, e.g. "2Fe^3+(aq)" or "CuSO4·5H2O(s)". */
function parseSpecies(raw: string, side: Side, isElement: (s: string) => boolean): Species | string {
  const p = splitSpecies(raw);
  if (typeof p === 'string') return p;
  const { text, given, core, charge, state } = p;
  if (core === 'e') {
    if (charge !== -1) return 'An electron is written e^- (charge −1).';
    return { text, formula: 'e', charge, state, counts: new Map(), side, given };
  }
  const parsed = parseFormula(core, isElement);
  if (!parsed.ok) return `In "${raw.trim()}": ${parsed.error}`;
  return { text, formula: parsed.formula, charge, state, counts: parsed.counts, side, given };
}

/** One term as typed, with its side of the arrow. */
export interface Term {
  raw: string;
  side: Side;
}

/** Splits an equation at its arrow, then each side at the "+" between species. */
export function splitEquation(input: string): { ok: true; terms: Term[] } | { ok: false; error: string } {
  const src = input.trim();
  if (!src) return { ok: false, error: 'Type a chemical equation, such as H2 + O2 -> H2O.' };
  if (src.length > MAX_EQUATION_LENGTH) return { ok: false, error: `That equation is too long (over ${MAX_EQUATION_LENGTH} characters).` };
  const arrows = src.match(ARROW) ?? [];
  if (arrows.length === 0) return { ok: false, error: 'Separate the reactants from the products with ->, = or →, e.g. H2 + O2 -> H2O.' };
  if (arrows.length > 1) return { ok: false, error: 'Use only one arrow (->, = or →) between the reactants and the products.' };
  const [left, right] = src.split(ARROW);
  if (!left.trim()) return { ok: false, error: 'Add the reactants before the arrow.' };
  if (!right.trim()) return { ok: false, error: 'Add the products after the arrow.' };
  const terms: Term[] = [
    ...splitSide(left).map((raw) => ({ raw, side: 'reactant' as const })),
    ...splitSide(right).map((raw) => ({ raw, side: 'product' as const })),
  ];
  return { ok: true, terms };
}

/** Splits an equation at its arrow and parses every species. */
export function parseEquation(input: string, isElement: (s: string) => boolean): ParseResult {
  const split = splitEquation(input);
  if (!split.ok) return split;
  const species: Species[] = [];
  for (const { raw, side } of split.terms) {
    const sp = parseSpecies(raw, side, isElement);
    if (typeof sp === 'string') return { ok: false, error: sp };
    species.push(sp);
  }
  if (species.length > MAX_SPECIES) return { ok: false, error: `That equation has more than ${MAX_SPECIES} substances.` };

  const rows: string[] = [];
  for (const sp of species) for (const el of sp.counts.keys()) if (!rows.includes(el)) rows.push(el);
  if (species.some((s) => s.charge !== 0)) rows.push('charge');
  return { ok: true, species, rows };
}

/* ------------------------------------------------------------------ */
/* Verification: recount every atom                                    */
/* ------------------------------------------------------------------ */

export interface VerifyRow {
  /** Element symbol, or "charge". */
  row: string;
  reactants: bigint;
  products: bigint;
  ok: boolean;
}

/** Amount of one row (element atoms or charge) in one formula unit. */
const amount = (sp: Species, row: string) => (row === 'charge' ? sp.charge : (sp.counts.get(row) ?? 0));

/** Recounts each element (and the charge) on both sides for the given coefficients. */
export function verify(eq: ParsedEquation, coefficients: readonly (bigint | number)[]): { rows: VerifyRow[]; balanced: boolean } {
  const rows = eq.rows.map((row) => {
    let reactants = 0n;
    let products = 0n;
    eq.species.forEach((sp, i) => {
      const n = BigInt(amount(sp, row)) * BigInt(coefficients[i]);
      if (sp.side === 'reactant') reactants += n;
      else products += n;
    });
    return { row, reactants, products, ok: reactants === products };
  });
  return { rows, balanced: rows.every((r) => r.ok) && coefficients.every((c) => BigInt(c) > 0n) };
}

/* ------------------------------------------------------------------ */
/* Balancing                                                           */
/* ------------------------------------------------------------------ */

export interface Steps {
  /** One letter per species: a, b, c… */
  variables: string[];
  /** Coefficient matrix: rows = eq.rows, columns = species; products negated. */
  matrix: Frac[][];
  rref: Rref;
  free: number[];
  /** Null space basis, before scaling to integers. */
  basis: Frac[][];
  /** For a unique answer: the LCM the basis vector was multiplied by. */
  multiplier?: bigint;
}

/** How a coefficient the student typed compares with the answer. */
export type GivenCheck = 'none' | 'correct' | 'multiple' | 'wrong';

export type BalanceResult =
  | { status: 'error'; error: string }
  | ({
      status: 'balanced';
      coefficients: bigint[];
      verification: VerifyRow[];
      steps: Steps;
      given: GivenCheck;
    } & ParsedEquation)
  | ({ status: 'impossible'; reason: string; steps: Steps } & ParsedEquation)
  | ({
      status: 'ambiguous';
      /** Integer basis of the null space: each is a separate reaction hidden in the equation. */
      basis: bigint[][];
      /** One balanced form with every coefficient positive, if a small one exists. */
      example: bigint[] | null;
      verification: VerifyRow[] | null;
      steps: Steps;
    } & ParsedEquation);

const LETTERS = 'abcdefghijklmnopqrstuvwxyz';

export function balance(input: string, isElement: (s: string) => boolean): BalanceResult {
  const parsed = parseEquation(input, isElement);
  if (!parsed.ok) return { status: 'error', error: parsed.error };
  const eq: ParsedEquation = { species: parsed.species, rows: parsed.rows };
  const { species, rows } = eq;

  const matrix = rows.map((row) => species.map((sp) => frac(amount(sp, row) * (sp.side === 'reactant' ? 1 : -1))));
  const reduced = rref(matrix);
  const { basis, free } = nullSpace(reduced, species.length);
  const steps: Steps = { variables: species.map((_, i) => LETTERS[i]), matrix, rref: reduced, free, basis };
  const name = (sp: Species) => displayText(sp);

  // An element on one side only can never balance; say which, as that is the usual typo.
  for (const row of rows.filter((r) => r !== 'charge')) {
    const inR = species.some((s) => s.side === 'reactant' && s.counts.has(row));
    const inP = species.some((s) => s.side === 'product' && s.counts.has(row));
    if (inR !== inP)
      return {
        status: 'impossible',
        ...eq,
        steps,
        reason: `${row} appears only in the ${inR ? 'reactants' : 'products'}, so its atoms can never balance. Check each formula for a missing or extra element.`,
      };
  }

  if (basis.length === 0)
    return {
      status: 'impossible',
      ...eq,
      steps,
      reason: 'No set of coefficients balances every element at once. Check the formulas: one is probably wrong (a common slip is a wrong subscript, such as writing NaCl2 or AlO).',
    };

  if (basis.length > 1) {
    const ints = basis.map((v) => toIntegers(v).ints);
    const example = positiveCombination(ints);
    return {
      status: 'ambiguous',
      ...eq,
      steps,
      basis: ints,
      example,
      verification: example ? verify(eq, example).rows : null,
    };
  }

  const { ints, multiplier } = toIntegers(basis[0]);
  steps.multiplier = multiplier;
  const sign = ints.find((x) => x !== 0n)! < 0n ? -1n : 1n;
  const coefficients = ints.map((x) => x * sign);
  const zero = coefficients.findIndex((x) => x === 0n);
  if (zero >= 0)
    return {
      status: 'impossible',
      ...eq,
      steps,
      reason: `${name(species[zero])} would need a coefficient of 0: the equation only balances without it. Remove it, or check its formula.`,
    };
  const negative = coefficients.findIndex((x) => x < 0n);
  if (negative >= 0) {
    const sp = species[negative];
    return {
      status: 'impossible',
      ...eq,
      steps,
      reason: `The equation only balances with a negative coefficient for ${name(sp)}, which means it belongs on the other side of the arrow (as a ${sp.side === 'reactant' ? 'product' : 'reactant'}).`,
    };
  }

  const check = verify(eq, coefficients);
  if (!check.balanced) return { status: 'error', error: 'Internal check failed: the atoms did not recount equal. Please report this equation.' };

  return { status: 'balanced', ...eq, coefficients, verification: check.rows, steps, given: compareGiven(species, coefficients) };
}

function compareGiven(species: Species[], coefficients: bigint[]): GivenCheck {
  if (species.every((s) => s.given === null)) return 'none';
  const given = species.map((s) => BigInt(s.given ?? 1));
  if (given.every((g, i) => g === coefficients[i])) return 'correct';
  // Proportional (e.g. 4H2 + 2O2 → 4H2O): balanced, but not in lowest terms.
  if (given.every((g, i) => g * coefficients[0] === coefficients[i] * given[0])) return 'multiple';
  return 'wrong';
}

/**
 * For an ambiguous equation, the all-positive combination of the basis vectors
 * with the smallest coefficient sum, searching small integer weights. Null if
 * none is found (more than 3 independent reactions, or none with all positive).
 */
export function positiveCombination(basis: bigint[][], range = 6): bigint[] | null {
  const k = basis.length;
  if (k === 0 || k > 3) return null;
  const n = basis[0].length;
  let best: bigint[] | null = null;
  let bestSum = 0n;
  const weights = Array(k).fill(-range);
  for (;;) {
    const v = Array.from({ length: n }, (_, j) => weights.reduce((s, w, i) => s + BigInt(w) * basis[i][j], 0n));
    if (v.every((x) => x > 0n)) {
      const g = v.reduce((a, x) => gcd(a, x), 0n);
      const r = v.map((x) => x / g);
      const sum = r.reduce((a, x) => a + x, 0n);
      if (!best || sum < bestSum) {
        best = r;
        bestSum = sum;
      }
    }
    let i = 0;
    while (i < k && weights[i] === range) weights[i++] = -range;
    if (i === k) break;
    weights[i]++;
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

const SUBS = '₀₁₂₃₄₅₆₇₈₉';
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Charge as written after a formula: "3+", "−", "2−". */
const chargeLabel = (q: number) => (q === 0 ? '' : `${Math.abs(q) === 1 ? '' : Math.abs(q)}${q > 0 ? '+' : '−'}`);

/** Plain text with Unicode subscripts and superscripts: Fe₂(SO₄)₃, Fe³⁺(aq), e⁻. */
export function displayText(sp: Species): string {
  const f = sp.formula.replace(/[*.•]/g, '·').replace(/([A-Za-z)\]])(\d+)/g, (_, a: string, d: string) => a + [...d].map((c) => SUBS[+c]).join(''));
  const q = chargeLabel(sp.charge)
    .replace(/\d/g, (c) => SUPS[+c])
    .replace('+', '⁺')
    .replace('−', '⁻');
  return f + q + (sp.state ? `(${sp.state})` : '');
}

/** HTML with <sub> and <sup>: Fe<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub>. */
export function displayHtml(sp: Species): string {
  const f = esc(sp.formula.replace(/[*.•]/g, '·')).replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>');
  const q = sp.charge ? `<sup>${chargeLabel(sp.charge)}</sup>` : '';
  return f + q + (sp.state ? `<span class="eb-state">(${sp.state})</span>` : '');
}

const coefText = (c: bigint | number | undefined) => (c === undefined || BigInt(c) === 1n ? '' : String(c));

/** "2H₂ + O₂ → 2H₂O" (coefficients of 1 are left out, as in textbooks). */
export function equationText(species: Species[], coefficients?: readonly (bigint | number)[]): string {
  const side = (s: Side) =>
    species
      .map((sp, i) => ({ sp, i }))
      .filter(({ sp }) => sp.side === s)
      .map(({ sp, i }) => coefText(coefficients?.[i]) + displayText(sp))
      .join(' + ');
  return `${side('reactant')} → ${side('product')}`;
}

/** Same as equationText, as HTML; coefficients wrapped in <b class="eb-coef">. */
export function equationHtml(species: Species[], coefficients?: readonly (bigint | number)[]): string {
  const side = (s: Side) =>
    species
      .map((sp, i) => ({ sp, i }))
      .filter(({ sp }) => sp.side === s)
      .map(({ sp, i }) => {
        const c = coefText(coefficients?.[i]);
        return `<span class="eb-species">${c ? `<b class="eb-coef">${c}</b>` : ''}${displayHtml(sp)}</span>`;
      })
      .join(' <span class="eb-op">+</span> ');
  return `${side('reactant')} <span class="eb-op eb-arrow">→</span> ${side('product')}`;
}

/**
 * The conservation equation for one row in the variables, e.g. for H in
 * a·H2 + b·O2 → c·H2O: "2a = 2c". For charge, signs follow the charges.
 */
export function rowEquation(eq: ParsedEquation, row: string, variables: string[]): string {
  const side = (s: Side) => {
    const terms = eq.species
      .map((sp, i) => ({ n: amount(sp, row), v: variables[i], side: sp.side }))
      .filter((t) => t.side === s && t.n !== 0);
    if (!terms.length) return '0';
    return terms
      .map((t, k) => {
        const mag = Math.abs(t.n) === 1 ? t.v : `${Math.abs(t.n)}${t.v}`;
        if (k === 0) return t.n < 0 ? `−${mag}` : mag;
        return `${t.n < 0 ? '−' : '+'} ${mag}`;
      })
      .join(' ');
  };
  return `${side('reactant')} = ${side('product')}`;
}
