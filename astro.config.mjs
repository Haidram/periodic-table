// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { copyFile, readFile } from 'node:fs/promises';
import { ARTICLES } from './src/data/articles';
import { LEGAL_UPDATED } from './src/data/sitePages';
import { ISOTOPE_HUBS } from './src/data/isotopes';
import { hubPath, isotopePages, isotopePath, sdsPath } from './src/lib/isotopes';

/**
 * Sitemap <lastmod> for pages with a known content date: each article's
 * updated/published date, the newest of those for /articles, each isotope
 * hub's date for its hub, isotope and SDS pages, the newest hub for /isotopes,
 * and the legal review date for the legal pages. Other pages get none rather than a guess,
 * since search engines ignore lastmod once it proves unreliable.
 */
const lastmodByPath = new Map([
  ...ARTICLES.map((a) => [a.href, a.updated ?? a.published]),
  ['/articles', ARTICLES.map((a) => a.updated ?? a.published).sort().at(-1)],
  ...isotopePages().flatMap(({ hub, iso }) => [
    [isotopePath(hub, iso), hub.published],
    [sdsPath(hub, iso), hub.published],
  ]),
  ...ISOTOPE_HUBS.map((hub) => [hubPath(hub), hub.published]),
  ['/isotopes', ISOTOPE_HUBS.map((hub) => hub.published).sort().at(-1)],
  ['/privacy-policy', LEGAL_UPDATED],
  ['/terms', LEGAL_UPDATED],
]);

/**
 * Also publish the sitemap at /sitemap.xml, the conventional address crawlers
 * and SEO tools check first. Runs after @astrojs/sitemap: with a single chunk,
 * copy the full URL list; if it ever splits into several, copy the index.
 */
const sitemapAlias = () => ({
  name: 'sitemap-xml-alias',
  hooks: {
    'astro:build:done': async ({ dir }) => {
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
      filter: (page) => !/\/(contact\/thanks|404|500)\/?$/.test(page),
      serialize(item) {
        const path = new URL(item.url).pathname.slice((process.env.BASE_PATH ?? '/').replace(/\/$/, '').length).replace(/\/$/, '') || '/';
        const date = lastmodByPath.get(path);
        return date ? { ...item, lastmod: new Date(date).toISOString() } : item;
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
