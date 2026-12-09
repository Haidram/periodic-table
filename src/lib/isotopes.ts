/** Helpers for the isotope hub pages (data: src/data/isotopes.ts). */
import { ISOTOPE_HUBS, type Isotope, type IsotopeHub } from '../data/isotopes';
import { CATEGORIES, elements, slugOf, url, type Element } from './elements';
import { sup } from './units';

const bySymbol = new Map(elements.map((e) => [e.symbol, e]));

export const hubElement = (hub: IsotopeHub): Element => bySymbol.get(hub.symbol)!;

/** /isotopes/krypton */
export const hubPath = (hub: IsotopeHub) => `/isotopes/${slugOf(hubElement(hub))}`;
/** /isotopes/krypton-84 */
export const isotopePath = (hub: IsotopeHub, iso: Isotope) => `${hubPath(hub)}-${iso.mass}`;
/** /isotopes/krypton-84/sds */
export const sdsPath = (hub: IsotopeHub, iso: Isotope) => `${isotopePath(hub, iso)}/sds`;
/** Anchor of an isotope's section on its hub: /isotopes/krypton#krypton-84 */
export const isotopeAnchor = (hub: IsotopeHub, iso: Isotope) => `${slugOf(hubElement(hub))}-${iso.mass}`;

/** "Krypton-84" (UK element name; wrap in <Spell> where shown). */
export const isotopeName = (hub: IsotopeHub, iso: Isotope) => `${hubElement(hub).name}-${iso.mass}`;
/** "⁸⁴Kr" */
export const isotopeSymbol = (hub: IsotopeHub, iso: Isotope) => `${sup(String(iso.mass))}${hub.symbol}`;
/** Other ways people write the isotope: "Kr-84", "84Kr". */
export const isotopeAliases = (hub: IsotopeHub, iso: Isotope) => [`${hub.symbol}-${iso.mass}`, `${iso.mass}${hub.symbol}`];
export const neutrons = (hub: IsotopeHub, iso: Isotope) => iso.mass - hubElement(hub).number;
/** "Stable" or "Radioactive (half-life 1.07 × 10¹¹ years)", for property tables. */
export const stabilityText = (iso: Isotope) => (iso.status === 'stable' ? 'Stable' : `Radioactive (half-life ${iso.halfLife})`);

/** Last meaningful content change of a hub (for dateModified and sitemap lastmod). */
export const hubModified = (hub: IsotopeHub) => hub.updated ?? hub.published;

/** Isotope hub for an element, if one exists (used to link element pages to it). */
export const hubFor = (symbol: string) => ISOTOPE_HUBS.find((h) => h.symbol === symbol) ?? null;

/** Every isotope that has its own page. */
export const isotopePages = () => ISOTOPE_HUBS.flatMap((hub) => hub.natural.filter((i) => i.page).map((iso) => ({ hub, iso })));

/** Isotope pages that also get a /sds safety summary (only hubs with verified SDS data). */
export const sdsPages = () => isotopePages().filter(({ hub }) => hub.sdsPages);
export const hasSdsPage = (hub: IsotopeHub, iso: Isotope) => Boolean(hub.sdsPages && iso.page);

/** The other hubs, nearest atomic number first, for "related isotopes" links. */
export const relatedHubs = (hub: IsotopeHub, count = 4) => {
  const z = hubElement(hub).number;
  return ISOTOPE_HUBS.filter((h) => h !== hub)
    .sort((a, b) => Math.abs(hubElement(a).number - z) - Math.abs(hubElement(b).number - z))
    .slice(0, count)
    .sort((a, b) => hubElement(a).number - hubElement(b).number);
};

/**
 * Sources for every hub: the data in src/data/isotopes.ts was checked against these.
 * One list, so a new hub gets the same references without copying them.
 */
export const referencesFor = (hub: IsotopeHub) => {
  const el = hubElement(hub);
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
export function hubStats(hub: IsotopeHub) {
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
export function relatedElements(hub: IsotopeHub, count = 5) {
  const el = hubElement(hub);
  const group = el.group === null ? [] : elements.filter((e) => e.group === el.group && e !== el).sort((a, b) => Math.abs(a.period - el.period) - Math.abs(b.period - el.period) || a.period - b.period);
  const neighbours = elements.filter((e) => Math.abs(e.number - el.number) === 1);
  const picked = [...new Set([...group.slice(0, 3), ...neighbours])].slice(0, count);
  return picked.map((e) => ({ el: e, hub: hubFor(e.symbol), relation: el.group !== null && e.group === el.group ? `Group ${el.group}` : 'Neighbour' }));
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
