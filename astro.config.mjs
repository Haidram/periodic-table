// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { copyFile, readFile } from 'node:fs/promises';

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
  integrations: [sitemap({ filter: (page) => !/\/(contact\/thanks|404|500)\/?$/.test(page) }), sitemapAlias()],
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
