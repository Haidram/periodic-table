/**
 * Case-insensitive formula input for every chemistry calculator.
 *
 * Students type "h2o", "NACL" or "co2". Element symbols are case-sensitive
 * (Co is cobalt, CO is carbon + oxygen), so a wrongly capitalized formula can
 * mean several things. interpretFormula lists every valid reading:
 *
 *   - A formula that is already valid as typed is returned unchanged and alone.
 *     It is never "corrected", so CO stays carbon monoxide and Co stays cobalt.
 *   - Otherwise each run of letters is split into element symbols in every
 *     possible way (dynamic programming over the run: at each position try a
 *     1- or 2-letter symbol, memoized by position), the runs are combined, and
 *     every candidate is checked with the real formula parser.
 *
 * Only the case of letters changes: digits, brackets, hydrate dots, spaces and
 * coefficients are kept exactly. Valid symbols come from the caller's
 * isElement (the site's 118-element dataset), and there is no list of
 * compounds, so no reading is preferred because it "looks familiar".
 *
 * Choosing between readings is left to the caller: the equation balancer uses
 * atom conservation (src/lib/equationCase.ts), the molar mass calculator shows
 * "Did you mean" buttons (src/lib/molarMass.ts).
 */
import { MAX_FORMULA_LENGTH, parseFormula } from './formula';

export interface Interpretations {
  /** True when the formula is valid exactly as typed (then `options` is just the input). */
  valid: boolean;
  /** Valid readings, fewest changed letters first. Empty when no capitalization works. */
  options: string[];
}

interface Partial {
  text: string;
  /** Letters whose case differs from what was typed. */
  cost: number;
}

/** Caps that keep the search small for very long or very ambiguous input. */
const MAX_PER_RUN = 256;
const MAX_COMBINED = 1024;

/** Letters whose case differs between two strings of the same length. */
export const caseChanges = (a: string, b: string) => [...a].reduce((n, c, i) => n + (c === b[i] ? 0 : 1), 0);

/** The symbol spelled by these letters in any case ("cl" → "Cl"), or null if no element has it. */
function symbolFor(letters: string, isElement: (s: string) => boolean): string | null {
  const sym = letters[0].toUpperCase() + letters.slice(1).toLowerCase();
  return isElement(sym) ? sym : null;
}

/** Every way to write one run of letters as element symbols, cheapest first. */
export function splitLetters(run: string, isElement: (s: string) => boolean): Partial[] {
  const memo = new Map<number, Partial[]>();
  const from = (i: number): Partial[] => {
    if (i === run.length) return [{ text: '', cost: 0 }];
    const cached = memo.get(i);
    if (cached) return cached;
    const out: Partial[] = [];
    for (const len of [1, 2]) {
      if (i + len > run.length) continue;
      const typed = run.slice(i, i + len);
      const sym = symbolFor(typed, isElement);
      if (!sym) continue;
      const cost = caseChanges(typed, sym);
      for (const rest of from(i + len)) out.push({ text: sym + rest.text, cost: cost + rest.cost });
    }
    out.sort((a, b) => a.cost - b.cost);
    const kept = out.slice(0, MAX_PER_RUN);
    memo.set(i, kept);
    return kept;
  };
  return from(0);
}

/** All valid capitalizations of a formula (see the file comment). */
export function interpretFormula(input: string, isElement: (s: string) => boolean): Interpretations {
  if (parseFormula(input, isElement).ok) return { valid: true, options: [input] };
  if (!input.trim() || input.length > MAX_FORMULA_LENGTH || !/[A-Za-z]/.test(input)) return { valid: false, options: [] };

  let combined: Partial[] = [{ text: '', cost: 0 }];
  for (const part of input.split(/([A-Za-z]+)/)) {
    if (!part) continue;
    const options = /^[A-Za-z]+$/.test(part) ? splitLetters(part, isElement) : [{ text: part, cost: 0 }];
    if (!options.length) return { valid: false, options: [] };
    combined = combined
      .flatMap((c) => options.map((o) => ({ text: c.text + o.text, cost: c.cost + o.cost })))
      .sort((a, b) => a.cost - b.cost)
      .slice(0, MAX_COMBINED);
  }
  const options = [...new Set(combined.filter((c) => parseFormula(c.text, isElement).ok).map((c) => c.text))];
  return { valid: false, options };
}
