/**
 * Result markup for the chemical equation balancer. Used for the
 * server-rendered default and for every live update, so both look the same.
 * All text that comes from the user is escaped (species markup is built by
 * displayHtml, which escapes the formula).
 */
import type { CaseResolution, TermCase } from './equationCase';
import {
  displayHtml,
  displayText,
  equationHtml,
  fText,
  rowEquation,
  type BalanceResult,
  type Frac,
  type ParsedEquation,
  type Species,
  type Steps,
  type VerifyRow,
} from './equationBalancer';

export interface ViewOptions {
  /** Symbol → element name (US spelling). */
  names: Record<string, string>;
  /** Symbol → element page URL. */
  elementHref: (symbol: string) => string;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const v = (letter: string) => `<var>${letter}</var>`;

const rowLabel = (row: string, o: ViewOptions, link = false) => {
  if (row === 'charge') return 'Charge';
  const name = o.names[row] ?? row;
  const inner = `<strong translate="no">${row}</strong> <span class="eb-el-name">(${esc(name)})</span>`;
  return link ? `<a href="${esc(o.elementHref(row))}">${inner}</a>` : inner;
};
const rowShort = (row: string) => (row === 'charge' ? 'Charge' : `<span translate="no">${row}</span>`);

const amount = (sp: Species, row: string) => (row === 'charge' ? sp.charge : (sp.counts.get(row) ?? 0));
const signed = (n: number | bigint) => (Number(n) < 0 ? `−${-Number(n)}` : String(n));

/** Step 1: atoms (and charge) in one formula unit of each species. */
function countsTable(eq: ParsedEquation, steps: Steps, o: ViewOptions) {
  const head = eq.rows.map((r) => `<th scope="col">${rowShort(r)}</th>`).join('');
  const body = eq.species
    .map(
      (sp, i) =>
        `<tr><th scope="row"><span class="eb-var">${v(steps.variables[i])}</span> <span class="eb-formula" translate="no">${displayHtml(sp)}</span> <span class="eb-side">${sp.side}</span></th>${eq.rows
          .map((r) => `<td class="tabular-nums">${amount(sp, r) ? signed(amount(sp, r)) : '<span class="eb-zero">0</span>'}</td>`)
          .join('')}</tr>`,
    )
    .join('');
  return `<div class="eb-table-wrap"><table class="eb-table"><caption class="sr-only">Atoms in one formula unit of each substance</caption><thead><tr><th scope="col">Substance</th>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

/** A matrix with row labels and one column per variable. */
function matrixTable(m: Frac[][], eq: ParsedEquation, steps: Steps, caption: string, rowLabels = true) {
  const head = steps.variables.map((x) => `<th scope="col">${v(x)}</th>`).join('');
  const body = m
    .map(
      (row, r) =>
        `<tr>${rowLabels ? `<th scope="row">${rowShort(eq.rows[r])}</th>` : `<th scope="row">R${r + 1}</th>`}${row
          .map((x) => `<td class="tabular-nums${x.n === 0n ? ' eb-zero' : ''}">${fText(x)}</td>`)
          .join('')}</tr>`,
    )
    .join('');
  return `<div class="eb-table-wrap eb-matrix-wrap"><table class="eb-matrix"><caption class="sr-only">${esc(caption)}</caption><thead><tr><th scope="col"><span class="sr-only">Row</span></th>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

/** Step 7: recount each element on both sides, showing coefficient × atoms. */
function verifyTable(eq: ParsedEquation, coefficients: readonly bigint[], rows: VerifyRow[], o: ViewOptions) {
  const working = (row: string, side: Species['side']) =>
    eq.species
      .map((sp, i) => ({ sp, c: coefficients[i], n: amount(sp, row) }))
      .filter((t) => t.sp.side === side && t.n !== 0)
      .map((t) => `${t.c}×${t.n < 0 ? `(${signed(t.n)})` : t.n}`)
      .join(' + ') || '0';
  const body = rows
    .map(
      (r) => `<tr>
        <td>${rowLabel(r.row, o, true)}</td>
        <td class="tabular-nums"><span class="eb-work">${working(r.row, 'reactant')} =</span> <strong>${signed(r.reactants)}</strong></td>
        <td class="tabular-nums"><span class="eb-work">${working(r.row, 'product')} =</span> <strong>${signed(r.products)}</strong></td>
        <td class="eb-check" data-ok="${r.ok}">${r.ok ? '<span aria-hidden="true">✓</span><span class="sr-only">Balanced</span>' : '<span aria-hidden="true">✗</span><span class="sr-only">Not balanced</span>'}</td>
      </tr>`,
    )
    .join('');
  return `<div class="eb-table-wrap"><table class="eb-table eb-verify"><caption class="sr-only">Atom count on each side of the balanced equation</caption><thead><tr><th scope="col">Element</th><th scope="col">Reactants</th><th scope="col">Products</th><th scope="col"><span class="sr-only">Check</span>✓</th></tr></thead><tbody>${body}</tbody></table></div>`;
}

const step = (n: number, title: string, body: string) =>
  `<li class="eb-step"><h4 class="eb-step-title"><span class="eb-step-n" aria-hidden="true">${n}</span>${title}</h4><div class="eb-step-body">${body}</div></li>`;

/** Steps 1–5, shared by every outcome that got as far as the matrix. */
function setupSteps(eq: ParsedEquation, steps: Steps, o: ViewOptions): string[] {
  const vars = eq.species.map((sp, i) => `${v(steps.variables[i])} for <span translate="no">${displayHtml(sp)}</span>`).join(', ');
  const equations = eq.rows
    .map((r) => `<li><span class="eb-eq-label">${rowShort(r)}:</span> <span class="eb-eq">${rowEquation(eq, r, steps.variables).replace(/[a-z]/g, '<var>$&</var>')}</span></li>`)
    .join('');
  const ops = steps.rref.ops.length
    ? `<details class="eb-ops"><summary>Show the ${steps.rref.ops.length} row operation${steps.rref.ops.length === 1 ? '' : 's'}</summary><ol>${steps.rref.ops
        .map((op) => `<li>${esc(op)}</li>`)
        .join('')}</ol></details>`
    : '';
  const hasCharge = eq.rows.includes('charge');
  return [
    step(1, 'Count the atoms in each substance', `${countsTable(eq, steps, o)}`),
    step(
      2,
      `Write one equation per ${hasCharge ? 'element, plus one for charge' : 'element'}`,
      `<p>Give each substance an unknown coefficient: ${vars}. Atoms are conserved, so each element must have the same total on both sides${
        hasCharge ? ', and so must the total charge' : ''
      }:</p><ul class="eb-eqs">${equations}</ul>`,
    ),
    step(
      3,
      'Write the equations as a matrix',
      `<p>Move every term to the left side (product terms become negative). Each row is an ${hasCharge ? 'element or the charge' : 'element'}; each column is a coefficient. Solving the equations means finding the null space of this matrix: the coefficients that make every row add up to 0.</p>${matrixTable(steps.matrix, eq, steps, 'Coefficient matrix')}`,
    ),
    step(
      4,
      'Reduce the matrix (Gauss-Jordan elimination)',
      `<p>Row operations with exact fractions turn the matrix into reduced row echelon form. They never change the solutions.</p>${matrixTable(steps.rref.matrix, eq, steps, 'Matrix in reduced row echelon form', false)}${ops}`,
    ),
  ];
}

/** Step 5 text: the free variable(s) and the resulting fractions. */
function solveStep(eq: ParsedEquation, steps: Steps) {
  const freeVars = steps.free.map((f) => v(steps.variables[f]));
  if (steps.basis.length === 1) {
    const vals = steps.basis[0].map((x, i) => `${v(steps.variables[i])} = ${fText(x)}`).join(', ');
    return `<p>Column ${freeVars[0]} has no pivot, so ${freeVars[0]} is the free variable. Set ${freeVars[0]} = 1 and read the others from the rows: each pivot variable equals minus the number in the ${freeVars[0]} column.</p><p class="eb-vals">${vals}</p>`;
  }
  return '';
}

export function resultHtml(r: BalanceResult, o: ViewOptions): string {
  if (r.status === 'error') return `<p class="eb-error" role="alert">${esc(r.error)}</p>`;

  const eq: ParsedEquation = r;
  const unbalanced = `<p class="eb-unbalanced" translate="no">${equationHtml(eq.species)}</p>`;

  if (r.status === 'impossible') {
    const steps = setupSteps(eq, r.steps, o);
    return `<div class="eb-alert" role="alert"><p class="eb-alert-title">This equation can’t be balanced as written</p><p>${esc(r.reason)}</p></div>
      ${unbalanced}
      <h3 class="eb-steps-title">Why: the calculation</h3><ol class="eb-steps">${steps.join('')}${step(
        5,
        'Look for a solution',
        r.steps.basis.length === 0
          ? '<p>Every column has a pivot, so the only solution is all coefficients = 0. No real balanced equation exists.</p>'
          : `${solveStep(eq, r.steps)}<p>At least one coefficient comes out zero or negative, so the substances as written can’t form a balanced reaction.</p>`,
      )}</ol>`;
  }

  if (r.status === 'ambiguous') {
    const steps = setupSteps(eq, r.steps, o);
    const free = r.steps.free.map((f) => v(r.steps.variables[f])).join(', ');
    const basis = r.basis
      .map((vec) => `<li>(${vec.map((x, i) => `${v(r.steps.variables[i])} = ${signed(x)}`).join(', ')})</li>`)
      .join('');
    const example = r.example
      ? `<p class="eb-label">One valid balanced form</p><p class="eb-balanced" translate="no">${equationHtml(eq.species, r.example)}</p>`
      : '<p>No small combination gives every substance a positive coefficient.</p>';
    return `<div class="eb-alert eb-alert-warn" role="status"><p class="eb-alert-title">More than one balanced answer</p><p>This equation has ${r.basis.length} independent solutions, so it mixes two or more separate reactions. Any positive combination of them is balanced, so there is no single “correct” set of coefficients. In class, your teacher will usually give extra information (such as a half-reaction) that picks one.</p></div>
      ${example}
      <h3 class="eb-steps-title">Step-by-step solution</h3><ol class="eb-steps">${steps.join('')}${step(
        5,
        'Find the null space',
        `<p>Columns ${free} have no pivot, so there are ${r.basis.length} free variables. Each choice gives one independent solution:</p><ul class="eb-basis">${basis}</ul>`,
      )}${r.example && r.verification ? step(6, 'Check the example: recount every atom', verifyTable(eq, r.example, r.verification, o)) : ''}</ol>`;
  }

  // Balanced
  const { coefficients, steps } = r;
  const note =
    r.given === 'correct'
      ? '<p class="eb-note eb-note-ok">Your coefficients were already correct.</p>'
      : r.given === 'multiple'
        ? '<p class="eb-note">Your coefficients balance the equation, but they can be divided by a common factor. Balanced equations use the smallest whole numbers.</p>'
        : r.given === 'wrong'
          ? '<p class="eb-note">The coefficients you typed did not balance the equation, so they were replaced.</p>'
          : '';
  const ints = coefficients.map((c, i) => `${v(steps.variables[i])} = ${c}`).join(', ');
  const scaleText =
    steps.multiplier && steps.multiplier !== 1n
      ? `<p>Multiply every value by ${steps.multiplier}, the least common multiple of the denominators, to clear the fractions (and divide by any common factor so the numbers are as small as possible):</p>`
      : '<p>The values are already whole numbers with no common factor:</p>';
  const all = [
    ...setupSteps(eq, steps, o),
    step(5, 'Solve for the coefficients', solveStep(eq, steps)),
    step(6, 'Convert to the smallest whole numbers', `${scaleText}<p class="eb-vals">${ints}</p>`),
    step(7, 'Check: recount every atom', `<p>Multiply each coefficient by the atoms in that formula and add each side. Every row must match.</p>${verifyTable(eq, coefficients, r.verification, o)}`),
  ];
  return `<p class="eb-label">Balanced equation</p>
    <p class="eb-balanced" translate="no" data-eb-answer>${equationHtml(eq.species, coefficients)}</p>
    <p class="eb-ok"><span aria-hidden="true">✓</span> Every element${eq.rows.includes('charge') ? ' and the total charge' : ''} balances: ${eq.rows.filter((x) => x !== 'charge').length} element${
      eq.rows.filter((x) => x !== 'charge').length === 1 ? '' : 's'
    } checked.</p>
    ${note}
    <h3 class="eb-steps-title">Step-by-step solution</h3>
    <ol class="eb-steps">${all.join('')}</ol>`;
}

/* ------------------------------------------------------------------ */
/* Preview of the equation as read, before balancing                  */
/* ------------------------------------------------------------------ */

/** A term shown with a given formula; corrections and coefficients as typed. */
const termAs = (t: TermCase, formula: string) => ({ formula, charge: t.parts.charge, state: t.parts.state }) as Species;

/** "CoO · cobalt, oxygen": a dropdown option, as plain text with Unicode subscripts. */
function optionLabel(t: TermCase, formula: string, o: ViewOptions) {
  const symbols = formula.match(/[A-Z][a-z]?/g) ?? [];
  const names = [...new Set(symbols)].map((s) => (o.names[s] ?? s).toLowerCase()).join(', ');
  return `${displayText(termAs(t, formula))} · ${names}`;
}

/**
 * The equation as the balancer reads it: formatted formulas, automatic
 * corrections marked with a dotted underline, and a dropdown for each formula
 * whose capitalization the equation could not settle. Empty while the input
 * is not yet an equation.
 */
export function previewHtml(res: CaseResolution, o: ViewOptions): string {
  if (!res.ok) return '';
  const parts = res.terms.map((t, i) => {
    const coef = t.parts.given !== null ? `<b class="eb-coef">${t.parts.given}</b>` : '';
    let body: string;
    if (t.status === 'choose' && i === res.nextChoice) {
      // One question at a time: every option here has been checked to balance with some reading of the rest.
      const options = t.options.map((f) => `<option value="${esc(f)}">${esc(optionLabel(t, f, o))}</option>`).join('');
      body = `<select class="eb-choose" data-eb-choose="${i}" aria-label="Which formula did you mean by “${esc(t.typed)}”?"><option value="" disabled selected>${esc(t.typed)}?</option>${options}</select>`;
    } else if (t.status === 'choose') {
      body = `<span class="eb-pending" title="Decided after the formula before it">${esc(t.typed)}?</span>`;
    } else if (t.status === 'invalid') {
      body = `<span class="eb-bad" title="Not a valid formula">${esc(t.typed)}</span>`;
    } else if (t.status === 'corrected') {
      body = `<span class="eb-fixed" title="Capitalization corrected from “${esc(t.typed)}”">${displayHtml(termAs(t, t.formula))}<span class="sr-only"> (corrected from ${esc(t.typed)})</span></span>`;
    } else {
      body = displayHtml(termAs(t, t.formula));
    }
    const op = i === 0 ? '' : t.side === 'product' && res.terms[i - 1].side === 'reactant' ? ' <span class="eb-op eb-arrow">→</span> ' : ' <span class="eb-op">+</span> ';
    return `${op}<span class="eb-species">${coef}${body}</span>`;
  });
  const pending = res.terms.filter((t) => t.status === 'choose').length - 1;
  const note = res.needsChoice
    ? `<p class="eb-preview-note">More than one capitalization balances, so choose the formula you meant${
        pending > 0 ? `; the ${pending === 1 ? 'formula marked ? follows' : `${pending} formulas marked ? follow`} from your choice where possible` : ''
      }.${res.verified ? ' Every option listed gives a reaction that balances.' : ''}</p>`
    : res.noneBalance
      ? '<p class="eb-preview-note">No capitalization of these formulas balances, so the closest reading is shown. Check the formulas.</p>'
      : res.corrected
        ? '<p class="eb-preview-note"><span class="eb-fixed-key" aria-hidden="true">Dotted</span> formulas had their capitalization corrected automatically. Check that they are what you meant.</p>'
        : '';
  return `<p class="eb-preview-line"><span class="eb-preview-label">Preview</span> <span translate="no">${parts.join('')}</span></p>${note}`;
}

/** Shown in the result card while a formula still needs to be chosen. */
export const chooseHtml = () =>
  '<div class="eb-alert eb-alert-warn" role="status"><p class="eb-alert-title">Which formula did you mean?</p><p>Some formulas could mean different substances depending on the capitals (for example, Co is cobalt but CO is carbon monoxide), and more than one reading balances. Choose each one in the preview above and the equation will be balanced right away.</p></div>';
