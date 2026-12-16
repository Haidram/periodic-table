import { describe, expect, it } from 'vitest';
import { elements } from '../data/elements';
import { normalizeFormula, parseFormula, prettyFormula } from './formula';
import { molarMass, type MassTable } from './molarMass';

const symbols = new Set(elements.map((e) => e.symbol));
const isElement = (s: string) => symbols.has(s);
const counts = (f: string) => {
  const r = parseFormula(f, isElement);
  if (!r.ok) throw new Error(r.error);
  return Object.fromEntries(r.counts);
};
const error = (f: string) => {
  const r = parseFormula(f, isElement);
  if (r.ok) throw new Error(`Expected ${f} to fail`);
  return r.error;
};

describe('parseFormula', () => {
  it('has all 118 elements to check against', () => {
    expect(symbols.size).toBe(118);
  });

  it('parses every element symbol, alone and with a count', () => {
    for (const s of symbols) {
      expect(counts(s)).toEqual({ [s]: 1 });
      expect(counts(`${s}3`)).toEqual({ [s]: 3 });
    }
  });

  it('counts simple formulas', () => {
    expect(counts('H2O')).toEqual({ H: 2, O: 1 });
    expect(counts('C6H12O6')).toEqual({ C: 6, H: 12, O: 6 });
    expect(counts('NaCl')).toEqual({ Na: 1, Cl: 1 });
  });

  it('multiplies groups in parentheses and brackets, at any depth', () => {
    expect(counts('Ca(OH)2')).toEqual({ Ca: 1, O: 2, H: 2 });
    expect(counts('Al2(SO4)3')).toEqual({ Al: 2, S: 3, O: 12 });
    expect(counts('K4[Fe(CN)6]')).toEqual({ K: 4, Fe: 1, C: 6, N: 6 });
    expect(counts('[Co(NH3)6]Cl3')).toEqual({ Co: 1, N: 6, H: 18, Cl: 3 });
    expect(counts('((CH3)3C)2O')).toEqual({ C: 8, H: 18, O: 1 });
  });

  it('adds hydrate parts with their leading coefficient', () => {
    expect(counts('CuSO4·5H2O')).toEqual({ Cu: 1, S: 1, O: 9, H: 10 });
    expect(counts('CuSO4*5H2O')).toEqual(counts('CuSO4·5H2O'));
    expect(counts('CuSO4.5H2O')).toEqual(counts('CuSO4·5H2O'));
  });

  it('accepts subscript digits and spaces', () => {
    expect(counts('H₂SO₄')).toEqual({ H: 2, S: 1, O: 4 });
    expect(counts(' Ca (OH) 2 ')).toEqual({ Ca: 1, O: 2, H: 2 });
    expect(normalizeFormula(' H₂ O ')).toBe('H2O');
  });

  it('explains mistakes', () => {
    expect(error('')).toMatch(/Type a chemical formula/);
    expect(error('h2o')).toMatch(/capital/);
    expect(error('Xx2')).toMatch(/Unknown element "Xx"/);
    expect(error('Ca(OH2')).toMatch(/Missing a closing "\)"/);
    expect(error('K4[Fe(CN)6')).toMatch(/Missing a closing "\]"/);
    expect(error('CaOH)2')).toMatch(/without a matching opening/);
    expect(error('H0')).toMatch(/count of 0/);
    expect(error('CuSO4·')).toMatch(/ends with a separator/);
    expect(error('H2O!')).toMatch(/not allowed/);
    expect(error('H'.repeat(121))).toMatch(/too long/);
  });
});

describe('prettyFormula', () => {
  it('writes subscripts but keeps hydrate coefficients full size', () => {
    expect(prettyFormula('H2SO4')).toBe('H₂SO₄');
    expect(prettyFormula('CuSO4*5H2O')).toBe('CuSO₄·5H₂O');
  });
});

describe('molarMass (uses the shared parser)', () => {
  const table: MassTable = Object.fromEntries(elements.map((e) => [e.symbol, [e.name, e.mass]]));
  it('still calculates as before', () => {
    const r = molarMass('H2SO4', table);
    expect(r.ok && r.total).toBeCloseTo(98.072, 2);
    const h = molarMass('CuSO4·5H2O', table);
    expect(h.ok && h.total).toBeCloseTo(249.68, 1);
  });
  it('passes parser errors through', () => {
    expect(molarMass('na', table)).toEqual({ ok: false, error: expect.stringMatching(/capital/) });
  });
});
