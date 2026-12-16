/**
 * HTML for the significant figures calculator's three result panels. Used at
 * build time (the default result is in the static page) and in the browser,
 * so both always match. Every piece of typed text is escaped.
 */
import {
  ambiguityOptions,
  analyze,
  calculate,
  digitPlaces,
  formatDec,
  guardDigits,
  parseNumber,
  placeName,
  roundSig,
  roundToSigFigs,
  SIGNIFICANT_ROLES,
  type Analysis,
  type CalcStep,
  type DigitRole,
  type Formatted,
  type RoundingMode,
  type Tracked,
} from './sigFigs';

export interface Rendered {
  html: string;
  /** Plain text for the Copy button ('' when there is nothing to copy). */
  copy: string;
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const sf = (n: number) => plural(n, 'significant figure');

export const ROLE_LABEL: Record<DigitRole, string> = {
  nonzero: 'Significant',
  captive: 'Significant',
  trailing: 'Significant',
  leading: 'Not significant',
  ambiguous: 'Ambiguous',
  zero: 'Zero value',
};

export const ROLE_REASON: Record<DigitRole, string> = {
  nonzero: 'Nonzero digits are always significant.',
  captive: 'A zero between two nonzero digits (a “captive” zero) is always significant.',
  leading: 'Leading zeros only locate the decimal point. They are placeholders, not measured digits.',
  trailing: 'A trailing zero is significant when the number has a decimal point: it shows the measurement went to that place.',
  ambiguous: 'A trailing zero in a whole number without a decimal point is ambiguous: it may be measured or only a placeholder.',
  zero: 'The number is zero, so there is no first nonzero digit to count from.',
};

const EXPONENT_REASON = 'The power of ten only moves the decimal point. It sets the size of the number, not its precision.';

/** The typed number with each digit wrapped by role (or by a custom class function). */
export function highlight(a: Analysis, cls: (k: number, role: DigitRole) => string = (_, r) => `sf-d sf-d-${r}`, title = true): string {
  const p = a.parsed;
  const byIndex = new Map(p.digits.map((d, k) => [d.index, k]));
  let out = '';
  for (let i = 0; i < p.raw.length; i++) {
    const k = byIndex.get(i);
    if (p.exponentSpan && i === p.exponentSpan[0]) {
      out += `<span class="sf-exp"${title ? ` title="${esc(EXPONENT_REASON)}"` : ''}>${esc(p.raw.slice(p.exponentSpan[0], p.exponentSpan[1]))}</span>`;
      i = p.exponentSpan[1] - 1;
    } else if (k === undefined) out += `<span class="sf-punct">${esc(p.raw[i])}</span>`;
    else {
      const role = a.roles[k];
      out += `<span class="${cls(k, role)}"${title ? ` title="${esc(`${ROLE_LABEL[role]}: ${ROLE_REASON[role]}`)}"` : ''}>${p.raw[i]}</span>`;
    }
  }
  return out;
}

const legend = (roles: Set<DigitRole>) => {
  const items: string[] = [];
  if ([...roles].some((r) => SIGNIFICANT_ROLES.has(r))) items.push('<span><i class="sf-key sf-d-nonzero"></i>Significant</span>');
  if (roles.has('leading')) items.push('<span><i class="sf-key sf-d-leading"></i>Placeholder zero</span>');
  if (roles.has('ambiguous')) items.push('<span><i class="sf-key sf-d-ambiguous"></i>Ambiguous zero</span>');
  return items.length > 1 ? `<p class="sf-legend">${items.join('')}</p>` : '';
};

const fact = (label: string, value: string) => `<div class="sf-fact"><dt>${label}</dt><dd>${value}</dd></div>`;
const errorHtml = (msg: string) => `<p class="sf-error" role="alert">${esc(msg)}</p>`;

/** Standard, scientific and E notation for a result, with a note when standard notation can't show the precision. */
function formatsHtml(f: Formatted): string {
  const rows: string[] = [];
  if (f.standardUsable) {
    const note =
      f.clarity === 'misleading'
        ? ' <span class="sf-warn-tag">reads as fewer sig figs</span>'
        : f.clarity === 'ambiguous'
          ? ' <span class="sf-warn-tag">ambiguous</span>'
          : '';
    rows.push(fact('Standard', `<span translate="no">${esc(f.standard)}</span>${note}`));
  }
  rows.push(fact('Scientific', `<span translate="no">${esc(f.scientific)}</span>`));
  rows.push(fact('E notation', `<code translate="no">${esc(f.e)}</code>`));
  return `<dl class="sf-facts">${rows.join('')}</dl>`;
}

function clarityNote(f: Formatted, n: number | null): string {
  if (f.clarity === 'clear' || n === null) {
    if (f.standardUsable && f.standard.endsWith('.')) return `<p class="sf-note">The decimal point in <strong translate="no">${esc(f.standard)}</strong> shows that the final zero is significant. Without it, the number would look like it has fewer significant figures.</p>`;
    return '';
  }
  if (f.clarity === 'misleading')
    return `<p class="sf-note sf-note-warn">Written as <strong translate="no">${esc(f.standard)}</strong>, the zeros at the end would be read as placeholders, so it would look like fewer than ${n} significant figures. Use scientific notation: <strong translate="no">${esc(f.scientific)}</strong>.</p>`;
  return `<p class="sf-note">In standard form, <strong translate="no">${esc(f.standard)}</strong> is ambiguous: a reader can’t tell whether the final zeros are measured. <strong translate="no">${esc(f.scientific)}</strong> shows exactly ${sf(n)}.</p>`;
}

/* ------------------------------------------------------------------ */
/* Count                                                               */
/* ------------------------------------------------------------------ */

export function countHtml(input: string): Rendered {
  if (!input.trim()) return { html: '<p class="sf-empty">Type a number above, or press Example.</p>', copy: '' };
  const p = parseNumber(input);
  if (!p.ok) return { html: errorHtml(p.error), copy: '' };
  const a = analyze(p);
  const roles = new Set(a.roles);
  let headline: string;
  let copy: string;
  let extra = '';
  if (a.kind === 'zero') {
    headline = `<p class="sf-big">Zero</p><p class="sf-sub">Significant figures aren’t defined for zero</p>`;
    copy = `${p.raw}: zero, known to the ${placeName(a.place)} place`;
    extra = `<div class="sf-note sf-note-warn"><p><strong>Why zero is special.</strong> The counting rules start at the first nonzero digit, and <span translate="no">${esc(p.raw)}</span> has none. What the zeros do tell you is the precision: this value is known to the <strong>${placeName(a.place)}</strong> place, which is what matters when you add or subtract it.</p><p>Textbooks differ here: some say ${esc(p.raw)} has no significant figures, others count the zeros after the decimal point. Follow your teacher’s convention.</p></div>`;
  } else if (a.kind === 'ambiguous') {
    headline = `<p class="sf-big">${a.sigFigs} to ${a.maxSigFigs}</p><p class="sf-sub">significant figures: <span class="sf-warn-tag">ambiguous</span></p>`;
    copy = `${p.raw}: ${a.sigFigs} to ${a.maxSigFigs} significant figures (ambiguous)`;
    const opts = ambiguityOptions(a);
    extra =
      `<div class="sf-note sf-note-warn"><p><strong>Trailing zeros in a whole number are ambiguous.</strong> In <span translate="no">${esc(p.raw)}</span>, the final ${plural(a.maxSigFigs! - a.sigFigs!, 'zero')} could be measured digits or just placeholders that show the size of the number. Without more information, it has anywhere from ${a.sigFigs} to ${a.maxSigFigs} significant figures. Most US textbooks count only ${a.sigFigs} (zeros not significant), and this calculator uses that reading in calculations.</p></div>` +
      `<h3 class="sf-h3">Write it without ambiguity</h3><div class="sf-table-wrap"><table class="sf-table"><thead><tr><th scope="col">If you mean</th><th scope="col">Write</th><th scope="col">or</th></tr></thead><tbody>` +
      opts
        .map(
          (o) =>
            `<tr><td>${sf(o.sigFigs)}</td><td translate="no"><strong>${esc(o.scientific)}</strong></td><td translate="no"><code>${esc(o.e)}</code>${o.standard ? ` or <strong>${esc(o.standard)}</strong> (with a decimal point)` : ''}</td></tr>`,
        )
        .join('') +
      `</tbody></table></div>`;
  } else {
    headline = `<p class="sf-big">${a.sigFigs}</p><p class="sf-sub">${a.sigFigs === 1 ? 'significant figure' : 'significant figures'}</p>`;
    copy = `${p.raw}: ${sf(a.sigFigs!)}`;
  }

  const facts: string[] = [];
  if (a.kind !== 'zero') {
    const n = a.sigFigs!;
    const f = formatDec(roundSig(a.value, n));
    facts.push(fact('Last significant digit', `${placeName(a.place)} place${a.kind === 'ambiguous' ? ' (textbook reading)' : ''}`));
    facts.push(fact('Decimal places', String(a.decimalPlaces)));
    facts.push(fact('Scientific notation', `<span translate="no">${esc(f.scientific)}</span>`));
    if (p.scientific && f.standardUsable) {
      facts.push(fact('Standard form', `<span translate="no">${esc(f.standard)}</span>${f.clarity !== 'clear' ? ' <span class="sf-warn-tag">loses the precision</span>' : ''}`));
    }
  } else {
    facts.push(fact('Precision', `${placeName(a.place)} place`));
    facts.push(fact('Decimal places', String(a.decimalPlaces)));
  }

  const placeVals = digitPlaces(p).map(placeName);
  const rows = p.digits
    .map((_, k) => {
      const role = a.roles[k];
      return `<tr><td class="sf-td-digit" translate="no"><span class="sf-d sf-d-${role}">${p.digits[k].ch}</span></td><td>${placeVals[k]}</td><td class="sf-verdict sf-v-${role}">${ROLE_LABEL[role]}</td><td>${ROLE_REASON[role]}</td></tr>`;
    })
    .join('');
  const expRow = p.exponentSpan ? `<tr><td class="sf-td-digit" translate="no"><span class="sf-exp">${esc(p.raw.slice(...p.exponentSpan).trim())}</span></td><td>exponent</td><td class="sf-verdict">Not counted</td><td>${EXPONENT_REASON}</td></tr>` : '';

  const html =
    `<div class="sf-answer">${headline}<p class="sf-number" translate="no">${highlight(a)}</p>${legend(roles)}</div>` +
    `<dl class="sf-facts">${facts.join('')}</dl>` +
    extra +
    `<h3 class="sf-h3">Digit by digit</h3><div class="sf-table-wrap"><table class="sf-table sf-digits"><thead><tr><th scope="col">Digit</th><th scope="col">Place</th><th scope="col">Counts?</th><th scope="col">Why</th></tr></thead><tbody>${rows}${expRow}</tbody></table></div>`;
  return { html, copy };
}


/* ------------------------------------------------------------------ */
/* Round                                                               */
/* ------------------------------------------------------------------ */

export function roundHtml(input: string, n: number, mode: RoundingMode = 'half-up'): Rendered {
  if (!input.trim()) return { html: '<p class="sf-empty">Type a number above, or press Example.</p>', copy: '' };
  const p = parseNumber(input);
  if (!p.ok) return { html: errorHtml(p.error), copy: '' };
  if (!Number.isInteger(n) || n < 1 || n > 30) return { html: errorHtml('Choose from 1 to 30 significant figures.'), copy: '' };
  const a = analyze(p);
  const r = roundToSigFigs(a, n, mode);
  if (a.kind === 'zero') {
    return {
      html:
        `<div class="sf-answer"><p class="sf-big" translate="no">${esc(r.formatted.primary)}</p><p class="sf-sub">Zero can’t be rounded to significant figures</p></div>` +
        `<p class="sf-note sf-note-warn">Rounding to significant figures starts at the first nonzero digit, and <span translate="no">${esc(p.raw)}</span> has none, so it stays zero. Its precision (the ${placeName(a.place)} place) is unchanged.</p>`,
      copy: r.formatted.primary,
    };
  }
  const f = r.formatted;
  const ds = p.digits.map((d) => d.ch);
  const first = ds.findIndex((c) => c !== '0');
  const cls = (k: number) => {
    if (k < first) return 'sf-d sf-d-leading';
    if (k <= r.lastKept) return 'sf-d sf-keep';
    if (k === r.firstDropped) return 'sf-d sf-decide';
    return 'sf-d sf-drop';
  };
  const kept = ds.slice(first, r.lastKept + 1);
  const lastPlace = placeName(digitPlaces(p)[r.lastKept]);
  const steps: string[] = [];
  steps.push(
    first > 0
      ? `Skip the leading zeros. The first significant digit is <strong>${ds[first]}</strong>.`
      : `Start at the first nonzero digit, <strong>${ds[first]}</strong>.`,
  );
  if (r.padded) {
    steps.push(`The number has only ${sf(ds.length - first)}${a.kind === 'ambiguous' ? ' (or up to ' + a.maxSigFigs + ' if its trailing zeros were measured)' : ''}. To show ${n}, add zeros at the end.`);
  } else {
    steps.push(`Count ${plural(n, 'digit')} from there: <strong translate="no">${kept.join(' ')}</strong>. The last kept digit is <strong>${ds[r.lastKept]}</strong>, in the ${lastPlace} place.`);
    if (r.firstDropped !== null) {
      const d = ds[r.firstDropped];
      const rest = ds.slice(r.firstDropped + 1);
      let why: string;
      if (r.direction === 'none') why = `The dropped ${plural(rest.length + 1, 'digit')} ${rest.length ? 'are' : 'is'} all zero, so nothing changes.`;
      else if (r.tie && mode === 'half-even')
        why = `The next digit is exactly 5 with nothing after it. Round half to even: ${r.direction === 'up' ? `${ds[r.lastKept]} is odd, so it goes up to the even digit` : `${ds[r.lastKept]} is already even, so it stays`}.`;
      else if (r.tie) why = `The next digit is exactly 5 with nothing after it. The usual classroom rule rounds 5 up, so ${ds[r.lastKept]} goes up by 1.`;
      else if (Number(d) >= 5) why = `The next digit is <strong>${d}</strong>${Number(d) === 5 ? ', followed by more nonzero digits' : ''}, which is 5 or more, so round up: ${ds[r.lastKept]} goes up by 1.`;
      else why = `The next digit is <strong>${d}</strong>, which is less than 5, so the kept digits stay the same.`;
      if (r.carry) why += ` Because the 9 rolls over, the carry adds a digit on the left (${esc(p.raw.replace(/^[+-]/, ''))} becomes ${esc(f.standardUsable ? f.standard.replace('−', '') : f.scientific)}), and the result still has ${sf(n)}.`;
      steps.push(why);
      if (r.dec && r.dec.place > 0) steps.push(`Digits dropped to the left of the decimal point become placeholder zeros, which is why scientific notation is the clearest way to write the answer.`);
    }
  }
  steps.push(`Answer: <strong translate="no">${esc(f.primary)}</strong> (${sf(n)}).`);

  const notes: string[] = [];
  if (r.padded) notes.push(`<p class="sf-note sf-note-warn">Adding zeros claims precision the original number doesn’t have. Only round <em>up</em> in sig figs like this if the measurement really was that precise.</p>`);
  if (a.kind === 'ambiguous') notes.push(`<p class="sf-note"><span translate="no">${esc(p.raw)}</span> has ambiguous trailing zeros (${a.sigFigs} to ${a.maxSigFigs} significant figures). The rounding works on its value either way.</p>`);
  if (r.tie) notes.push(`<p class="sf-note">This is an exact tie (a 5 followed by nothing). ${mode === 'half-up' ? 'Some science classes and the ASTM standard round ties to the even digit instead. Switch the rule above to compare.' : 'Most US high school classes round ties up instead. Switch the rule above to compare.'}</p>`);
  notes.push(clarityNote(f, n));

  const html =
    `<div class="sf-answer"><p class="sf-big" translate="no">${esc(f.primary)}</p><p class="sf-sub">${esc(p.raw)} rounded to ${sf(n)}</p>` +
    `<p class="sf-number" translate="no">${highlight(a, cls, false)}</p>` +
    `<p class="sf-legend"><span><i class="sf-key sf-keep"></i>Kept</span>${r.firstDropped !== null ? '<span><i class="sf-key sf-decide"></i>Decides the rounding</span>' : ''}${r.firstDropped !== null && r.firstDropped < p.digits.length - 1 ? '<span><i class="sf-key sf-drop"></i>Dropped</span>' : ''}</p></div>` +
    formatsHtml(f) +
    notes.join('') +
    `<h3 class="sf-h3">How it was rounded</h3><ol class="sf-steps">${steps.map((s) => `<li>${s}</li>`).join('')}</ol>`;
  return { html, copy: f.primary };
}


/* ------------------------------------------------------------------ */
/* Calculate                                                           */
/* ------------------------------------------------------------------ */

const guardHtml = (t: Tracked) => {
  const g = guardDigits(t.value, t.place);
  return `<span class="sf-sigpart">${esc(g.sig)}</span>${g.guard ? `<span class="sf-guard">${esc(g.guard)}</span>` : ''}${g.exact ? '' : '<span class="sf-guard">…</span>'}`;
};

function stepHtml(step: CalcStep, i: number, isLast: boolean): string {
  const input = (x: CalcStep['inputs'][number]) =>
    x.fromStep === null ? `<span translate="no">${esc(x.item.label)}</span>` : `<span class="sf-carried" title="Unrounded result of step ${x.fromStep + 1}">${guardHtml(x.item)}</span>`;
  const expr = step.inputs.map((x) => `${x.op ? `<span class="sf-op">${x.op}</span> ` : ''}${input(x)}`).join(' ');
  const lim = step.limiting.map((k) => step.inputs[k]);
  const name = (x: CalcStep['inputs'][number]) => (x.fromStep === null ? `<strong translate="no">${esc(x.item.label)}</strong>` : `the step ${x.fromStep + 1} result`);
  const result = step.result;
  const who = lim.map(name).join(' and ').replace(/^the/, 'The');
  let rule: string;
  if (step.kind === 'sum') {
    const places = step.inputs.map((x) => `${x.fromStep === null ? esc(x.item.label) : `step ${x.fromStep + 1}`}: ${placeName(x.item.place)}`).join(', ');
    rule = `<strong>Addition/subtraction rule:</strong> the answer can only be as precise as the least precise place. Last significant digits: ${places}. ${who} ${lim.length > 1 ? 'stop' : 'stops'} at the <strong>${placeName(result.place)}</strong> place.`;
  } else if (result.sigFigs === null) {
    rule = `<strong>Multiplication/division:</strong> one factor has no significant digits, so the product is zero.`;
  } else {
    const counts = step.inputs.map((x) => `${x.fromStep === null ? esc(x.item.label) : `step ${x.fromStep + 1}`}: ${x.item.sigFigs}`).join(', ');
    rule = `<strong>Multiplication/division rule:</strong> the answer gets the fewest significant figures of any factor. Counts: ${counts}. ${who} ${lim.length > 1 ? 'have' : 'has'} the fewest, <strong>${result.sigFigs}</strong>.`;
  }
  const rounded = formatDec(step.rounded);
  const outcome = isLast
    ? `Round the final answer to the ${placeName(result.place)} place${result.sigFigs ? ` (${sf(result.sigFigs)})` : ''}: <strong translate="no">${esc(rounded.primary)}</strong>`
    : `Don’t round yet. Carry <span class="sf-carried">${guardHtml(result)}</span> into the next step; it is good to the ${placeName(result.place)} place${result.sigFigs ? ` (${sf(result.sigFigs)})` : ''}. The dimmed digits are guard digits.`;
  return (
    `<li class="sf-step"><p class="sf-step-title"><span class="sf-step-n">${i + 1}</span>${step.kind === 'sum' ? 'Add and subtract' : 'Multiply and divide'}</p>` +
    `<div class="sf-step-body"><p class="sf-calc-line" translate="no">${expr} <span class="sf-op">=</span> ${guardHtml({ ...result, value: step.value })}</p><p>${rule}</p><p>${outcome}</p></div></li>`
  );
}

export function calcHtml(input: string): Rendered {
  if (!input.trim()) return { html: '<p class="sf-empty">Type a calculation above, or press Example.</p>', copy: '' };
  const r = calculate(input);
  if (!r.ok) return { html: errorHtml(r.error), copy: '' };
  const f = r.formatted;
  const n = f.sigFigs;
  const ruleText =
    r.rule === 'sum'
      ? `Final step is addition/subtraction, so the answer is rounded to the <strong>${placeName(r.final.place)}</strong> place.`
      : r.rule === 'product'
        ? `Final step is multiplication/division, so the answer keeps <strong>${r.final.sigFigs === null ? 'no significant figures' : sf(r.final.sigFigs)}</strong>.`
        : 'A single number: it is shown at its own precision.';
  const warnings = r.warnings.map((w) => `<p class="sf-note sf-note-warn">${esc(w)}</p>`).join('');
  const operandRows = r.operands
    .map((o) => {
      const a = o.analysis;
      const count = a.kind === 'zero' ? 'zero' : a.kind === 'ambiguous' ? `${a.sigFigs} <span class="sf-warn-tag">ambiguous (${a.sigFigs}–${a.maxSigFigs})</span>` : String(a.sigFigs);
      return `<tr><td translate="no"><span class="sf-number-sm">${highlight(a, undefined, false)}</span></td><td>${count}</td><td>${a.decimalPlaces}</td><td>${placeName(a.place)}</td></tr>`;
    })
    .join('');
  const html =
    `<div class="sf-answer"><p class="sf-big" translate="no">${esc(f.primary)}</p><p class="sf-sub">${n === null ? 'zero' : sf(n)} · <span translate="no">${esc(r.expression)}</span></p></div>` +
    formatsHtml(f) +
    `<p class="sf-rule">${ruleText}</p>` +
    warnings +
    clarityNote(f, n) +
    (r.steps.length ? `<h3 class="sf-h3">Step by step</h3><ol class="sf-calc-steps">${r.steps.map((s, i) => stepHtml(s, i, i === r.steps.length - 1)).join('')}</ol>` : '') +
    `<h3 class="sf-h3">The numbers you entered</h3><div class="sf-table-wrap"><table class="sf-table"><thead><tr><th scope="col">Number</th><th scope="col">Sig figs</th><th scope="col">Decimal places</th><th scope="col">Last significant digit</th></tr></thead><tbody>${operandRows}</tbody></table></div>`;
  return { html, copy: f.primary };
}
