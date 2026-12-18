/** Helpers for the isotope hub pages (data: src/data/isotopes.ts). */
import { ISOTOPE_ARTICLES, ISOTOPE_HUBS, type Isotope, type IsotopeArticle, type IsotopeHub, type NaturalIsotope } from '../data/isotopes';

/**
 * An element's natural isotopes: what the shared tables, chart and sidebar need. A hub is
 * one; so is a single-isotope page without a hub (ISOTOPE_ARTICLES).
 */
export interface IsotopeSet {
  symbol: string;
  natural: NaturalIsotope[];
}
type HasSymbol = { symbol: string };
type HasMass = { mass: number };
import { CATEGORIES, elements, slugOf, url, type Element } from './elements';
import { sup } from './units';

const bySymbol = new Map(elements.map((e) => [e.symbol, e]));

export const hubElement = (hub: HasSymbol): Element => bySymbol.get(hub.symbol)!;

/** /isotopes/krypton */
export const hubPath = (hub: IsotopeHub) => `/isotopes/${slugOf(hubElement(hub))}`;
/** /isotopes/krypton-84 */
export const isotopePath = (hub: IsotopeHub, iso: Isotope) => `${hubPath(hub)}-${iso.mass}`;
/** /isotopes/krypton-84/sds */
export const sdsPath = (hub: IsotopeHub, iso: Isotope) => `${isotopePath(hub, iso)}/sds`;
/** Anchor of an isotope's section on its hub: /isotopes/krypton#krypton-84 */
export const isotopeAnchor = (hub: HasSymbol, iso: HasMass) => `${slugOf(hubElement(hub))}-${iso.mass}`;

/** "Krypton-84" (UK element name; wrap in <Spell> where shown). */
export const isotopeName = (hub: HasSymbol, iso: HasMass) => `${hubElement(hub).name}-${iso.mass}`;
/** "⁸⁴Kr" */
export const isotopeSymbol = (hub: HasSymbol, iso: HasMass) => `${sup(String(iso.mass))}${hub.symbol}`;
/** Other ways people write the isotope: "Kr-84", "84Kr". */
export const isotopeAliases = (hub: HasSymbol, iso: HasMass) => [`${hub.symbol}-${iso.mass}`, `${iso.mass}${hub.symbol}`];
export const neutrons = (hub: HasSymbol, iso: HasMass) => iso.mass - hubElement(hub).number;
/** "Stable" or "Radioactive (half-life 1.07 × 10¹¹ years)", for property tables. */
export const stabilityText = (iso: NaturalIsotope) => (iso.status === 'stable' ? 'Stable' : `Radioactive (half-life ${iso.halfLife})`);

/** Last meaningful content change of a hub (for dateModified and sitemap lastmod). */
export const hubModified = (hub: IsotopeHub) => hub.updated ?? hub.published;

/** Isotope hub for an element, if one exists (used to link element pages to it). */
export const hubFor = (symbol: string) => ISOTOPE_HUBS.find((h) => h.symbol === symbol) ?? null;

/** Every isotope that has its own page. */
export const isotopePages = () => ISOTOPE_HUBS.flatMap((hub) => hub.natural.filter((i) => i.page).map((iso) => ({ hub, iso })));

/** Isotope records with an explicitly listed /sds summary (including articles such as W-184). */
export const sdsPages = () => ISOTOPE_HUBS.flatMap((hub) =>
  hub.natural.filter((iso) => hasSdsPage(hub, iso)).map((iso) => ({
    hub, iso, verified: hub.sdsPages?.verified?.(iso.mass) ?? false,
  })),
);
export const hasSdsPage = (hub: IsotopeHub, iso: Isotope) =>
  Boolean(hub.sdsPages?.masses?.includes(iso.mass) && (iso.page || articleFor(hub.symbol, iso.mass)));

/** The other hubs, nearest atomic number first, for "related isotopes" links. */
export const relatedHubs = (hub: IsotopeHub, count = 4) => relatedHubsByNumber(hubElement(hub).number, count);

/** Hubs nearest atomic number `z` (excluding element z's own hub), for pages without a hub too. */
export const relatedHubsByNumber = (z: number, count = 4) => {
  return ISOTOPE_HUBS.filter((h) => hubElement(h).number !== z)
    .sort((a, b) => Math.abs(hubElement(a).number - z) - Math.abs(hubElement(b).number - z))
    .slice(0, count)
    .sort((a, b) => hubElement(a).number - hubElement(b).number);
};

/**
 * Sources for every hub: the data in src/data/isotopes.ts was checked against these.
 * One list, so a new hub gets the same references without copying them.
 */
export const referencesFor = (hub: IsotopeHub) => referencesForElement(hubElement(hub));

/** Same sources, for pages without a hub (ISOTOPE_ARTICLES). */
export const referencesForElement = (el: Element) => {
  return [
    {
      title: `Atomic weight of ${el.name.toLowerCase()}: isotopic composition`,
      publisher: 'IUPAC Commission on Isotopic Abundances and Atomic Weights (CIAAW)',
      href: `https://www.ciaaw.org/${slugOf(el)}.htm`,
      note: 'Natural abundances and atomic masses',
    },
    {
      title: 'Live Chart of Nuclides',
      publisher: 'International Atomic Energy Agency (IAEA), Nuclear Data Section',
      href: 'https://www-nds.iaea.org/relnsd/vcharthtml/VChartHTML.html',
      note: 'Half-lives, decay modes and nuclear spins (ENSDF)',
    },
    {
      title: 'NuDat 3',
      publisher: 'National Nuclear Data Center (NNDC), Brookhaven National Laboratory',
      href: 'https://www.nndc.bnl.gov/nudat3/',
      note: 'Evaluated nuclear structure and decay data',
    },
    {
      title: `Atomic weights and isotopic compositions: ${el.name.toLowerCase()}`,
      publisher: 'National Institute of Standards and Technology (NIST)',
      href: `https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=${el.symbol}`,
      note: 'Relative atomic masses and isotopic compositions',
    },
  ];
};

/** Element of a single-isotope page without a hub. */
export const articleElement = (a: IsotopeArticle): Element => bySymbol.get(a.symbol)!;
/** /isotopes/tungsten-184 (same URL scheme as hub-backed isotope pages). */
export const articlePath = (a: IsotopeArticle) => `/isotopes/${slugOf(articleElement(a))}-${a.mass}`;
/** "Tungsten-184" */
export const articleName = (a: IsotopeArticle) => `${articleElement(a).name}-${a.mass}`;
/** "¹⁸⁴W" */
export const articleSymbol = (a: IsotopeArticle) => `${sup(String(a.mass))}${a.symbol}`;
export const articleModified = (a: IsotopeArticle) => a.updated ?? a.published;
/** Single-isotope pages for an element without a hub (linked from its element page). */
export const articlesFor = (symbol: string) => ISOTOPE_ARTICLES.filter((a) => a.symbol === symbol);

/** Single-isotope article for this isotope, if there is one (it may sit beside a hub). */
export const articleFor = (symbol: string, mass: number) => ISOTOPE_ARTICLES.find((a) => a.symbol === symbol && a.mass === mass) ?? null;

/** An isotope's own page, from the hub's `page` or a single-isotope article; null if it has none. */
export const ownPagePath = (hub: IsotopeHub, iso: Isotope) => {
  if (iso.page) return isotopePath(hub, iso);
  const a = articleFor(hub.symbol, iso.mass);
  return a ? articlePath(a) : null;
};

const NATURAL_KEYS = ['atomicMass', 'abundance', 'status', 'halfLife', 'decay', 'spin'] as const;
for (const a of ISOTOPE_ARTICLES) {
  const self = a.natural.find((n) => n.mass === a.mass);
  if (!self || self.abundance !== a.abundance || self.atomicMass !== a.atomicMass || self.spin !== a.spin) throw new Error(`${articleName(a)}: mass, abundance or spin missing from or inconsistent with its natural isotope table.`);
  const hub = hubFor(a.symbol);
  if (!hub) continue;
  // One URL, one page; and the article and hub must not disagree on the numbers.
  if (hub.natural.some((i) => i.mass === a.mass && i.page)) throw new Error(`${articleName(a)}: has both an ISOTOPE_ARTICLES entry and a \`page\` on its hub; keep one.`);
  const masses = (l: HasMass[]) => l.map((i) => i.mass).join(',');
  if (masses(hub.natural) !== masses(a.natural)) throw new Error(`${articleName(a)}: natural isotopes differ from the ${a.symbol} hub.`);
  for (const n of a.natural) {
    const h = hub.natural.find((i) => i.mass === n.mass)!;
    const diff = NATURAL_KEYS.filter((k) => (n[k] ?? null) !== (h[k] ?? null));
    if (diff.length) throw new Error(`${articleName(a)}: ${a.symbol}-${n.mass} ${diff.join(', ')} differ from the hub.`);
  }
}
for (const hub of ISOTOPE_HUBS) {
  if (hub.natural.filter((i) => i.spotlight).length > 1) throw new Error(`${hub.symbol} hub: at most one isotope may have a spotlight.`);
}

/** Element tile colours (category tint), as on /isotopes and the periodic table. */
export const elementTileStyle = (category: keyof typeof CATEGORIES) =>
  `background:color-mix(in srgb, ${CATEGORIES[category].color} var(--cat-tint-strong), var(--color-canvas));box-shadow:inset 0 2px 0 ${CATEGORIES[category].color}`;

export const absUrl = (path: string, site: URL | undefined) => new URL(url(path), site).href;

/** Standard atomic weight exactly as in the element data (178.49); [mass number] for elements without one. */
export const atomicWeight = (m: number) => (Number.isInteger(m) ? `[${m}]` : String(m));

const SUP_DIGITS: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
const UNIT_SECONDS: Record<string, number> = { second: 1, minute: 60, hour: 3600, day: 86400, year: 31_557_600 };
const SCALE: Record<string, number> = { thousand: 1e3, million: 1e6, billion: 1e9 };

/**
 * Half-life text → seconds, so tables sort by time rather than text. Handles
 * "42.4 days", "8.9 million years" and "2.0 × 10¹⁵ years". Returns null for text it
 * does not recognise (that row then sorts last), never a guess.
 */
export function halfLifeSeconds(text: string): number | null {
  const m = text
    .replace(/^(?:~\s*|about\s+)/i, '')
    .match(/^([\d,.]+)(?:\s*×\s*10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+))?\s+(?:(thousand|million|billion)\s+)?(second|minute|hour|day|year)s?$/);
  if (!m) return null;
  const exp = m[2] ? Number([...m[2]].map((c) => SUP_DIGITS[c]).join('')) : 0;
  return Number(m[1].replace(/,/g, '')) * 10 ** exp * (m[3] ? SCALE[m[3]] : 1) * UNIT_SECONDS[m[4]];
}

/** Counts for the quick-fact cards. `mostAbundant` is null when no isotope has an abundance. */
export function hubStats(hub: IsotopeSet) {
  const withAbundance = hub.natural.filter((i) => i.abundance !== null);
  return {
    natural: hub.natural.length,
    stable: hub.natural.filter((i) => i.status === 'stable').length,
    radioactiveNatural: hub.natural.filter((i) => i.status === 'radioactive').length,
    mostAbundant: withAbundance.length ? withAbundance.reduce((a, b) => (Number(b.abundance) > Number(a.abundance) ? b : a)) : null,
  };
}

/**
 * Elements related to a hub's element: the rest of its group (nearest period first),
 * then its neighbours by atomic number. f-block elements (no group) get neighbours only.
 * Each comes with its isotope hub when one exists, so links prefer the isotope page.
 */
export function relatedElements(hub: HasSymbol, count = 5) {
  const el = hubElement(hub);
  const group = el.group === null ? [] : elements.filter((e) => e.group === el.group && e !== el).sort((a, b) => Math.abs(a.period - el.period) - Math.abs(b.period - el.period) || a.period - b.period);
  const neighbours = elements.filter((e) => Math.abs(e.number - el.number) === 1);
  const picked = [...new Set([...group.slice(0, 3), ...neighbours])].slice(0, count);
  return picked.map((e) => ({ el: e, hub: hubFor(e.symbol), relation: el.group !== null && e.group === el.group ? `Group ${el.group}` : 'Neighbour' }));
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
