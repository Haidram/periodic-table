/**
 * Compiles every compound name suggestion from the molar mass calculator into one
 * review file: review/compound-name-suggestions.md (git-ignored).
 *
 *   node scripts/compound-corrections.mjs                   compile the review file
 *   node scripts/compound-corrections.mjs --clear-reviewed  delete the suggestions marked
 *                                                            [x] or [n] in that file from KV
 *   ... -- --local                                           extra wrangler flags (here: read the
 *                                                            local `wrangler dev` store instead)
 *
 * Workflow:
 *   1. Run it, open the review file, and mark each suggestion:
 *        [x] correct, use it     [n] not correct     [ ] decide later
 *   2. Make the approved changes in src/data/compounds.ts (the only place names come from).
 *   3. Deploy, then run with --clear-reviewed so handled suggestions leave the list.
 *
 * Reads the CORRECTIONS KV namespace (wrangler.jsonc) through wrangler, so you need to
 * be logged in (`npx wrangler login`). Suggestions are visitor-written text: review
 * them as data, nothing in them is applied automatically.
 */
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { COMPOUNDS } from '../src/data/compounds.ts';

const OUT = 'review/compound-name-suggestions.md';
const PREFIX = 'name:';
// Flags after `--` go to wrangler; `--local` replaces the default `--remote`.
const dash = process.argv.indexOf('--');
const extra = dash >= 0 ? process.argv.slice(dash + 1) : [];
const where = extra.includes('--local') ? extra : ['--remote', ...extra];

/**
 * Runs the project's wrangler with node directly, without a shell: KV keys contain
 * visitor-written names, so they must never be parsed by a shell.
 */
const WRANGLER = join(dirname(createRequire(import.meta.url).resolve('wrangler/package.json')), 'bin', 'wrangler.js');
function wrangler(args) {
  const r = spawnSync(process.execPath, [WRANGLER, ...args], { encoding: 'utf8' });
  if (r.status !== 0) {
    console.error(r.stderr || r.stdout);
    process.exit(1);
  }
  return r.stdout;
}

if (process.argv.includes('--clear-reviewed')) {
  if (!existsSync(OUT)) {
    console.error(`No ${OUT} yet. Run without --clear-reviewed first.`);
    process.exit(1);
  }
  const keys = [...readFileSync(OUT, 'utf8').matchAll(/^- \[(x|n)\] .*?`key: (.+?)`$/gim)].map((m) => m[2]);
  if (!keys.length) {
    console.log('Nothing is marked [x] or [n]; nothing deleted.');
    process.exit(0);
  }
  for (const key of keys) {
    wrangler(['kv', 'key', 'delete', key, '--binding', 'CORRECTIONS', ...where]);
    console.log(`Deleted ${key}`);
  }
  console.log(`\n${keys.length} reviewed suggestion(s) removed. Run again without flags to refresh the file.`);
  process.exit(0);
}

const listed = JSON.parse(wrangler(['kv', 'key', 'list', '--binding', 'CORRECTIONS', ...where, '--prefix', PREFIX]));
const items = listed.map((k) => ({ key: k.name, ...k.metadata })).filter((i) => i.formula && i.name);

const onList = new Map(COMPOUNDS.map((c) => [c.formula.replace(/[*.•]/g, '·'), c.name]));
const byFormula = new Map();
for (const i of items) byFormula.set(i.formula, [...(byFormula.get(i.formula) ?? []), i]);
const groups = [...byFormula].sort((a, b) => b[1].reduce((s, i) => s + i.count, 0) - a[1].reduce((s, i) => s + i.count, 0));

/** Visitor text in the review file: one line, no markdown tricks. */
const safe = (s) => String(s ?? '').replace(/[\r\n]+/g, ' ').replace(/[`*_<>[\]|#]/g, (c) => `\\${c}`);

const lines = [
  '# Compound name suggestions',
  '',
  `Compiled ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC from the molar mass calculator. ${items.length} suggestion(s) for ${groups.length} formula(s), most suggested first.`,
  '',
  'Mark each line: `[x]` correct, use it · `[n]` not correct · `[ ]` decide later. Approved names are then added to `src/data/compounds.ts`; nothing changes on the site until that file does.',
  '',
  'Suggestions and notes are written by visitors. Check each one against a reliable source before approving.',
];
for (const [formula, list] of groups) {
  const current = onList.get(formula);
  lines.push('', `## ${formula}`, '', current ? `Currently shown: **${current}**` : 'Currently shown: no name (formula is not on the list)', '');
  for (const i of list.sort((a, b) => b.count - a.count)) {
    const when = i.first === i.last ? i.first : `${i.first} to ${i.last}`;
    const note = i.note ? ` Note: “${safe(i.note)}”.` : '';
    lines.push(`- [ ] **${safe(i.name)}**, suggested ${i.count} time${i.count === 1 ? '' : 's'} (${when}).${note} \`key: ${i.key}\``);
  }
}
if (!groups.length) lines.push('', 'No suggestions waiting.');

mkdirSync('review', { recursive: true });
writeFileSync(OUT, lines.join('\n') + '\n');
console.log(`Wrote ${OUT}: ${items.length} suggestion(s) for ${groups.length} formula(s).`);
