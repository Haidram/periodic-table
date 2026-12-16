import { ISOTOPE_HUBS } from './isotopes';
import { hubElement, hubPath } from '../lib/isotopes';
import { CATEGORIES } from '../lib/elements';

/**
 * Every published article, newest first. Adding an entry here lists the
 * article on /articles and in "Latest articles" on the home page.
 */
export interface Article {
  /** Site path, without the base, e.g. '/articles/element-charges'. */
  href: string;
  /** Card heading (UK spelling; the card follows the UK/US toggle). */
  title: string;
  /** One or two sentences for the card. */
  blurb: string;
  /** Small label above the title. */
  tag: string;
  /** ISO date. */
  published: string;
  /** ISO date of the last real content change; omit if never revised. Sent to search engines as the sitemap's lastmod. */
  updated?: string;
  author: string;
  /** Symbols of the elements the article is about; their element and isotope pages link to it. */
  elements?: string[];
  /** Card tile: small label above, big text, and colour. Isotope hubs and the older articles get theirs in ArticleCard. */
  tile?: { small: string; big: string; color: string };
}

/** Tile colours for the guides: cations orange and anions blue (as in the ion charge chart), mixed violet. */
const POSITIVE = '#f5a623';
const NEGATIVE = '#0070f3';
const MIXED = '#7928ca';

/** One card per isotope hub, built from src/data/isotopes.ts so new hubs are listed automatically. */
const ISOTOPE_ARTICLES: Article[] = ISOTOPE_HUBS.map((hub) => ({
  href: hubPath(hub),
  title: `Isotopes of ${hubElement(hub).name}`,
  blurb: hub.blurb,
  tag: 'Isotopes',
  published: hub.published,
  updated: hub.updated,
  author: 'Siddiqui Saahab',
}));

/** Newest first; articles published the same day keep the order below. */
export const ARTICLES: Article[] = [
  ...ISOTOPE_ARTICLES,
  // Search Console article pack (queries from 7–13 Dec 2026): four charge guides, five isotope guides, one comparison.
  {
    href: '/articles/tin-charge',
    title: 'What Is the Charge of Tin? Sn²⁺ and Sn⁴⁺ Explained',
    blurb: 'Learn why tin forms Sn²⁺ and Sn⁴⁺ ions and how to calculate the oxidation state of tin in chlorides and oxides.',
    tag: 'Charge guide',
    published: '2026-12-15',
    author: 'Siddiqui Saahab',
    elements: ['Sn'],
    tile: { small: '+2 · +4', big: 'Sn', color: POSITIVE },
  },
  {
    href: '/articles/arsenic-charge',
    title: 'What Is the Charge of Arsenic? −3, +3 and +5 Explained',
    blurb: 'Find the oxidation state of arsenic in arsenides, oxides and chlorides using simple charge calculations.',
    tag: 'Charge guide',
    published: '2026-12-15',
    author: 'Siddiqui Saahab',
    elements: ['As'],
    tile: { small: '−3 · +5', big: 'As', color: MIXED },
  },
  {
    href: '/articles/nickel-charge',
    title: 'What Is the Charge of Nickel? Ni²⁺ and Ni³⁺ Explained',
    blurb: 'Learn why nickel commonly forms Ni²⁺ and how to find its oxidation state in nickel sulphate, hydroxide and other compounds.',
    tag: 'Charge guide',
    published: '2026-12-15',
    author: 'Siddiqui Saahab',
    elements: ['Ni'],
    tile: { small: '+2 · +3', big: 'Ni', color: POSITIVE },
  },
  {
    href: '/articles/iodine-charge',
    title: 'What Is the Charge of Iodine? Iodine vs Iodide',
    blurb: 'Compare neutral iodine with iodide, count their electrons and work out why iodine can have a positive oxidation state in iodates.',
    tag: 'Charge guide',
    published: '2026-12-15',
    author: 'Siddiqui Saahab',
    elements: ['I'],
    tile: { small: '−1', big: 'I', color: NEGATIVE },
  },
  {
    href: '/articles/tungsten-isotopes-comparison',
    title: 'Tungsten-184 vs Tungsten-182, 183 and 186',
    blurb: 'Compare tungsten isotopes by neutron count and natural abundance, and learn why the periodic table gives tungsten an atomic weight of 183.84.',
    tag: 'Isotope guide',
    published: '2026-12-16',
    author: 'Siddiqui Saahab',
    elements: ['W'],
    tile: { small: '184', big: 'W', color: CATEGORIES.transition.color },
  },
  {
    href: '/articles/krypton-86-vs-krypton-84',
    title: 'Krypton-86 vs Krypton-84: What’s the Difference?',
    blurb: 'Compare neutron counts, natural abundance and the historical role of krypton-86 in defining the metre.',
    tag: 'Isotope guide',
    published: '2026-12-16',
    author: 'Siddiqui Saahab',
    elements: ['Kr'],
    tile: { small: '86 · 84', big: 'Kr', color: CATEGORIES['noble-gas'].color },
  },
  {
    href: '/articles/dysprosium-isotopes-comparison',
    title: 'Dysprosium Isotopes from Dy-156 to Dy-164',
    blurb: 'Compare the seven natural isotopes of dysprosium and calculate neutron counts for Dy-161, Dy-162, Dy-163 and Dy-164.',
    tag: 'Isotope guide',
    published: '2026-12-16',
    author: 'Siddiqui Saahab',
    elements: ['Dy'],
    tile: { small: '156–164', big: 'Dy', color: CATEGORIES.lanthanide.color },
  },
  {
    href: '/articles/samarium-isotopes-comparison',
    title: 'Samarium-144, 147, 149 and 154 Compared',
    blurb: 'Compare samarium isotopes by neutron count and abundance, and see how samarium-147 helps scientists study the age of rocks.',
    tag: 'Isotope guide',
    published: '2026-12-16',
    author: 'Siddiqui Saahab',
    elements: ['Sm'],
    tile: { small: '144–154', big: 'Sm', color: CATEGORIES.lanthanide.color },
  },
  {
    href: '/articles/ytterbium-173-isotopes',
    title: 'Ytterbium-173 vs Ytterbium-172 and 174',
    blurb: 'Count the protons and neutrons in Yb-173, compare its abundance with other ytterbium isotopes and distinguish Yb from Y.',
    tag: 'Isotope guide',
    published: '2026-12-16',
    author: 'Siddiqui Saahab',
    elements: ['Yb'],
    tile: { small: '173', big: 'Yb', color: CATEGORIES.lanthanide.color },
  },
  {
    href: '/articles/yttrium-vs-ytterbium',
    title: 'Yttrium vs Ytterbium: What’s the Difference?',
    blurb: 'Compare yttrium and ytterbium by symbol, atomic number, electron configuration, the origin of their names and everyday applications.',
    tag: 'Element comparison',
    published: '2026-12-16',
    author: 'Siddiqui Saahab',
    elements: ['Y', 'Yb'],
    tile: { small: '39 vs 70', big: 'Y/Yb', color: '#16a34a' },
  },
  {
    href: '/tools/significant-figures-calculator',
    title: 'Significant Figures Calculator',
    blurb: 'Count significant figures, round to any precision, and add, subtract, multiply or divide with the correct sig fig rules, with every digit explained.',
    tag: 'Chemistry calculator',
    published: '2026-12-16',
    author: 'Siddiqui Saahab',
    tile: { small: '0.004500', big: '4 SF', color: '#0070f3' },
  },
  {
    href: '/tools/chemical-equation-balancer',
    title: 'Chemical Equation Balancer',
    blurb: 'Balance any chemical equation, including ionic and redox equations, with every step of the math and an atom-by-atom check.',
    tag: 'Chemistry calculator',
    published: '2026-12-16',
    author: 'Siddiqui Saahab',
    tile: { small: 'a + b → c', big: '⇌', color: '#16a34a' },
  },
  {
    href: '/articles/molar-mass-calculator',
    title: 'Molar Mass Calculator',
    blurb: 'Type any chemical formula, such as H2SO4 or CuSO4·5H2O, and get its molar mass in g/mol with every step shown.',
    tag: 'Chemistry calculator',
    published: '2026-12-08',
    updated: '2026-12-09',
    author: 'Siddiqui Saahab',
  },
  {
    href: '/articles/element-charges',
    title: 'Charges of the Elements: Complete Ion Charge Chart',
    blurb: 'The common ion charge of every element in one printable chart, with the rules, the transition metals and the exceptions.',
    tag: 'Chemistry reference',
    published: '2026-12-08',
    author: 'Siddiqui Saahab',
  },
  {
    href: '/articles/first-20-elements',
    title: 'Easy Trick to Memorise the First 20 Elements',
    blurb: 'Learn elements 1 to 20 in about 10 minutes with four short, silly sentences, five elements each.',
    tag: 'Memory trick',
    published: '2026-12-08',
    author: 'Siddiqui Saahab',
  },
].sort((a, b) => b.published.localeCompare(a.published));

/** Articles about an element (Article.elements), optionally of one tag, newest first. */
export const articlesAbout = (symbol: string, tag?: string) => ARTICLES.filter((a) => a.elements?.includes(symbol) && (!tag || a.tag === tag));

export const formatArticleDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
