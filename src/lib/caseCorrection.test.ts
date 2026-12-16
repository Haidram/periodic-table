import { describe, expect, it } from 'vitest';
import { elements } from '../data/elements';
import { caseChanges, interpretFormula, splitLetters } from './caseCorrection';
import { balanceInput, equationFromTerms, resolveEquationCase } from './equationCase';
import { equationText } from './equationBalancer';
import { previewHtml } from './equationBalancerView';
import { suggestions, type MassTable } from './molarMass';

const symbols = new Set(elements.map((e) => e.symbol));
const isElement = (s: string) => symbols.has(s);
const options = (f: string) => interpretFormula(f, isElement).options;

/** Balanced answer as text, after case correction. */
const solved = (eq: string) => {
  const { result } = balanceInput(eq, isElement);
  if (!result || result.status !== 'balanced') throw new Error(`${eq}: ${result ? result.status : 'needs a choice'}`);
  return equationText(result.species, result.coefficients);
};
const resolved = (eq: string) => {
  const r = resolveEquationCase(eq, isElement);
  if (!r.ok) throw new Error(`${eq} did not split`);
  return r;
};

describe('interpretFormula', () => {
  it('keeps a formula that is valid as typed, and only that', () => {
    expect(interpretFormula('CO', isElement)).toEqual({ valid: true, options: ['CO'] });
    expect(interpretFormula('Co', isElement)).toEqual({ valid: true, options: ['Co'] });
    expect(interpretFormula('NaCl', isElement)).toEqual({ valid: true, options: ['NaCl'] });
    // Valid but unusual stays as typed: never "corrected" toward a familiar compound.
    expect(interpretFormula('Hf', isElement)).toEqual({ valid: true, options: ['Hf'] });
    expect(interpretFormula('SN', isElement)).toEqual({ valid: true, options: ['SN'] });
  });

  it('corrects lowercase formulas with one reading', () => {
    expect(options('h2o')).toEqual(['H2O']);
    expect(options('fe2o3')).toEqual(['Fe2O3']);
    expect(options('nacl')).toEqual(['NaCl']);
    expect(options('ch4')).toEqual(['CH4']);
    expect(options('o2')).toEqual(['O2']);
  });

  it('corrects uppercase and mixed-case formulas', () => {
    expect(options('NACL')).toEqual(['NaCl']);
    expect(options('HCL')).toEqual(['HCl']);
    expect(options('CL2')).toEqual(['Cl2']);
    expect(options('nAcL')).toEqual(['NaCl']);
    expect(options('FE2O3')).toEqual(['Fe2O3']);
  });

  it('lists every reading of an ambiguous formula, fewest changes first', () => {
    expect(options('co2')).toEqual(['Co2', 'CO2']);
    expect(options('cO2')).toEqual(['CO2', 'Co2']);
    expect(new Set(options('cs'))).toEqual(new Set(['Cs', 'CS']));
    expect(new Set(options('bi'))).toEqual(new Set(['Bi', 'BI']));
    expect(new Set(options('nicl2'))).toEqual(new Set(['NiCl2', 'NICl2']));
    // c·o·n vs co·n vs c·on? "On" is not an element; "Co" and "CO" + N are.
    expect(new Set(options('con'))).toEqual(new Set(['CON', 'CoN']));
  });

  it('keeps digits, parentheses, brackets, hydrate dots and coefficients', () => {
    expect(options('ca(oh)2')).toEqual(['Ca(OH)2']);
    expect(options('al2(so4)3')).toEqual(['Al2(SO4)3']);
    // "cn" is CN or copernicium (Cn); the equation decides which.
    expect(options('k4[fe(cn)6]')).toEqual(['K4[Fe(Cn)6]', 'K4[Fe(CN)6]']);
    expect(options('cuso4·5h2o')).toEqual(['CuSO4·5H2O', 'CUSO4·5H2O']);
    expect(options('cuso4*5h2o')).toEqual(['CuSO4*5H2O', 'CUSO4*5H2O']);
    expect(options('h₂o')).toEqual(['H₂O']);
  });

  it('returns nothing when no capitalization is valid', () => {
    expect(interpretFormula('xx2', isElement)).toEqual({ valid: false, options: [] });
    expect(interpretFormula('qz', isElement)).toEqual({ valid: false, options: [] });
    expect(interpretFormula('', isElement)).toEqual({ valid: false, options: [] });
    expect(interpretFormula('12', isElement)).toEqual({ valid: false, options: [] });
    // Structure errors are not fixed by changing case.
    expect(interpretFormula('ca(oh2', isElement)).toEqual({ valid: false, options: [] });
  });

  it('knows all 118 symbols in any case', () => {
    for (const s of symbols) {
      expect(options(s.toLowerCase())).toContain(s);
      // Uppercase "FE" becomes Fe; uppercase "CO" is already valid (C + O), so it stays.
      const upper = interpretFormula(s.toUpperCase(), isElement);
      if (upper.valid) expect(upper.options).toEqual([s.toUpperCase()]);
      else expect(upper.options).toContain(s);
    }
  });

  it('splitLetters finds every split by dynamic programming', () => {
    const texts = splitLetters('nico', isElement).map((p) => p.text);
    expect(new Set(texts)).toEqual(new Set(['NiCo', 'NICo', 'NiCO', 'NICO']));
    expect(splitLetters('xq', isElement)).toEqual([]);
    expect(caseChanges('co', 'Co')).toBe(1);
  });

  it('stays fast on long ambiguous input', () => {
    const t = performance.now();
    interpretFormula('cocococococococococo', isElement);
    expect(performance.now() - t).toBeLessThan(500);
  });

  it('uses no hardcoded compound list', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync(new URL('./caseCorrection.ts', import.meta.url), 'utf8') + readFileSync(new URL('./equationCase.ts', import.meta.url), 'utf8');
    expect(src).not.toMatch(/new Set\(\[\s*'/);
  });
});

describe('case-insensitive equations (required cases)', () => {
  it.each([
    ['h2 + o2 -> h2o', '2H₂ + O₂ → 2H₂O'],
    ['fe + o2 -> fe2o3', '4Fe + 3O₂ → 2Fe₂O₃'],
    ['na + cl2 -> nacl', '2Na + Cl₂ → 2NaCl'],
    ['ch4 + o2 -> co2 + h2o', 'CH₄ + 2O₂ → CO₂ + 2H₂O'],
  ])('%s', (eq, expected) => {
    expect(solved(eq)).toBe(expected);
  });

  it('keeps CO as carbon monoxide', () => {
    expect(solved('CO + O2 -> CO2')).toBe('2CO + O₂ → 2CO₂');
    const r = resolved('CO + O2 -> CO2');
    expect(r.corrected).toBe(false);
    expect(r.equation).toBe('CO + O2 -> CO2');
  });

  it('keeps Co as cobalt', () => {
    expect(solved('Co + O2 -> Co3O4')).toBe('3Co + 2O₂ → Co₃O₄');
    expect(resolved('Co + Cl2 -> CoCl2').terms.map((t) => t.status)).toEqual(['valid', 'valid', 'valid']);
  });

  it('never changes a valid formula, even when the equation then cannot balance', () => {
    const { resolution, result } = balanceInput('Co + O2 -> CO2', isElement);
    expect(resolution.ok && resolution.corrected).toBe(false);
    expect(result?.status).toBe('impossible');
  });

  it('asks when the same swap balances in every term', () => {
    // Cobalt chloride or phosgene (COCl2): both balance, so nothing is guessed.
    const a = resolved('co + cl2 -> cocl2');
    expect(a.needsChoice).toBe(true);
    expect(a.terms[0].options).toEqual(['Co', 'CO']);
    // CuSO4 or "CUSO4" (C, U, S, O): fewest changed letters come first in the list.
    const b = resolved('cuso4·5h2o -> cuso4 + h2o');
    expect(b.needsChoice).toBe(true);
    expect(b.terms[0].options[0]).toBe('CuSO4·5H2O');
    // Choosing one term settles the rest by conservation.
    expect(solved(equationFromTerms(b.terms, ['CuSO4·5H2O']))).toBe('CuSO₄·5H₂O → CuSO₄ + 5H₂O');
  });

  it('asks for a choice when the equation cannot settle it', () => {
    // CO + O2 -> COO (= CO2) and Co + O2 -> CoO both balance.
    const { resolution, result } = balanceInput('co + o2 -> coo', isElement);
    expect(result).toBeNull();
    expect(resolution.ok && resolution.needsChoice).toBe(true);
    const terms = resolution.ok ? resolution.terms : [];
    expect(terms[0]).toMatchObject({ status: 'choose', options: ['Co', 'CO'] });
    expect(terms[1]).toMatchObject({ status: 'corrected', formula: 'O2' });
    expect(terms[2].status).toBe('choose');
    expect(new Set(terms[2].options)).toEqual(new Set(['CoO', 'COO']));
  });

  it('uses atom conservation to drop impossible readings', () => {
    const r = resolved('ch4 + o2 -> co2 + h2o');
    expect(r.terms[2]).toMatchObject({ status: 'corrected', formula: 'CO2', options: ['CO2'] });
    // With cobalt typed as Co, "cocl2" can only be CoCl2 (COCl2 would leave C and O unbalanced).
    expect(solved('Co + cl2 -> cocl2')).toBe('Co + Cl₂ → CoCl₂');
    // Copernicium is dropped because no other substance contains Cn.
    expect(resolved('k4[fe(cn)6] + o2 -> k2o + fe2o3 + co2 + no2').terms[0]).toMatchObject({ status: 'corrected', formula: 'K4[Fe(CN)6]' });
    // Cesium typed correctly once: "csoh" can then only be CsOH.
    expect(solved('Cs + h2o -> csoh + h2')).toBe('2Cs + 2H₂O → 2CsOH + H₂');
  });

  it('accepts uppercase and mixed-case equations', () => {
    expect(solved('NA + CL2 -> NACL')).toBe('2Na + Cl₂ → 2NaCl');
    expect(solved('Al + hcl -> AlCl3 + h2')).toBe('2Al + 6HCl → 2AlCl₃ + 3H₂');
    expect(solved('CA(OH)2 + H3PO4 -> CA3(PO4)2 + H2O')).toBe('3Ca(OH)₂ + 2H₃PO₄ → Ca₃(PO₄)₂ + 6H₂O');
  });

  it('keeps coefficients, charges, states and brackets', () => {
    expect(solved('2h2(g) + o2(g) -> 2h2o(l)')).toBe('2H₂(g) + O₂(g) → 2H₂O(l)');
    expect(balanceInput('2h2 + o2 -> 2h2o', isElement).result).toMatchObject({ status: 'balanced', given: 'correct' });
    expect(solved('mno4^- + fe^2+ + h^+ -> mn^2+ + fe^3+ + h2o')).toBe('MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O');
    expect(solved('cr2o7^2- + h^+ + e^- -> cr^3+ + h2o')).toBe('Cr₂O₇²⁻ + 14H⁺ + 6e⁻ → 2Cr³⁺ + 7H₂O');
    expect(solved('k4[fe(cn)6] + kmno4 + h2so4 -> khso4 + fe2(so4)3 + mnso4 + hno3 + co2 + h2o')).toBe(
      '10K₄[Fe(CN)₆] + 122KMnO₄ + 299H₂SO₄ → 162KHSO₄ + 5Fe₂(SO₄)₃ + 122MnSO₄ + 60HNO₃ + 60CO₂ + 188H₂O',
    );
    expect(solved('CuSO4·5h2o -> CuSO4 + h2o')).toBe('CuSO₄·5H₂O → CuSO₄ + 5H₂O');
  });

  it('leaves correctly typed equations exactly as they were', () => {
    for (const eq of ['C3H8 + O2 -> CO2 + H2O', 'Fe + O2 = Fe2O3', 'MnO4^- + Fe^2+ + H^+ -> Mn^2+ + Fe^3+ + H2O']) {
      const r = resolved(eq);
      expect(r.corrected).toBe(false);
      expect(r.needsChoice).toBe(false);
      expect(r.equation).toBe(eq);
    }
  });

  it('reports a formula no capitalization can fix before asking anything', () => {
    const { result } = balanceInput('co + xx2 -> coxx', isElement);
    expect(result).toMatchObject({ status: 'error', error: expect.stringMatching(/"xx2" is not a valid formula with any capitalization/) });
    expect(balanceInput('Xy + o2 -> XyO', isElement).result).toMatchObject({ status: 'error', error: expect.stringMatching(/Unknown element "Xy"/) });
  });

  it('passes structural errors through unchanged', () => {
    expect(balanceInput('h2 + o2', isElement)).toMatchObject({ resolution: { ok: false }, result: { status: 'error', error: expect.stringMatching(/Separate the reactants/) } });
  });

  it('only offers options that lead to a balanced reaction', () => {
    const equations = [
      'co + o2 -> coo',
      'co + cl2 -> cocl2',
      'cu + o2 -> cuo',
      'cu + agno3 -> cu(no3)2 + ag',
      'co + hno3 -> co(no3)2 + no + h2o',
      'hf + sio2 -> sif4 + h2o',
      'ni + hcl -> nicl2 + h2',
      'sn + cl2 -> sncl4',
      'cuso4·5h2o -> cuso4 + h2o',
    ];
    for (const eq of equations) {
      // Follow every path of choices to the end: each option offered must finish as a balanced equation.
      const walk = (input: string, depth = 0): void => {
        expect(depth, input).toBeLessThan(10);
        const r = resolved(input);
        if (r.nextChoice === null) {
          expect(balanceInput(input, isElement).result?.status, input).toBe('balanced');
          return;
        }
        const formulas: (string | undefined)[] = r.terms.map((t) => (t.status === 'corrected' ? t.typed : undefined));
        for (const option of r.terms[r.nextChoice].options) {
          formulas[r.nextChoice] = option;
          walk(equationFromTerms(r.terms, formulas), depth + 1);
        }
      };
      walk(eq);
    }
  });

  it('narrows linked choices after each answer', () => {
    // Choosing Cu rules out every CU reading later in the equation.
    const first = resolved('cu + agno3 -> cu(no3)2 + ag');
    expect(first.nextChoice).toBe(0);
    const after = resolved(equationFromTerms(first.terms, ['Cu', 'agno3', 'cu(no3)2', 'ag']));
    const later = after.terms.flatMap((t) => t.options);
    expect(later.some((o) => o.startsWith('CU'))).toBe(false);
    expect(after.terms[2].options).not.toContain('CU(NO3)2');
  });

  it('does not ask when no reading balances, and says so', () => {
    const { resolution, result } = balanceInput('co + c -> cc', isElement);
    expect(resolution).toMatchObject({ ok: true, needsChoice: false, noneBalance: true });
    expect(result?.status).toBe('impossible');
  });

  it('drops readings with an element the other side cannot supply before balancing', () => {
    // With Ni typed correctly, NICl2 would need N and I on the left, which nothing there supplies, so it is dropped.
    const r = resolved('Ni + hcl -> nicl2 + h2');
    expect(r.terms[2]).toMatchObject({ status: 'corrected', formula: 'NiCl2' });
  });

  it('equationFromTerms writes one chosen formula and keeps the rest as typed', () => {
    const r = resolved('co + o2 -> coo');
    expect(equationFromTerms(r.terms, ['CO', 'o2'])).toBe('CO + o2 -> coo');
    expect(solved(equationFromTerms(r.terms, ['CO', 'o2']))).toBe('2CO + O₂ → 2COO');
    expect(solved(equationFromTerms(r.terms, ['Co', 'o2']))).toBe('2Co + O₂ → 2CoO');
  });
});

describe('preview markup', () => {
  const view = { names: Object.fromEntries(elements.map((e) => [e.symbol, e.name])), elementHref: (s: string) => `/elements/${s}` };
  it('marks corrections subtly and keeps valid formulas plain', () => {
    const html = previewHtml(resolved('CO + o2 -> CO2'), view);
    expect(html).toContain('title="Capitalization corrected from “o2”"');
    expect(html.match(/eb-fixed"/g)).toHaveLength(1);
    expect(html).toContain('CO<sub>2</sub>');
  });
  it('asks one question at a time, with short option labels', () => {
    const html = previewHtml(resolved('co + o2 -> coo'), view);
    expect(html.match(/<select/g)).toHaveLength(1);
    expect(html).toContain('<select class="eb-choose" data-eb-choose="0"');
    expect(html).toContain('<option value="" disabled selected>co?</option>');
    expect(html).toContain('<option value="Co">Co · cobalt</option>');
    expect(html).toContain('<option value="CO">CO · carbon, oxygen</option>');
    // The later formula waits for the first choice.
    expect(html).toContain('<span class="eb-pending" title="Decided after the formula before it">coo?</span>');
  });
  it('explains when no reading balances', () => {
    expect(previewHtml(resolved('co + c -> cc'), view)).toContain('No capitalization of these formulas balances');
  });
  it('escapes what the student typed', () => {
    const html = previewHtml(resolved('<b>x</b> -> h2'), view);
    expect(html).not.toContain('<b>x');
  });
  it('is empty until the input is an equation', () => {
    expect(previewHtml({ ok: false }, view)).toBe('');
  });
});

describe('molar mass suggestions (same utility)', () => {
  const table: MassTable = Object.fromEntries(elements.map((e) => [e.symbol, [e.name, e.mass]]));
  it('offers every valid capitalization, common compounds first', () => {
    expect(suggestions('co2', table)).toEqual(['CO2', 'Co2']);
    expect(suggestions('NACL', table)).toEqual(['NaCl']);
    expect(suggestions('h2so4', table)).toEqual(['H2SO4']);
  });
  it('offers nothing for a valid formula', () => {
    expect(suggestions('Co', table)).toEqual([]);
    expect(suggestions('CO', table)).toEqual([]);
  });
});
