import { describe, expect, it } from 'vitest';
import {
  ambiguityOptions,
  analyze,
  calculate,
  checkAnswer,
  floorLog10,
  formatDec,
  guardDigits,
  parseExpression,
  parseNumber,
  rat,
  roundSig,
  roundToPlace,
  roundToSigFigs,
  type Analysis,
  type Dec,
  type RoundingMode,
} from './sigFigs';

const an = (s: string): Analysis => {
  const p = parseNumber(s);
  if (!p.ok) throw new Error(`${s}: ${p.error}`);
  return analyze(p);
};
const count = (s: string) => an(s).sigFigs;
const round = (s: string, n: number, mode?: RoundingMode) => roundToSigFigs(an(s), n, mode);
const calc = (s: string) => {
  const r = calculate(s);
  if (!r.ok) throw new Error(`${s}: ${r.error}`);
  return r;
};
const err = (s: string) => {
  const r = calculate(s);
  if (r.ok) throw new Error(`${s} should fail`);
  return r.error;
};

describe('required test cases', () => {
  it.each([
    ['0.004500', 4],
    ['100.00', 5],
    ['0.00120', 3],
    ['1.2300e5', 5],
    ['2005', 4],
    ['10.0', 3],
  ])('%s has %i significant figures', (s, n) => {
    expect(an(s).kind).toBe('definite');
    expect(count(s)).toBe(n);
  });

  it('1000 is ambiguous: 1 to 4, with scientific notation alternatives', () => {
    const a = an('1000');
    expect(a.kind).toBe('ambiguous');
    expect(a.sigFigs).toBe(1);
    expect(a.maxSigFigs).toBe(4);
    expect(ambiguityOptions(a)).toEqual([
      { sigFigs: 1, scientific: '1 × 10³', e: '1e3', standard: undefined },
      { sigFigs: 2, scientific: '1.0 × 10³', e: '1.0e3', standard: undefined },
      { sigFigs: 3, scientific: '1.00 × 10³', e: '1.00e3', standard: undefined },
      { sigFigs: 4, scientific: '1.000 × 10³', e: '1.000e3', standard: '1000.' },
    ]);
  });
});

describe('counting', () => {
  it.each([
    ['7', 1],
    ['45.872', 5],
    ['1.0005', 5],
    ['0.5', 1],
    ['.5', 1],
    ['5.', 1],
    ['100.', 3],
    ['1000.0', 5],
    ['-0.0230', 3],
    ['+3.20', 3],
    ['−12.30', 4],
    ['6.022e23', 4],
    ['6.0220E+23', 5],
    ['1.60 × 10^-19', 3],
    ['1.60x10^-19', 3],
    ['1.60 * 10^(-19)', 3],
    ['9.11 × 10⁻³¹', 3],
    ['0.012e3', 2],
    ['1,234.50', 6],
    ['12,005', 5],
  ])('%s has %i', (s, n) => expect(count(s)).toBe(n));

  it('labels every digit', () => {
    expect(an('0.004500').roles).toEqual(['leading', 'leading', 'leading', 'nonzero', 'nonzero', 'trailing', 'trailing']);
    expect(an('2005').roles).toEqual(['nonzero', 'captive', 'captive', 'nonzero']);
    expect(an('100.00').roles).toEqual(['nonzero', 'trailing', 'trailing', 'trailing', 'trailing']);
    expect(an('2050').roles).toEqual(['nonzero', 'captive', 'nonzero', 'ambiguous']);
  });

  it('keeps the raw string and maps digits back to it', () => {
    const p = parseNumber('  -1,200.50  ');
    if (!p.ok) throw new Error();
    expect(p.raw).toBe('-1,200.50');
    expect(p.digits.map((d) => p.raw[d.index]).join('')).toBe('120050');
    const q = parseNumber('1.20 × 10^3');
    if (!q.ok) throw new Error();
    expect(q.exponentSpan).toEqual([4, 11]);
  });

  it('reports the last significant place and decimal places', () => {
    expect(an('0.004500').place).toBe(-6);
    expect(an('0.004500').decimalPlaces).toBe(6);
    expect(an('1200').place).toBe(2);
    expect(an('1.2300e5').place).toBe(1);
    expect(an('1.2300e5').decimalPlaces).toBe(0);
    expect(an('4.5e-3').decimalPlaces).toBe(4);
  });

  it('ambiguous whole numbers', () => {
    expect([an('2050').sigFigs, an('2050').maxSigFigs]).toEqual([3, 4]);
    expect([an('1200e2').sigFigs, an('1200e2').maxSigFigs, an('1200e2').place]).toEqual([2, 4, 4]);
    expect(ambiguityOptions(an('1200e2')).at(-1)!.standard).toBeUndefined();
    expect(ambiguityOptions(an('1,000')).at(-1)!.standard).toBe('1,000.');
  });

  it('zero is a special case', () => {
    for (const z of ['0', '0.0', '0.000', '-0.00', '000', '0e5']) {
      const a = an(z);
      expect(a.kind).toBe('zero');
      expect(a.sigFigs).toBeNull();
    }
    expect(an('0.000').place).toBe(-3);
  });

  it('rejects invalid input with a helpful message', () => {
    const bad = (s: string) => {
      const p = parseNumber(s);
      expect(p.ok, s).toBe(false);
      return p.ok ? '' : p.error;
    };
    expect(bad('')).toMatch(/Enter a number/);
    expect(bad('abc')).toMatch(/digits/);
    expect(bad('1.2.3')).toMatch(/one decimal point/);
    expect(bad('1.2e')).toMatch(/exponent/);
    expect(bad('.')).toMatch(/at least one digit/);
    expect(bad('1/2')).toMatch(/Fractions/);
    expect(bad('12 34')).toMatch(/spaces/);
    expect(bad('1,00')).toMatch(/groups of three/);
    expect(bad('3 + 4')).toMatch(/Calculate tab/);
    expect(bad('1e5000')).toMatch(/Exponents/);
    expect(bad('1'.repeat(61))).toMatch(/at most/);
    expect(bad('--5')).toBeTruthy();
    expect(bad('5-')).toMatch(/Calculate|number/);
  });
});

describe('exact arithmetic', () => {
  it('floorLog10', () => {
    expect(floorLog10(rat(999n))).toBe(2);
    expect(floorLog10(rat(1000n))).toBe(3);
    expect(floorLog10(rat(1n, 3n))).toBe(-1);
    expect(floorLog10(rat(1n, 10n))).toBe(-1);
    expect(floorLog10(rat(-45n, 10000n))).toBe(-3);
  });

  it('has no floating-point error', () => {
    expect(calc('0.1 + 0.2').formatted.primary).toBe('0.3');
    expect(calc('1.005 × 1000.').formatted.primary).toBe('1005');
    // 1.005 is 1.00499999… as a float; exactly half here, so it rounds up.
    expect(round('1.005', 3).formatted.primary).toBe('1.01');
    expect(round('2.675', 3).formatted.primary).toBe('2.68');
    expect(round('0.285', 2).formatted.primary).toBe('0.29');
  });

  it('rounds exact halves both ways', () => {
    const r = (x: bigint, d: bigint, place: number, mode: RoundingMode) => roundToPlace(rat(x, d), place, mode).int;
    expect(r(25n, 10n, 0, 'half-up')).toBe(3n);
    expect(r(25n, 10n, 0, 'half-even')).toBe(2n);
    expect(r(35n, 10n, 0, 'half-even')).toBe(4n);
    expect(r(-25n, 10n, 0, 'half-up')).toBe(3n);
    expect(roundToPlace(rat(-25n, 10n), 0).negative).toBe(true);
    expect(roundToPlace(rat(-1n, 10n), 0).negative).toBe(false); // no −0
  });
});

describe('rounding', () => {
  it.each([
    ['0.004567', 2, '0.0046'],
    ['123456', 3, '1.23 × 10⁵'],
    ['3.14159', 3, '3.14'],
    ['2.5', 1, '3'],
    ['9.99', 2, '10.'],
    ['9.99', 1, '1 × 10¹'],
    ['99.96', 3, '100.'],
    ['0.0009999', 2, '0.0010'],
    ['-12.345', 3, '−12.3'],
    ['1234', 2, '1.2 × 10³'],
    ['1996', 3, '2.00 × 10³'],
    ['1.2300e5', 2, '1.2 × 10⁵'],
    ['6.0221408e23', 4, '6.022 × 10²³'],
    ['2.5', 4, '2.500'],
  ])('%s to %i → %s', (s, n, want) => expect(round(s, n).formatted.primary).toBe(want));

  it('describes what happened', () => {
    const r = round('0.004567', 2);
    expect([r.lastKept, r.firstDropped, r.direction, r.carry, r.padded]).toEqual([4, 5, 'up', false, false]);
    expect(round('3.14159', 3).direction).toBe('down');
    expect(round('9.99', 2).carry).toBe(true);
    expect(round('2.5', 4).padded).toBe(true);
    expect(round('2.5', 4).direction).toBe('none');
    expect(round('2.50', 2).direction).toBe('none');
    expect(round('2.5', 1).tie).toBe(true);
    expect(round('2.51', 1).tie).toBe(false);
  });

  it('half to even', () => {
    expect(round('2.5', 1, 'half-even').formatted.primary).toBe('2');
    expect(round('3.5', 1, 'half-even').formatted.primary).toBe('4');
    expect(round('2.51', 1, 'half-even').formatted.primary).toBe('3');
    expect(round('0.125', 2, 'half-even').formatted.primary).toBe('0.12');
    expect(round('2.5', 1, 'half-even').direction).toBe('down');
  });

  it('reports clarity of standard notation', () => {
    expect(round('1234', 2).formatted).toMatchObject({ standard: '1200', clarity: 'ambiguous' });
    expect(round('1996', 3).formatted).toMatchObject({ standard: '2000', clarity: 'misleading' });
    expect(round('9.99', 2).formatted).toMatchObject({ standard: '10.', clarity: 'clear', e: '1.0e1' });
  });

  it('zero cannot be rounded', () => {
    const r = round('0.00', 3);
    expect(r.dec).toBeNull();
    expect(r.formatted.primary).toBe('0.00');
  });

  it('roundSig keeps exactly n digits after a carry', () => {
    const d = roundSig(rat(9999n, 100n), 2);
    expect(d).toEqual({ negative: false, int: 10n, place: 1 });
  });
});

describe('calculations', () => {
  it('addition and subtraction use decimal places', () => {
    const r = calc('12.11 + 18.0 + 1.013');
    expect(r.formatted.primary).toBe('31.1');
    expect(r.rule).toBe('sum');
    expect(r.steps).toHaveLength(1);
    expect(r.steps[0].limiting).toEqual([1]);
    expect(calc('25.624 - 3.1').formatted.primary).toBe('22.5');
    expect(calc('1.0 - 0.95').formatted.primary).toBe('0.1');
    expect(calc('100.0 + 0.04').formatted.primary).toBe('100.0');
  });

  it('multiplication and division use significant figures', () => {
    expect(calc('4.56 × 1.4').formatted.primary).toBe('6.4');
    expect(calc('4.56 * 1.4').rule).toBe('product');
    expect(calc('25.0 / 3.2').formatted.primary).toBe('7.8');
    expect(calc('2.0 ÷ 3').formatted.primary).toBe('0.7');
    expect(calc('10.0 / 3.00').formatted.primary).toBe('3.33');
    expect(calc('2.00 x 5.00').formatted.primary).toBe('10.0');
    expect(calc('3.0 × 4.0').formatted.primary).toBe('12');
    expect(calc('5.0 × 2.0').formatted.primary).toBe('10.');
  });

  it('mixed operations track precision without rounding in between', () => {
    const r = calc('(2.5 + 1.25) × 3.141');
    // 3.75 is known to the tenths (2 s.f.), so the product has 2 s.f.
    expect(r.steps).toHaveLength(2);
    expect(r.steps[0].result.sigFigs).toBe(2);
    expect(r.formatted.primary).toBe('12');
    // Uses the unrounded 3.75, not 3.8: 3.75 × 3.141 = 11.78 → 12 (3.8 × 3.141 = 11.94 also 12)
    const s = calc('(10.52 - 10.1) × 2.000');
    expect(s.steps[0].result.sigFigs).toBe(1);
    expect(s.formatted.primary).toBe('0.8');
    const t = calc('1.008 × 2 + 16.00');
    expect(t.steps[0].kind).toBe('product');
    expect(t.final.place).toBe(0); // "2" has 1 s.f.: 2.016 → 2 (ones place)
  });

  it('scientific notation operands', () => {
    expect(calc('6.022e23 × 2.00').formatted.primary).toBe('1.20 × 10²⁴');
    expect(calc('1.2 × 10^3 + 4.56').formatted.primary).toBe('1.2 × 10³');
    expect(calc('1.20 × 10⁻³ × 2.0').formatted.e).toBe('2.4e-3');
  });

  it('negative numbers', () => {
    expect(calc('-4.5 × 2.00').formatted.primary).toBe('−9.0');
    expect(calc('3.0 - -1.25').formatted.primary).toBe('4.3');
    expect(calc('-(2.0 + 1.11)').formatted.primary).toBe('−3.1');
  });

  it('ambiguous whole numbers get a warning', () => {
    const r = calc('1000 × 2.50');
    expect(r.formatted.primary).toBe('3 × 10³');
    expect(r.warnings[0]).toMatch(/1000 has ambiguous trailing zeros.*1 significant figure.*1000\./);
    expect(calc('1000. × 2.50').formatted.primary).toBe('2.50 × 10³');
    expect(calc('1200 + 3.4').formatted.primary).toBe('1.2 × 10³');
  });

  it('zero results and zero operands', () => {
    const r = calc('1.20 - 1.20');
    expect(r.formatted.primary).toBe('0.00');
    expect(r.rounded.int).toBe(0n);
    expect(calc('0 × 2.5').formatted.primary).toBe('0');
    expect(calc('0.0 + 2.55').formatted.primary).toBe('2.6');
    expect(calc('1.2 - 1.19').warnings.join(' ')).toMatch(/rounds to zero/);
  });

  it('errors', () => {
    expect(err('')).toMatch(/Type a calculation/);
    expect(err('2.0 / 0')).toMatch(/divide by zero/);
    expect(err('2.0 / (1.0 - 1.0)')).toMatch(/divide by zero/);
    expect(err('2.0 / (1.01 - 1.0)')).toMatch(/no significant digits/);
    expect(err('2.0 +')).toMatch(/ends too early/);
    expect(err('2.0 + × 3')).toMatch(/Two operators/);
    expect(err('(2.0 + 3')).toMatch(/closing/);
    expect(err('2.0 + 3)')).toMatch(/matching/);
    expect(err('2.0 3.0')).toMatch(/operator/);
    expect(err('2(3.0)')).toMatch(/operator/);
    expect(err('2^3')).toMatch(/Powers/);
    expect(err('2 + 2 =')).toMatch(/equals/);
    expect(err('2 + a')).toMatch(/isn’t a number/);
    expect(err('1.2.3 + 4')).toMatch(/one decimal point/);
    expect(err(Array(31).fill('1.0').join(' + '))).toMatch(/at most 30/);
  });

  it('parses precedence', () => {
    const p = parseExpression('1.0 + 2.0 × 3.0');
    expect(p.ok && p.node.type).toBe('sum');
    expect(calc('1.0 + 2.0 × 3.0').formatted.primary).toBe('7.0');
  });
});

describe('formatting helpers', () => {
  it('guard digits split significant from extra digits', () => {
    expect(guardDigits(rat(31123n, 1000n), -1)).toEqual({ sig: '31.1', guard: '23', exact: true });
    expect(guardDigits(rat(20n, 3n), -1)).toEqual({ sig: '6.6', guard: '667', exact: false });
    expect(guardDigits(rat(1234n), 2)).toEqual({ sig: '12', guard: '34', exact: true });
    expect(guardDigits(rat(-375n, 100n), -1)).toEqual({ sig: '−3.7', guard: '5', exact: true });
  });

  it('very large values use scientific notation', () => {
    const d: Dec = { negative: false, int: 123n, place: 30 };
    const f = formatDec(d);
    expect(f.standardUsable).toBe(false);
    expect(f.primary).toBe('1.23 × 10³²');
  });
});

describe('checkAnswer', () => {
  const d = (s: string): Dec => {
    const a = an(s);
    return { negative: a.value.n < 0n, int: BigInt(a.parsed.digits.map((x) => x.ch).join('').replace(/^0+(?=.)/, '')), place: a.place };
  };
  it('requires the right value and precision', () => {
    expect(checkAnswer('31.1', d('31.1'))).toBe('correct');
    expect(checkAnswer('3.11e1', d('31.1'))).toBe('correct');
    expect(checkAnswer('31.12', d('31.1'))).toBe('wrong-value');
    expect(checkAnswer('31.10', d('31.1'))).toBe('wrong-precision');
    expect(checkAnswer('1200', roundSig(rat(1234n), 2))).toBe('correct');
    expect(checkAnswer('2000', roundSig(rat(1996n), 3))).toBe('wrong-precision');
    expect(checkAnswer('2.00 × 10^3', roundSig(rat(1996n), 3))).toBe('correct');
    expect(checkAnswer('banana', d('31.1'))).toBe('invalid');
  });
});
