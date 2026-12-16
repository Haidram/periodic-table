import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { elements } from '../data/elements';
import {
  balance,
  displayHtml,
  displayText,
  equationHtml,
  equationText,
  fAdd,
  fDiv,
  fMul,
  fSub,
  fText,
  frac,
  gcd,
  lcm,
  nullSpace,
  parseEquation,
  positiveCombination,
  rowEquation,
  rref,
  toIntegers,
  verify,
  type BalanceResult,
} from './equationBalancer';

const symbols = new Set(elements.map((e) => e.symbol));
const isElement = (s: string) => symbols.has(s);
const run = (eq: string) => balance(eq, isElement);
const balanced = (eq: string) => {
  const r = run(eq);
  if (r.status !== 'balanced') throw new Error(`${eq}: ${r.status} ${'error' in r ? r.error : 'reason' in r ? r.reason : ''}`);
  return r;
};
const coefs = (eq: string) => balanced(eq).coefficients.map(Number);
type Status<S extends BalanceResult['status']> = Extract<BalanceResult, { status: S }>;
const expectStatus = <S extends BalanceResult['status']>(eq: string, status: S) => {
  const r = run(eq);
  expect(r.status, `${eq}: ${'error' in r ? r.error : ''}`).toBe(status);
  return r as Status<S>;
};

describe('exact rational arithmetic', () => {
  it('keeps fractions in lowest terms with a positive denominator', () => {
    expect(frac(6, -8)).toEqual({ n: -3n, d: 4n });
    expect(frac(0, 5)).toEqual({ n: 0n, d: 1n });
    expect(() => frac(1, 0)).toThrow();
  });
  it('adds, subtracts, multiplies and divides exactly', () => {
    expect(fAdd(frac(1, 3), frac(1, 6))).toEqual(frac(1, 2));
    expect(fSub(frac(1, 3), frac(1, 2))).toEqual(frac(-1, 6));
    expect(fMul(frac(2, 3), frac(9, 4))).toEqual(frac(3, 2));
    expect(fDiv(frac(2, 3), frac(4, 9))).toEqual(frac(3, 2));
    // 0.1 + 0.2 style rounding cannot happen
    expect(fAdd(frac(1, 10), frac(2, 10))).toEqual(frac(3, 10));
  });
  it('handles numbers beyond floating-point precision', () => {
    const big = 2n ** 80n + 1n;
    expect(fMul(frac(big), frac(1, big))).toEqual(frac(1));
  });
  it('formats with a true minus sign', () => {
    expect(fText(frac(-1, 2))).toBe('−1/2');
    expect(fText(frac(4))).toBe('4');
  });
  it('computes gcd and lcm', () => {
    expect(gcd(12n, -18n)).toBe(6n);
    expect(lcm(4n, 6n)).toBe(12n);
    expect(lcm(0n, 6n)).toBe(0n);
  });
});

describe('matrix null space', () => {
  it('reduces to RREF and logs the row operations', () => {
    // H2 + O2 -> H2O : H: 2a − 2c = 0, O: 2b − c = 0
    const m = [
      [frac(2), frac(0), frac(-2)],
      [frac(0), frac(2), frac(-1)],
    ];
    const r = rref(m);
    expect(r.pivots).toEqual([0, 1]);
    expect(r.matrix.map((row) => row.map(fText))).toEqual([
      ['1', '0', '−1'],
      ['0', '1', '−1/2'],
    ]);
    expect(r.ops).toEqual(['R1 → R1 ÷ 2', 'R2 → R2 ÷ 2']);
    const { basis, free } = nullSpace(r, 3);
    expect(free).toEqual([2]);
    expect(basis[0].map(fText)).toEqual(['1', '1/2', '1']);
    expect(toIntegers(basis[0])).toEqual({ ints: [2n, 1n, 2n], multiplier: 2n });
  });
  it('swaps rows when a pivot is zero', () => {
    const r = rref([
      [frac(0), frac(1)],
      [frac(1), frac(0)],
    ]);
    expect(r.ops[0]).toBe('Swap R1 and R2');
    expect(r.pivots).toEqual([0, 1]);
  });
  it('does not change the input matrix', () => {
    const m = [[frac(2), frac(4)]];
    rref(m);
    expect(m[0][0]).toEqual(frac(2));
  });
});

describe('balance: textbook equations', () => {
  const cases: [string, number[]][] = [
    ['H2 + O2 -> H2O', [2, 1, 2]],
    ['CH4 + O2 -> CO2 + H2O', [1, 2, 1, 2]],
    ['C3H8 + O2 = CO2 + H2O', [1, 5, 3, 4]],
    ['C8H18 + O2 → CO2 + H2O', [2, 25, 16, 18]],
    ['C6H12O6 + O2 -> CO2 + H2O', [1, 6, 6, 6]],
    ['Fe + O2 → Fe2O3', [4, 3, 2]],
    ['Al + HCl -> AlCl3 + H2', [2, 6, 2, 3]],
    ['NH3 + O2 -> NO + H2O', [4, 5, 4, 6]],
    ['Cu + HNO3 -> Cu(NO3)2 + NO + H2O', [3, 8, 3, 2, 4]],
    ['KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O', [2, 16, 2, 2, 5, 8]],
    ['Ca3(PO4)2 + SiO2 + C -> CaSiO3 + P4 + CO', [2, 6, 10, 6, 1, 10]],
    ['Al2(SO4)3 + Ca(OH)2 -> Al(OH)3 + CaSO4', [1, 3, 2, 3]],
    ['Pb(NO3)2 -> PbO + NO2 + O2', [2, 2, 4, 1]],
    ['CuSO4·5H2O -> CuSO4 + H2O', [1, 1, 5]],
    ['NaHCO3 -> Na2CO3 + CO2 + H2O', [2, 1, 1, 1]],
    ['C2H5OH + O2 -> CO2 + H2O', [1, 3, 2, 3]],
    ['Fe2O3 + CO -> Fe + CO2', [1, 3, 2, 3]],
    ['H3PO4 + Ca(OH)2 -> Ca3(PO4)2 + H2O', [2, 3, 1, 6]],
    // A classic stress test with large coefficients
    ['K4[Fe(CN)6] + KMnO4 + H2SO4 -> KHSO4 + Fe2(SO4)3 + MnSO4 + HNO3 + CO2 + H2O', [10, 122, 299, 162, 5, 122, 60, 60, 188]],
  ];
  it.each(cases)('%s', (eq, expected) => {
    expect(coefs(eq)).toEqual(expected);
  });

  it('returns the smallest positive integers (GCD 1) and recounts every atom', () => {
    for (const [eq] of cases) {
      const r = balanced(eq);
      expect(r.coefficients.every((c) => c > 0n)).toBe(true);
      expect(r.coefficients.reduce((a, c) => gcd(a, c), 0n)).toBe(1n);
      expect(r.verification.every((v) => v.ok && v.reactants === v.products)).toBe(true);
      expect(verify(r, r.coefficients).balanced).toBe(true);
    }
  });

  it('balances a reaction for every one of the 118 elements', () => {
    // (For oxygen itself, O + O2 -> O2O is genuinely ambiguous, so it gets F2 instead.)
    for (const s of symbols) {
      if (s === 'O') expect(coefs('O + F2 -> OF2')).toEqual([1, 1, 1]);
      else expect(coefs(`${s} + O2 -> ${s}2O`)).toEqual([4, 1, 2]);
    }
  });
});

describe('balance: separators and input formats', () => {
  it.each(['H2 + O2 -> H2O', 'H2 + O2 = H2O', 'H2 + O2 → H2O', 'H2 + O2 --> H2O', 'H2 + O2 => H2O', 'H2 + O2 ⟶ H2O', 'H2+O2->H2O', 'H₂ + O₂ → H₂O', 'H2 + O2 <=> H2O', 'H2 + O2 ⇌ H2O'])(
    '%s',
    (eq) => expect(coefs(eq)).toEqual([2, 1, 2]),
  );

  it('keeps state symbols and ignores them for balancing', () => {
    const r = balanced('Zn(s) + HCl(aq) -> ZnCl2(aq) + H2(g)');
    expect(r.coefficients.map(Number)).toEqual([1, 2, 1, 1]);
    expect(r.species.map((s) => s.state)).toEqual(['s', 'aq', 'aq', 'g']);
    expect(equationText(r.species, r.coefficients)).toBe('Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g)');
  });

  it('does not mistake a group for a state symbol', () => {
    expect(coefs('Ca + H2O -> Ca(OH)2 + H2')).toEqual([1, 2, 1, 1]);
  });
});

describe('balance: ions and electrons', () => {
  it('balances charge as well as atoms', () => {
    const r = balanced('MnO4^- + Fe^2+ + H^+ -> Mn^2+ + Fe^3+ + H2O');
    expect(r.coefficients.map(Number)).toEqual([1, 5, 8, 1, 5, 4]);
    expect(r.rows.at(-1)).toBe('charge');
    const charge = r.verification.find((v) => v.row === 'charge')!;
    expect(charge).toEqual({ row: 'charge', reactants: 17n, products: 17n, ok: true });
  });
  it('balances half-reactions with electrons', () => {
    expect(coefs('Cr2O7^2- + H^+ + e^- -> Cr^3+ + H2O')).toEqual([1, 14, 6, 2, 7]);
    expect(coefs('Fe^3+ + e- -> Fe^2+')).toEqual([1, 1, 1]);
  });
  it('reads Unicode superscript charges', () => {
    const r = balanced('Fe³⁺ + e⁻ → Fe²⁺');
    expect(r.species.map((s) => s.charge)).toEqual([3, -1, 2]);
  });
  it('reads bare + and − charges where they cannot be a separator', () => {
    const r = balanced('Na+ + Cl- -> NaCl');
    expect(r.species.map((s) => s.charge)).toEqual([1, -1, 0]);
    expect(coefs('Ag^+ + Cl^- -> AgCl')).toEqual([1, 1, 1]);
    expect(coefs('H2O -> H^+ + OH-')).toEqual([1, 1, 1]);
    expect(coefs('Ba^2+ + SO4^2- -> BaSO4')).toEqual([1, 1, 1]);
  });
  it('accepts the sign before the number', () => {
    expect(parseEquation('Fe^+3 -> Fe^3+', isElement)).toMatchObject({ ok: true, species: [{ charge: 3 }, { charge: 3 }] });
  });
});

describe('balance: coefficients the student typed', () => {
  it('confirms a correct answer', () => {
    expect(balanced('2H2 + O2 -> 2H2O').given).toBe('correct');
  });
  it('spots a balanced answer that is not in lowest terms', () => {
    expect(balanced('4H2 + 2O2 -> 4H2O').given).toBe('multiple');
  });
  it('spots a wrong answer', () => {
    expect(balanced('3H2 + O2 -> 2H2O').given).toBe('wrong');
  });
  it('reports none when no coefficients were typed', () => {
    expect(balanced('H2 + O2 -> H2O').given).toBe('none');
  });
});

describe('balance: impossible and ambiguous equations', () => {
  it('names an element that appears on one side only', () => {
    const r = expectStatus('H2 + O2 -> NaOH', 'impossible');
    expect(r.reason).toMatch(/^Na appears only in the products/);
  });
  it('reports an equation with no solution at all', () => {
    const r = expectStatus('H2O -> H2O2', 'impossible');
    expect(r.reason).toMatch(/No set of coefficients/);
    expect(r.steps.basis).toHaveLength(0);
  });
  it('reports a substance that would need a coefficient of 0', () => {
    const r = expectStatus('NaOH + HCl -> NaCl + H2O + Cl2', 'impossible');
    expect(r.reason).toMatch(/^Cl₂ would need a coefficient of 0/);
  });
  it('reports a substance on the wrong side of the arrow', () => {
    // The real reaction is H2 + H2O2 → 2H2O, so H2O belongs with the products.
    const r = expectStatus('H2 + H2O -> H2O2', 'impossible');
    expect(r.reason).toMatch(/negative coefficient for H₂O,.*as a product/);
  });
  it('reports a charge that cannot balance', () => {
    expectStatus('Fe^3+ -> Fe^2+', 'impossible');
  });
  it('explains an equation with more than one independent balance', () => {
    const r = expectStatus('H2 + O2 -> H2O + H2O2', 'ambiguous');
    expect(r.basis).toHaveLength(2);
    expect(r.example).not.toBeNull();
    expect(r.verification!.every((v) => v.ok)).toBe(true);
    expect(r.example!.every((c) => c > 0n)).toBe(true);
  });
  it('finds a valid example for the permanganate–peroxide equation', () => {
    const r = expectStatus('KMnO4 + H2O2 + H2SO4 -> K2SO4 + MnSO4 + O2 + H2O', 'ambiguous');
    expect(verify(r, r.example!).balanced).toBe(true);
  });
  it('positiveCombination returns null when nothing is all positive', () => {
    expect(positiveCombination([[1n, -1n]])).toBeNull();
    expect(positiveCombination([])).toBeNull();
  });
});

describe('balance: input errors', () => {
  const err = (eq: string) => {
    const r = expectStatus(eq, 'error');
    return r.error;
  };
  it.each([
    ['', /Type a chemical equation/],
    ['H2 + O2', /Separate the reactants/],
    ['H2 -> O2 -> H2O', /only one arrow/],
    ['-> H2O', /Add the reactants/],
    ['H2 + O2 ->', /Add the products/],
    ['+ H2 -> H2', /empty term/],
    ['h2 + o2 -> h2o', /capital/],
    ['Xy + O2 -> XyO', /Unknown element "Xy"/],
    ['Ca(OH2 -> CaO + H2O', /Missing a closing/],
    ['SO42- + H^+ -> HSO4^-', /caret/],
    ['0H2 + O2 -> H2O', /coefficient of 0/],
    ['e -> H', /electron/],
    ['H2 + 3 -> H2O', /is a number/],
    ['H2 + O2 -> ' + 'H2O + '.repeat(80) + 'H2O', /too long/],
    [Array.from({ length: 21 }, () => 'H2').join(' + ') + ' -> H2', /more than 20/],
  ])('%s', (eq, message) => {
    expect(err(eq)).toMatch(message);
  });
});

describe('formatting', () => {
  const r = balanced('Fe2(SO4)3 + KOH -> K2SO4 + Fe(OH)3');
  it('writes Unicode subscripts in text', () => {
    expect(equationText(r.species, r.coefficients)).toBe('Fe₂(SO₄)₃ + 6KOH → 3K₂SO₄ + 2Fe(OH)₃');
    expect(equationText(r.species)).toBe('Fe₂(SO₄)₃ + KOH → K₂SO₄ + Fe(OH)₃');
  });
  it('writes <sub> and <sup> in HTML and escapes nothing unsafe', () => {
    expect(displayHtml(r.species[0])).toBe('Fe<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub>');
    const ion = balanced('Fe^3+ + e^- -> Fe^2+');
    expect(displayHtml(ion.species[0])).toBe('Fe<sup>3+</sup>');
    expect(displayText(ion.species[1])).toBe('e⁻');
    expect(equationHtml(r.species, r.coefficients)).toContain('<b class="eb-coef">6</b>KOH');
  });
  it('writes the conservation equation for each element', () => {
    const h = balanced('H2 + O2 -> H2O');
    expect(rowEquation(h, 'H', h.steps.variables)).toBe('2a = 2c');
    expect(rowEquation(h, 'O', h.steps.variables)).toBe('2b = c');
    const ion = balanced('MnO4^- + Fe^2+ + H^+ -> Mn^2+ + Fe^3+ + H2O');
    expect(rowEquation(ion, 'charge', ion.steps.variables)).toBe('−a + 2b + c = 2d + 3e');
  });
});

describe('safety', () => {
  it('never uses eval, Function or the network', () => {
    for (const file of ['./equationBalancer.ts', './formula.ts']) {
      const src = readFileSync(new URL(file, import.meta.url), 'utf8');
      expect(src).not.toMatch(/\beval\s*\(|new Function|\bfetch\s*\(|XMLHttpRequest/);
    }
  });
});
