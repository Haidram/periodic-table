/**
 * Compound and element names for the molar mass calculator, both ways:
 * formula → name (shown with the result) and name → formula (so "glucose" or
 * "baking soda" works as input). Names come only from src/data/compounds.ts
 * and the element data; nothing is generated.
 */
import { COMPOUNDS } from '../data/compounds';
import { molarMass, suggestions, type MassTable, type Result, type Suggestion } from './molarMass';
import { spell } from './units';

export interface NameInfo {
  name: string;
  /** Other compounds share this molecular formula. */
  shared?: boolean;
  /** A single element, named from the element data (no correction form). */
  element?: boolean;
}

/** One spelling of a formula for matching: H₂O → H2O, CuSO4*5H2O → CuSO4·5H2O, spaces removed. */
export const normalizeFormula = (s: string) =>
  s
    .replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 0x2080))
    .replace(/\s+/g, '')
    .replace(/[*.•]/g, '·');

/** Name as a lookup key: case, spaces and hyphens ignored; "sulph" and US spellings match too. */
const nameKey = (s: string) => spell(s, 'us').toLowerCase().replace(/sulph/g, 'sulf').replace(/[\s\-–]/g, '');

export function makeNamer(table: MassTable) {
  const byFormula = new Map(COMPOUNDS.map((c) => [normalizeFormula(c.formula), c]));
  const byName = new Map<string, string>();
  /** Everything a visitor might type, for "Did you mean" suggestions: [display name, key]. */
  const searchable: { label: string; key: string }[] = [];
  const index = (label: string, formula: string) => {
    const key = nameKey(label);
    if (byName.has(key)) return;
    byName.set(key, formula);
    searchable.push({ label, key });
  };
  // Element names first, so "bromine" is Br, not Br₂.
  Object.entries(table).forEach(([symbol, [name]]) => index(name, symbol));
  COMPOUNDS.forEach((c) => [c.name, ...(c.aka ?? [])].forEach((n) => index(n, c.formula)));

  return {
    /** Name for a formula the list knows, else null. */
    nameOf(formula: string): NameInfo | null {
      const f = normalizeFormula(formula);
      const c = byFormula.get(f);
      if (c) return { name: c.name, shared: c.shared };
      if (table[f]) return { name: table[f][0], element: true };
      return null;
    },
    /** Formula for a typed name ("glucose", "Baking soda", "aluminum"), else null. */
    formulaFor(text: string): string | null {
      return byName.get(nameKey(text)) ?? null;
    },
    /** Known names that start with or contain what was typed, best first. */
    similarNames(text: string, max = 3): string[] {
      const q = nameKey(text);
      if (q.length < 3 || !/[a-z]{3}/.test(q)) return [];
      const starts = searchable.filter((s) => s.key.startsWith(q));
      const contains = searchable.filter((s) => !s.key.startsWith(q) && s.key.includes(q));
      return [...starts, ...contains].slice(0, max).map((s) => s.label);
    },
  };
}

export type Namer = ReturnType<typeof makeNamer>;

/**
 * What the calculator shows for one input: the result, the compound's name when the
 * list knows it, and "Did you mean" options when the input can't be read.
 * Input can be a formula ("H2SO4") or a known name ("sulfuric acid", "zinc").
 */
export function solve(text: string, table: MassTable, namer: Namer) {
  let r: Result = molarMass(text, table);
  if (!r.ok) {
    const f = namer.formulaFor(text);
    if (f) r = molarMass(f, table);
  }
  if (r.ok) return { r, name: namer.nameOf(r.formula), suggest: [] as Suggestion[] };

  const suggest: Suggestion[] = [
    ...suggestions(text, table).map((value) => ({ value, kind: 'formula' as const })),
    ...namer.similarNames(text).map((value) => ({ value, kind: 'name' as const })),
  ].slice(0, 3);
  // A word rather than a formula: say so instead of "x should be a capital letter".
  if (/[a-z]{3}/.test(text) && !suggest.some((s) => s.kind === 'formula')) {
    r = { ok: false, error: `No compound called “${text.trim().slice(0, 60)}” is on our list. Try its formula, e.g. C6H12O6 for glucose.` };
  }
  return { r, name: null, suggest };
}
