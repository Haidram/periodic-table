/**
 * Chemical formula parser shared by the molar mass calculator (src/lib/molarMass.ts)
 * and the chemical equation balancer (src/lib/equationBalancer.ts).
 *
 * Accepts element symbols with counts (H2SO4), brackets of any depth
 * (Ca(OH)2, K4[Fe(CN)6]), hydrates and adducts joined by ·, •, * or .
 * (CuSO4·5H2O), a leading coefficient on each part (5H2O), spaces, and
 * subscript digits pasted from other pages (H₂O).
 */

export type FormulaResult =
  | { ok: true; /** The formula as parsed: spaces removed, subscript digits made plain. */ formula: string; /** Atoms of each element, in order of first appearance. */ counts: Map<string, number> }
  | { ok: false; error: string };

const SUB_DIGITS = '₀₁₂₃₄₅₆₇₈₉';
export const MAX_FORMULA_LENGTH = 120;

/** Plain digits for subscript digits, no whitespace. */
export const normalizeFormula = (input: string) =>
  [...input.trim()]
    .map((c) => {
      const i = SUB_DIGITS.indexOf(c);
      return i >= 0 ? String(i) : c;
    })
    .join('')
    .replace(/\s+/g, '');

/**
 * Counts the atoms of each element in a formula. `isElement` decides which
 * symbols exist (all 118 on this site), so the parser holds no element data.
 */
export function parseFormula(input: string, isElement: (symbol: string) => boolean): FormulaResult {
  const src = normalizeFormula(input);
  if (!src) return { ok: false, error: 'Type a chemical formula, such as H2SO4.' };
  if (src.length > MAX_FORMULA_LENGTH) return { ok: false, error: `That formula is too long (over ${MAX_FORMULA_LENGTH} characters).` };

  let i = 0;
  const fail = (error: string): never => {
    throw new Error(error);
  };
  const readInt = () => {
    const m = /^\d+/.exec(src.slice(i));
    if (!m) return null;
    i += m[0].length;
    const n = Number(m[0]);
    if (n === 0) fail('A count of 0 is not allowed.');
    return n;
  };

  /** Parses up to a closing bracket (or the end of a part) and returns atom counts. */
  const group = (close: string | null): Map<string, number> => {
    const counts = new Map<string, number>();
    const add = (sym: string, n: number) => counts.set(sym, (counts.get(sym) ?? 0) + n);
    while (i < src.length) {
      const c = src[i];
      if (c === close) return counts;
      if (c === '(' || c === '[') {
        i++;
        const inner = group(c === '(' ? ')' : ']');
        if (i >= src.length) fail(`Missing a closing "${c === '(' ? ')' : ']'}".`);
        i++;
        const n = readInt() ?? 1;
        inner.forEach((v, k) => add(k, v * n));
      } else if (/[A-Z]/.test(c)) {
        const sym = /^[A-Z][a-z]?/.exec(src.slice(i))![0];
        if (!isElement(sym)) fail(`Unknown element "${sym}". Check the capitals: Co is cobalt, but CO is carbon and oxygen.`);
        i += sym.length;
        add(sym, readInt() ?? 1);
      } else if (/[a-z]/.test(c)) {
        fail(`"${c}" should be a capital letter. Element symbols start with a capital, e.g. Na, not na.`);
      } else if (c === ')' || c === ']') {
        fail(`There is a "${c}" without a matching opening bracket.`);
      } else if (/[·•*.]/.test(c) && close === null) {
        return counts;
      } else if (/\d/.test(c)) {
        fail('A number must follow an element or a closing bracket, e.g. H2O or (OH)2.');
      } else {
        fail(`"${c}" is not allowed in a formula.`);
      }
    }
    if (close) fail(`Missing a closing "${close}".`);
    return counts;
  };

  try {
    const totals = new Map<string, number>();
    for (;;) {
      const coeff = readInt() ?? 1;
      const part = group(null);
      if (part.size === 0) fail('Each part of the formula needs at least one element.');
      part.forEach((v, k) => totals.set(k, (totals.get(k) ?? 0) + v * coeff));
      if (i >= src.length) break;
      i++; // the · * . separator
      if (i >= src.length) fail('The formula ends with a separator. Add the next part, e.g. CuSO4·5H2O.');
    }
    return { ok: true, formula: src, counts: totals };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

const SUB = (d: string) => [...d].map((c) => SUB_DIGITS[Number(c)]).join('');

/** H2SO4 → H₂SO₄, CuSO4·5H2O → CuSO₄·5H₂O (leading coefficients stay full size). */
export const prettyFormula = (f: string) => f.replace(/[*.•]/g, '·').replace(/([A-Za-z)\]])(\d+)/g, (_, a: string, d: string) => a + SUB(d));
