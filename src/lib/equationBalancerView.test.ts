import { describe, expect, it } from 'vitest';
import { elements } from '../data/elements';
import { balance } from './equationBalancer';
import { resultHtml } from './equationBalancerView';

const symbols = new Set(elements.map((e) => e.symbol));
const isElement = (s: string) => symbols.has(s);
const view = { names: Object.fromEntries(elements.map((e) => [e.symbol, e.name])), elementHref: (s: string) => `/elements/${s}` };
const html = (eq: string) => resultHtml(balance(eq, isElement), view);

describe('resultHtml', () => {
  it('shows the balanced equation, all seven steps and the atom check', () => {
    const h = html('H2 + O2 -> H2O');
    expect(h).toContain('<b class="eb-coef">2</b>H<sub>2</sub>');
    expect(h.match(/class="eb-step"/g)).toHaveLength(7);
    expect(h).toContain('Multiply every value by 2');
    expect(h).toContain('<var>a</var> = 2, <var>b</var> = 1, <var>c</var> = 2');
    expect(h).toContain('<a href="/elements/H">');
    expect(h).not.toContain('data-ok="false"');
  });
  it('marks variables in the element equations', () => {
    expect(html('H2 + O2 -> H2O')).toContain('2<var>a</var> = 2<var>c</var>');
  });
  it('explains impossible and ambiguous equations', () => {
    expect(html('H2O -> H2O2')).toContain('can’t be balanced as written');
    expect(html('H2 + O2 -> H2O + H2O2')).toContain('More than one balanced answer');
  });
  it('escapes user input in error messages', () => {
    const h = html('<img src=x onerror=alert(1)> -> H2');
    expect(h).toContain('role="alert"');
    expect(h).not.toContain('<img');
  });
});
