import { describe, expect, it } from 'vitest';
import { calcHtml, countHtml, roundHtml } from './sigFigsView';

const text = (h: string) => h.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'");

describe('countHtml', () => {
  it('highlights each digit by role and keeps the raw string', () => {
    const { html, copy } = countHtml('0.004500');
    expect(copy).toBe('0.004500: 4 significant figures');
    expect(html).toContain('<p class="sf-big">4</p>');
    expect(html.match(/class="sf-d sf-d-leading"/g)).toHaveLength(3 * 2); // number + table
    expect(html.match(/class="sf-d sf-d-trailing"/g)).toHaveLength(2 * 2);
    expect(text(html)).toContain('0.004500');
    expect(text(html)).toContain('4.500 × 10⁻³');
    expect(text(html)).toContain('millionths place');
  });

  it('explains ambiguity with alternatives', () => {
    const t = text(countHtml('1000').html);
    expect(t).toContain('1 to 4');
    expect(t).toContain('1.00 × 10³');
    expect(t).toContain('1000. (with a decimal point)');
  });

  it('marks the exponent as not counted', () => {
    const h = countHtml('1.2300e5').html;
    expect(h).toContain('<span class="sf-exp"');
    expect(text(h)).toContain('Not counted');
    expect(text(h)).toContain('5');
  });

  it('zero, empty and invalid input', () => {
    expect(text(countHtml('0.00').html)).toContain('aren’t defined for zero');
    expect(countHtml('  ').copy).toBe('');
    expect(countHtml('12abc').html).toContain('class="sf-error"');
  });

  it('escapes typed text', () => {
    const h = countHtml('<img src=x>').html;
    expect(h).not.toContain('<img');
  });
});

describe('roundHtml', () => {
  it('shows kept, deciding and dropped digits and steps', () => {
    const { html, copy } = roundHtml('0.004567', 2);
    expect(copy).toBe('0.0046');
    expect(html.match(/sf-keep/g)!.length).toBeGreaterThanOrEqual(2);
    expect(html).toContain('sf-decide');
    expect(text(html)).toContain('The next digit is 6, which is 5 or more');
  });

  it('warns about misleading standard form and padding', () => {
    expect(text(roundHtml('1996', 3).html)).toContain('Use scientific notation: 2.00 × 10³');
    expect(roundHtml('1996', 3).copy).toBe('2.00 × 10³');
    expect(text(roundHtml('2.5', 4).html)).toContain('claims precision');
  });

  it('describes ties under both rules', () => {
    expect(text(roundHtml('2.5', 1).html)).toContain('rounds 5 up');
    expect(text(roundHtml('2.5', 1, 'half-even').html)).toContain('already even');
    expect(roundHtml('2.5', 1, 'half-even').copy).toBe('2');
  });

  it('rejects bad precision and handles zero', () => {
    expect(roundHtml('1.5', 0).html).toContain('sf-error');
    expect(text(roundHtml('0.0', 2).html)).toContain('Zero can’t be rounded');
  });
});

describe('calcHtml', () => {
  it('shows the rule, steps and operand table', () => {
    const { html, copy } = calcHtml('12.11 + 18.0 + 1.013');
    expect(copy).toBe('31.1');
    const t = text(html);
    expect(t).toContain('Addition/subtraction rule');
    expect(t).toContain('18.0 stops at the tenths place');
    expect(t).toContain('Round the final answer to the tenths place');
  });

  it('carries unrounded intermediate results', () => {
    const t = text(calcHtml('(2.5 + 1.25) × 3.141').html);
    expect(t).toContain('Don’t round yet. Carry 3.75');
    expect(t).toContain('The step 1 result has the fewest, 2');
  });

  it('errors are shown, not thrown', () => {
    expect(calcHtml('2 / 0').html).toContain('divide by zero');
    expect(calcHtml('').copy).toBe('');
  });
});
