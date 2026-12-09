import { ISOTOPE_HUBS } from './isotopes';
import { hubElement, hubPath } from '../lib/isotopes';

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
}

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

export const formatArticleDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
