import type { APIRoute } from 'astro';
import { buildSearchIndex } from '../lib/searchIndex';

/** Static JSON for the header search (src/components/SiteSearch.astro). Not a page: not in the sitemap. */
export const GET: APIRoute = () =>
  new Response(JSON.stringify(buildSearchIndex()), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
