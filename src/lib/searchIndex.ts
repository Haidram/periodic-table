/**
 * Site search index, served as /search-index.json and fetched the first time the
 * header search opens. Every entry links to a page (or a section of one) that is
 * built from the same data, so search can never point at a page that does not exist.
 */
import { elements, CATEGORIES, slugOf } from './elements';
import { ISOTOPE_HUBS } from '../data/isotopes';
import { ARTICLES } from '../data/articles';
import { hubElement, hubPath, isotopeAnchor, isotopeName, isotopePath, isotopeSymbol } from './isotopes';
import { spell } from './units';

export type SearchKind = 'element' | 'isotope' | 'guide' | 'article';

export interface SearchEntry {
  /** Kind: drives the label and the ranking tie-break. */
  t: SearchKind;
  /** Title, UK spelling. */
  n: string;
  /** Title, US spelling (only when it differs). */
  u?: string;
  /** One-line detail. */
  d: string;
  /** Path without the base; the client adds it. */
  h: string;
  /** Short badge text: symbol for elements and isotopes. */
  b?: string;
  /** Match terms, lower case, space separated. */
  k: string;
}

const both = (text: string) => {
  const uk = spell(text, 'uk');
  const us = spell(text, 'us');
  return us === uk ? { n: uk } : { n: uk, u: us };
};
const terms = (...words: string[]) => [...new Set(words.map((w) => w.toLowerCase()))].join(' ');

export function buildSearchIndex(): SearchEntry[] {
  const out: SearchEntry[] = [];

  for (const el of elements) {
    const names = both(el.name);
    out.push({
      t: 'element',
      ...names,
      d: `Atomic number ${el.number} · ${CATEGORIES[el.category].label}`,
      h: `/elements/${slugOf(el)}`,
      b: el.symbol,
      k: terms(names.n, names.u ?? names.n, el.symbol, String(el.number)),
    });
  }

  for (const hub of ISOTOPE_HUBS) {
    const el = hubElement(hub);
    out.push({
      t: 'guide',
      ...both(`${el.name} isotopes`),
      d: `Isotope guide · ${hub.natural.length} natural isotopes`,
      h: hubPath(hub),
      b: el.symbol,
      k: terms(spell(el.name, 'uk'), spell(el.name, 'us'), hub.symbol, 'isotopes', `${hub.symbol}isotopes`),
    });
  }

  // Every natural isotope: its own page when it has one, otherwise its section on the hub.
  for (const { hub, iso } of ISOTOPE_HUBS.flatMap((hub) => hub.natural.map((iso) => ({ hub, iso })))) {
    const name = isotopeName(hub, iso);
    out.push({
      t: 'isotope',
      ...both(name),
      d: `${isotopeSymbol(hub, iso)} · ${iso.status === 'stable' ? 'Stable' : 'Radioactive'}${iso.abundance !== null ? ` · ${iso.abundance}% of natural ${hubElement(hub).name.toLowerCase()}` : ''}`,
      h: iso.page ? isotopePath(hub, iso) : `${hubPath(hub)}#${isotopeAnchor(hub, iso)}`,
      b: `${iso.mass}${hub.symbol}`,
      // "samarium-152", "sm-152", "152sm"; the client also matches them without the hyphen.
      k: terms(spell(name, 'uk'), spell(name, 'us'), `${hub.symbol}-${iso.mass}`, `${iso.mass}${hub.symbol}`),
    });
  }

  // Isotope hubs are already listed above as guides.
  const guidePaths = new Set(ISOTOPE_HUBS.map(hubPath));
  for (const a of ARTICLES.filter((a) => !guidePaths.has(a.href))) {
    const title = both(a.title);
    out.push({ t: 'article', ...title, d: a.tag, h: a.href, k: terms(title.n, title.u ?? title.n) });
  }

  return out;
}
