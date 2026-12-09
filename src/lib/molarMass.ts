/**
 * Molar mass from a chemical formula. Shared by the molar mass calculator page
 * (server-rendered worked examples) and its client script (live results).
 *
 * Accepts element symbols with counts (H2SO4), brackets of any depth
 * (Ca(OH)2, K4[Fe(CN)6]), hydrates and adducts joined by ·, •, * or .
 * (CuSO4·5H2O), a leading coefficient on each part (5H2O), spaces, and
 * subscript digits pasted from other pages (H₂O).
 */

import { spell } from './units';

/** Symbol → [name, standard atomic weight in g/mol]. */
export type MassTable = Record<string, [name: string, mass: number]>;

export interface Row {
  symbol: string;
  name: string;
  atoms: number;
  /** Atomic mass, g/mol. */
  mass: number;
  subtotal: number;
  /** Share of the total mass, 0–100. */
  percent: number;
}

export type Result = { ok: true; formula: string; total: number; rows: Row[] } | { ok: false; error: string };

const SUB_DIGITS = '₀₁₂₃₄₅₆₇₈₉';
const MAX_LENGTH = 120;

export function molarMass(input: string, table: MassTable): Result {
  const src = [...input.trim()]
    .map((c) => {
      const i = SUB_DIGITS.indexOf(c);
      return i >= 0 ? String(i) : c;
    })
    .join('')
    .replace(/\s+/g, '');
  if (!src) return { ok: false, error: 'Type a chemical formula, such as H2SO4.' };
  if (src.length > MAX_LENGTH) return { ok: false, error: `That formula is too long (over ${MAX_LENGTH} characters).` };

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
        if (!table[sym]) fail(`Unknown element "${sym}". Check the capitals: Co is cobalt, but CO is carbon and oxygen.`);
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
    const rows = [...totals].map(([symbol, atoms]) => {
      const [name, mass] = table[symbol];
      return { symbol, name, atoms, mass, subtotal: mass * atoms, percent: 0 };
    });
    const total = rows.reduce((s, r) => s + r.subtotal, 0);
    rows.forEach((r) => (r.percent = (r.subtotal / total) * 100));
    return { ok: true, formula: src, total, rows };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/**
 * For a formula that fails only because of its capitals, the closest valid
 * re-capitalisations, best first: "h2so4" → ["H2SO4"], "co2" → ["Co2", "CO2"],
 * "NACL" → ["NaCl"]. Each run of letters is split into element symbols in every
 * possible way; candidates that change the fewest letters come first, and only
 * ones that the calculator accepts are returned.
 */
export function suggestions(input: string, table: MassTable, max = 3): string[] {
  const text = input.trim();
  if (!text || text.length > MAX_LENGTH || molarMass(text, table).ok) return [];
  const lower = new Map(Object.keys(table).map((s) => [s.toLowerCase(), s]));
  type Option = { text: string; cost: number };
  const changed = (a: string, b: string) => [...a].reduce((n, c, i) => n + (c === b[i] ? 0 : 1), 0);

  /** Every way to write one run of letters as element symbols, cheapest first. */
  const splitRun = (run: string): Option[] => {
    const memo = new Map<number, Option[]>();
    const from = (i: number): Option[] => {
      if (i === run.length) return [{ text: '', cost: 0 }];
      if (memo.has(i)) return memo.get(i)!;
      const out: Option[] = [];
      for (const len of [1, 2]) {
        if (i + len > run.length) continue;
        const sym = lower.get(run.slice(i, i + len).toLowerCase());
        if (!sym) continue;
        const cost = changed(run.slice(i, i + len), sym);
        for (const rest of from(i + len)) out.push({ text: sym + rest.text, cost: cost + rest.cost });
      }
      out.sort((a, b) => a.cost - b.cost);
      memo.set(i, out.slice(0, max * 2));
      return memo.get(i)!;
    };
    return from(0);
  };

  // Combine the runs (and the text between them), keeping the cheapest few.
  let beam: Option[] = [{ text: '', cost: 0 }];
  for (const part of text.split(/([A-Za-z]+)/)) {
    if (!part) continue;
    const options = /^[A-Za-z]+$/.test(part) ? splitRun(part) : [{ text: part, cost: 0 }];
    if (!options.length) return [];
    beam = beam
      .flatMap((b) => options.map((o) => ({ text: b.text + o.text, cost: b.cost + o.cost })))
      .sort((a, b) => a.cost - b.cost)
      .slice(0, max * 4);
  }
  const valid = [...new Set(beam.filter((b) => b.text !== text && molarMass(b.text, table).ok).map((b) => b.text))];
  // Well-known compounds win ties of intent, e.g. "co2" is far more likely CO₂ than Co₂.
  const common = (s: string) => (COMMON.has(s.replace(/\s+/g, '')) ? 0 : 1);
  return valid.sort((a, b) => common(a) - common(b)).slice(0, max);
}

/** Formulas students type most, used only to order "Did you mean" suggestions. */
const COMMON = new Set([
  'CO', 'CO2', 'NO', 'NO2', 'N2O', 'SO2', 'SO3', 'HF', 'HCl', 'HBr', 'HI', 'H2O', 'H2O2', 'NH3', 'CH4', 'C2H6', 'C2H5OH',
  'C6H12O6', 'C12H22O11', 'NaCl', 'NaOH', 'KOH', 'KCl', 'CaCO3', 'CaO', 'Ca(OH)2', 'MgO', 'H2SO4', 'HNO3', 'H3PO4',
  'NaHCO3', 'Na2CO3', 'KMnO4', 'CuSO4', 'Fe2O3', 'Al2O3', 'SiO2', 'O2', 'N2', 'H2', 'Cl2', 'O3',
]);

/** Trims floating-point noise, e.g. 63.996000000000002 → "63.996". */
export const trimNum = (n: number, digits = 4) => String(Number(n.toFixed(digits)));

/** Molar mass to 2 decimals, e.g. "98.07". */
export const fixed2 = (n: number) => n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Both spellings side by side; CSS shows the one picked by the UK/US toggle. */
const bothSpellings = (name: string) => {
  const uk = spell(name, 'uk');
  const us = spell(name, 'us');
  return uk === us ? esc(uk) : `<span class="u-uk">${esc(uk)}</span><span class="u-us">${esc(us)}</span>`;
};

/** Atomic mass as printed: whole numbers are mass numbers of the most stable isotope, shown in brackets. */
export const massLabel = (m: number) => (Number.isInteger(m) ? `[${m}]` : String(m));

/** A "Did you mean" option: a re-capitalised formula, or a known compound / element name. */
export type Suggestion = { value: string; kind: 'formula' | 'name' };

export interface ResultOptions {
  /** Maps an element name to its page URL. */
  elementHref: (name: string) => string;
  /** Shown under an error. */
  suggest?: Suggestion[];
  /** Name of the compound, when the reviewed list knows it. */
  name?: { name: string; shared?: boolean; element?: boolean } | null;
  /** Add the "suggest a name" form under a result (needs the page script). */
  fixForm?: boolean;
}

/**
 * Result markup for the calculator: total plus a breakdown table. Used for the
 * server-rendered default and for every live update, so both look the same.
 */
export function resultHtml(r: Result, { elementHref, suggest = [], name = null, fixForm = false }: ResultOptions): string {
  if (!r.ok) {
    const options = suggest
      .map((s) =>
        s.kind === 'formula'
          ? `<button type="button" class="mm-suggest font-mono" data-mm-suggest="${esc(s.value)}" translate="no">${esc(prettyFormula(s.value))}</button>`
          : `<button type="button" class="mm-suggest" data-mm-suggest="${esc(s.value)}">${bothSpellings(s.value)}</button>`,
      )
      .join(' or ');
    const hint = options ? `<p class="mt-2 text-sm text-body">Did you mean ${options}?</p>` : '';
    return `<p class="mm-error" role="alert">${esc(r.error)}</p>${hint}`;
  }
  const rows = r.rows
    .map(
      (x) => `<tr>
        <td><a href="${esc(elementHref(x.name))}"><strong translate="no">${x.symbol}</strong> <span class="mm-el-name">(${bothSpellings(x.name)})</span></a></td>
        <td class="tabular-nums">${x.atoms}</td>
        <td class="tabular-nums">${massLabel(x.mass)}</td>
        <td class="tabular-nums">${trimNum(x.subtotal)}</td>
        <td class="tabular-nums">${x.percent.toFixed(2)}%</td>
      </tr>`,
    )
    .join('');
  const synthetic = r.rows.some((x) => Number.isInteger(x.mass))
    ? '<p class="mt-3 text-xs text-mute">[ ] Mass number of the most stable isotope, used for elements with no standard atomic weight.</p>'
    : '';
  const nameHtml = name
    ? ` <span class="text-mute">·</span> <span class="font-medium text-ink" data-mm-name>${bothSpellings(name.name)}</span>${
        name.shared ? ' <span class="text-xs text-mute">(other compounds share this formula)</span>' : ''
      }`
    : '';
  const fix = fixForm && !name?.element ? fixFormHtml(r.formula, name?.name ?? null) : '';
  return `<p class="mm-total tabular-nums">${fixed2(r.total)} <span class="mm-total-unit">g/mol</span></p>
    <p class="mm-of">Molar mass of <span class="mm-formula" translate="no">${esc(prettyFormula(r.formula))}</span>${nameHtml}</p>
    <h3 class="mm-breakdown-title">Element breakdown</h3>
    <div class="mm-table-wrap">
      <table class="data-table mm-table">
        <caption class="sr-only">Molar mass breakdown by element</caption>
        <thead><tr><th scope="col">Element</th><th scope="col">Atoms</th><th scope="col">Atomic mass (g/mol)</th><th scope="col">Subtotal (g/mol)</th><th scope="col">% by mass</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><th scope="row">Total</th><td></td><td></td><td class="tabular-nums">${trimNum(r.total)}</td><td class="tabular-nums">100%</td></tr></tfoot>
      </table>
    </div>${synthetic}${fix}`;
}

/**
 * "Suggest a name" form. Submissions go to /api/compound-name (worker/index.js),
 * are compiled for review by scripts/compound-corrections.mjs, and change nothing
 * on the site until a reviewed fix is made in src/data/compounds.ts.
 */
function fixFormHtml(formula: string, current: string | null): string {
  const label = current ? 'Is this name wrong? Suggest a correction' : 'Know the name of this compound? Suggest it';
  return `<details class="mm-fix mt-4">
    <summary class="cursor-pointer text-sm text-body hover:text-ink"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6.25"></circle><path d="M8 7.25v4M8 4.9v.1"></path></svg><span>${label}</span></summary>
    <form class="mt-3 grid gap-3" data-mm-fix>
      <input type="hidden" name="formula" value="${esc(normalizeForKey(formula))}" />
      <input type="hidden" name="current" value="${esc(current ?? '')}" />
      <p class="hidden"><label>Leave this field empty <input name="website" tabindex="-1" autocomplete="off" /></label></p>
      <label class="grid gap-1 text-sm font-medium text-ink"><span>Correct name for <span translate="no">${esc(prettyFormula(formula))}</span></span>
        <input name="name" required maxlength="100" autocomplete="off" class="mm-field" placeholder="e.g. Copper(II) chloride" />
      </label>
      <label class="grid gap-1 text-sm font-medium text-ink"><span>Source or note <span class="font-normal text-mute">(optional)</span></span>
        <input name="note" maxlength="300" autocomplete="off" class="mm-field" placeholder="A textbook, or why the name is different" />
      </label>
      <p class="text-xs text-mute">We review every suggestion before changing anything. Please don't include personal details.</p>
      <div class="flex flex-wrap items-center gap-3">
        <button type="submit" class="mm-btn-primary inline-flex h-9 items-center rounded-[10px] px-4 text-sm font-medium">Send suggestion</button>
        <span class="text-sm text-body" role="status" data-mm-fix-status></span>
      </div>
    </form>
  </details>`;
}

/** Same as compoundNames.normalizeFormula; kept here so the worker-facing value matches the list's keys. */
const normalizeForKey = (s: string) => s.replace(/\s+/g, '').replace(/[*.•]/g, '·');

const SUB = (d: string) => [...d].map((c) => SUB_DIGITS[Number(c)]).join('');

/** H2SO4 → H₂SO₄, CuSO4·5H2O → CuSO₄·5H₂O (leading coefficients stay full size). */
export const prettyFormula = (f: string) => f.replace(/[*.•]/g, '·').replace(/([A-Za-z)\]])(\d+)/g, (_, a: string, d: string) => a + SUB(d));
