// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { copyFile, readdir, readFile, writeFile } from 'node:fs/promises';
import { ARTICLES } from './src/data/articles';
import { LEGAL_UPDATED } from './src/data/sitePages';
import { ISOTOPE_ARTICLES, ISOTOPE_HUBS } from './src/data/isotopes';
import { articleModified, articlePath, hubModified, hubPath, isotopePages, isotopePath, sdsPages, sdsPath } from './src/lib/isotopes';

/**
 * Sitemap <lastmod> for pages with a known content date: each article's
 * updated/published date, the newest of those for /articles, each isotope
 * hub's last content change (updated ?? published, set by hand in
 * src/data/isotopes.ts, never the build date) for its hub, isotope and SDS
 * pages, each single-isotope article's date (ISOTOPE_ARTICLES), the newest of those for /isotopes,
 * and the legal review date for the legal pages. Other pages get none rather than a guess,
 * since search engines ignore lastmod once it proves unreliable. Every date must be
 * YYYY-MM-DD (checked below); the sitemap prints it as is.
 */
const lastmodByPath = new Map([
  ...ARTICLES.map((a) => [a.href, a.updated ?? a.published]),
  ['/articles', ARTICLES.map((a) => a.updated ?? a.published).sort().at(-1)],
  ...isotopePages().map(({ hub, iso }) => [isotopePath(hub, iso), hubModified(hub)]),
  ...sdsPages().map(({ hub, iso }) => [sdsPath(hub, iso), hubModified(hub)]),
  ...ISOTOPE_HUBS.map((hub) => [hubPath(hub), hubModified(hub)]),
  ...ISOTOPE_ARTICLES.map((a) => [articlePath(a), articleModified(a)]),
  ['/isotopes', [...ISOTOPE_HUBS.map(hubModified), ...ISOTOPE_ARTICLES.map(articleModified)].sort().at(-1)],
  ['/privacy-policy', LEGAL_UPDATED],
  ['/terms', LEGAL_UPDATED],
]);

const unverifiedSds = new Set(
  sdsPages().filter(({ verified }) => !verified).map(({ hub, iso }) => sdsPath(hub, iso)),
);

for (const [path, date] of lastmodByPath) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) throw new Error(`Sitemap lastmod for ${path} must be YYYY-MM-DD, got ${date}`);
}

/**
 * Runs after @astrojs/sitemap:
 * - Prints <lastmod> as a date only (YYYY-MM-DD). The sitemap library always writes a
 *   full timestamp (2026-12-09T00:00:00.000Z), which implies a time we never set.
 * - Also publishes the sitemap at /sitemap.xml, the conventional address crawlers
 *   and SEO tools check first: with a single chunk, the full URL list; if it ever
 *   splits into several, the index.
 */
const sitemapAlias = () => ({
  name: 'sitemap-xml-alias',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      for (const file of (await readdir(dir)).filter((f) => /^sitemap-\d+\.xml$/.test(f))) {
        const url = new URL(file, dir);
        const xml = await readFile(url, 'utf8');
        await writeFile(url, xml.replace(/<lastmod>(\d{4}-\d{2}-\d{2})T[^<]*<\/lastmod>/g, '<lastmod>$1</lastmod>'));
      }
      const index = await readFile(new URL('sitemap-index.xml', dir), 'utf8');
      const chunks = index.match(/<loc>/g)?.length ?? 0;
      const source = chunks === 1 ? 'sitemap-0.xml' : 'sitemap-index.xml';
      await copyFile(new URL(source, dir), new URL('sitemap.xml', dir));
    },
  },
});

// https://astro.build/config
export default defineConfig({
  // Optional overrides for hosting under another domain or a sub-path.
  site: process.env.SITE ?? 'https://periodictablefree.com',
  base: process.env.BASE_PATH ?? '/',
  trailingSlash: 'never',
  integrations: [
    sitemap({
      filter(page) {
        const base = (process.env.BASE_PATH ?? '/').replace(/\/$/, '');
        const path = new URL(page).pathname.slice(base.length).replace(/\/$/, '');
        return !unverifiedSds.has(path) && !['/contact/thanks', '/404', '/500', '/articles/molar-mass-calculator', '/molar-mass-calculator'].includes(path);
      },
      serialize(item) {
        const path = new URL(item.url).pathname.slice((process.env.BASE_PATH ?? '/').replace(/\/$/, '').length).replace(/\/$/, '') || '/';
        const date = lastmodByPath.get(path);
        return date ? { ...item, lastmod: date } : item;
      },
    }),
    sitemapAlias(),
  ],
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Geist',
      cssVariable: '--font-geist',
      weights: ['400 600'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Arial', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Geist Mono',
      cssVariable: '--font-geist-mono',
      weights: ['400 500'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'monospace'],
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
