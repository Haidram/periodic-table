/**
 * Case correction for whole equations, used by the chemical equation balancer.
 *
 * Each term's formula gets its readings from interpretFormula (./caseCorrection.ts).
 * A formula that is valid as typed keeps its one reading. Where a term has
 * several, every combination across the equation is balanced, and only the
 * combinations that conserve atoms (balance, possibly in more than one way)
 * survive. For "ch4 + o2 -> co2 + h2o", Co₂ (cobalt) is dropped because no
 * cobalt appears on the other side, so CO₂ is chosen with no question asked.
 *
 *   one reading left per term  → corrected automatically (and marked as corrected)
 *   several readings remain    → the term needs the student to choose; nothing is guessed
 *
 * Coefficients, charges and state symbols are kept; only formula letters change case.
 */
import { balance, partsText, splitEquation, splitSpecies, type BalanceResult, type Side, type SpeciesParts } from './equationBalancer';
import { interpretFormula } from './caseCorrection';
import { parseFormula } from './formula';

export type TermStatus = 'valid' | 'corrected' | 'choose' | 'invalid';

export interface TermCase {
  side: Side;
  parts: SpeciesParts;
  /** The formula as typed. */
  typed: string;
  /** Readings to choose from (for 'choose'), or the one reading. Empty for 'invalid'. */
  options: string[];
  status: TermStatus;
  /** Formula used: the correction for 'corrected', otherwise what was typed. */
  formula: string;
}

export type CaseResolution =
  | { ok: false }
  | {
      ok: true;
      terms: TermCase[];
      /** The equation to balance: the input itself when nothing was corrected. */
      equation: string;
      corrected: boolean;
      needsChoice: boolean;
      /**
       * The term to ask about now: the first one still open. Only its options are
       * offered, so each option is guaranteed to have a balancing completion; once
       * it is chosen, the rest are resolved again with that choice fixed.
       */
      nextChoice: number | null;
      /** No capitalization of the open formulas balances; the fewest-changes reading is used and the result explains why it fails. */
      noneBalance: boolean;
      /** False when there were too many combinations to check every option against the reaction. */
      verified: boolean;
    };

/** Most combinations balanced to find the ones that conserve atoms. */
const MAX_COMBINATIONS = 1024;

/** The elements in a formula reading ("CoCl2" → Co, Cl). */
const elementsOf = (formula: string) => new Set(formula.match(/[A-Z][a-z]?/g) ?? []);

/** The equation written from its terms, with any formulas replaced: "2Fe + O2 -> Fe2O3". */
export function equationFromTerms(terms: TermCase[], formulas: (string | undefined)[] = []): string {
  const side = (s: Side) =>
    terms
      .map((t, i) => ({ t, i }))
      .filter(({ t }) => t.side === s)
      .map(({ t, i }) => partsText(t.parts, formulas[i] ?? t.formula))
      .join(' + ');
  return `${side('reactant')} -> ${side('product')}`;
}

/**
 * Cheap first pass: a reading that contains an element no reading on the other
 * side could supply can never balance, so it is dropped before any matrix work.
 * Repeats until nothing changes, since one removal can rule out another.
 */
function pruneByElements(terms: TermCase[]) {
  for (let changed = true; changed; ) {
    changed = false;
    const supply = (side: Side) => {
      const set = new Set<string>();
      for (const t of terms) if (t.side === side) for (const o of t.status === 'choose' ? t.options : [t.formula]) elementsOf(o).forEach((e) => set.add(e));
      return set;
    };
    const have = { reactant: supply('reactant'), product: supply('product') };
    for (const t of terms) {
      if (t.status !== 'choose') continue;
      const other = have[t.side === 'reactant' ? 'product' : 'reactant'];
      const kept = t.options.filter((o) => [...elementsOf(o)].every((e) => other.has(e)));
      if (kept.length === 0) return; // nothing can balance; the full check below will say so
      if (kept.length < t.options.length) {
        t.options = kept;
        changed = true;
      }
    }
  }
}

export function resolveEquationCase(input: string, isElement: (s: string) => boolean): CaseResolution {
  const split = splitEquation(input);
  if (!split.ok) return { ok: false };
  const terms: TermCase[] = [];
  for (const { raw, side } of split.terms) {
    const parts = splitSpecies(raw);
    if (typeof parts === 'string') return { ok: false };
    const typed = parts.core;
    // An electron (e^-) is not an element symbol; leave it to the parser.
    const { valid, options } = typed === 'e' ? { valid: true, options: ['e'] } : interpretFormula(typed, isElement);
    const status: TermStatus = valid ? 'valid' : options.length === 0 ? 'invalid' : options.length === 1 ? 'corrected' : 'choose';
    terms.push({ side, parts, typed, options, status, formula: status === 'corrected' ? options[0] : typed });
  }
  const settle = () =>
    terms.forEach((t) => {
      if (t.status === 'choose' && t.options.length === 1) {
        t.status = 'corrected';
        t.formula = t.options[0];
      }
    });

  let noneBalance = false;
  let verified = true;
  if (terms.some((t) => t.status === 'choose') && terms.every((t) => t.status !== 'invalid')) {
    pruneByElements(terms);
    settle();
    const open = terms.map((_, i) => i).filter((i) => terms[i].status === 'choose');
    const total = open.reduce((n, i) => n * terms[i].options.length, 1);
    if (!open.length) {
      // Pruning settled everything.
    } else if (total > MAX_COMBINATIONS) {
      verified = false;
    } else {
      // Balance every combination of the open readings; keep the ones that conserve atoms.
      const balanced: string[][] = [];
      const multiple: string[][] = [];
      for (let n = 0; n < total; n++) {
        const formulas: (string | undefined)[] = [];
        let k = n;
        for (const i of open) {
          const len = terms[i].options.length;
          formulas[i] = terms[i].options[k % len];
          k = Math.floor(k / len);
        }
        const r: BalanceResult = balance(equationFromTerms(terms, formulas), isElement);
        const tuple = open.map((i) => formulas[i]!);
        if (r.status === 'balanced') balanced.push(tuple);
        else if (r.status === 'ambiguous') multiple.push(tuple);
      }
      // A reading that balances as one reaction beats one that only balances as a mix of several.
      const survivors = balanced.length ? balanced : multiple;
      if (survivors.length) {
        open.forEach((i, j) => (terms[i].options = terms[i].options.filter((o) => survivors.some((s) => s[j] === o))));
      } else {
        // No reading balances. Asking would be pointless: use the fewest-changes reading, say so, and let the result explain.
        noneBalance = true;
        open.forEach((i) => (terms[i].options = terms[i].options.slice(0, 1)));
      }
      settle();
    }
  }

  const corrected = terms.some((t) => t.status === 'corrected');
  const first = terms.findIndex((t) => t.status === 'choose');
  return {
    ok: true,
    terms,
    corrected,
    needsChoice: first >= 0,
    nextChoice: first >= 0 ? first : null,
    noneBalance,
    verified,
    equation: corrected ? equationFromTerms(terms) : input,
  };
}

/**
 * Resolves capitalization, then balances. `result` is null when the student
 * must choose a reading first; otherwise it is the balance of the corrected
 * equation (or of the input as typed, which also reports any input errors).
 */
export function balanceInput(input: string, isElement: (s: string) => boolean): { resolution: CaseResolution; result: BalanceResult | null } {
  const resolution = resolveEquationCase(input, isElement);
  if (!resolution.ok) return { resolution, result: balance(input, isElement) };
  // A formula that no capitalization can fix is reported before asking about any other.
  const bad = resolution.terms.find((t) => t.status === 'invalid');
  if (bad) {
    const parsed = parseFormula(bad.typed, isElement);
    const error = parsed.ok
      ? 'That formula could not be read.'
      : /should be a capital letter/.test(parsed.error)
        ? `"${bad.typed}" is not a valid formula with any capitalization. Check the element symbols.`
        : `In "${bad.parts.text}": ${parsed.error}`;
    return { resolution, result: { status: 'error', error } };
  }
  if (resolution.needsChoice) return { resolution, result: null };
  return { resolution, result: balance(resolution.equation, isElement) };
}
