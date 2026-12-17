# Periodic Table Free

**An interactive periodic table and chemistry learning platform.**

[![Live site](https://img.shields.io/badge/Live-periodictablefree.com-2EA44F?style=flat-square)](https://periodictablefree.com/)
![Astro](https://img.shields.io/badge/Astro-BC52EE?style=flat-square&logo=astro&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white)

Live at **[periodictablefree.com](https://periodictablefree.com/)**.

## Overview

Periodic Table Free is a fast, static-first website for students and anyone learning chemistry. It shows all 118 elements in an interactive table and adds reference pages, articles and calculators around it.

## Features

- **Interactive table** — hover or select an element to see its name, electron configuration, density, common charges, electronegativity, top producing country and rarity
- **Colour modes** — recolour the table by category, rarity, density, charge or electron configuration
- **Temperature control** — set a temperature to see each element's state
- **Element and isotope pages**, articles and a mnemonics page
- **Calculators** — molar mass, chemical equation balancing and significant figures
- **Contact form** handled by a Cloudflare Worker

## Technology stack

| Layer | Technology |
| --- | --- |
| Site framework | Astro (static output), TypeScript |
| Styling | Tailwind CSS |
| Server-side | Cloudflare Workers (`/api/*` routes), Cloudflare Email Routing, Workers KV |
| Testing | Vitest |
| SEO | `@astrojs/sitemap`, generated Open Graph images |

## Architecture

```text
Browser ──► Cloudflare (static assets from ./dist)
              │
              └─ /api/* ──► worker/index.js
                              ├─ /api/contact        → validates the form, emails it via Email Routing
                              └─ /api/compound-name  → stores name suggestions in a KV namespace for review
```

- `src/pages/` — routes (table, element pages, articles, calculators)
- `src/lib/` — chemistry logic: formula parsing, equation balancing, significant figures (with unit tests)
- `src/components/`, `src/layouts/`, `src/styles/` — UI
- `src/data/` — element, isotope and article data
- `worker/` — the Cloudflare Worker for API routes
- `scripts/` — build helpers (Open Graph image generation, compound corrections)

## Getting started

Requirements: Node.js (version in `.node-version`) and npm.

```sh
git clone https://github.com/Haidram/periodic-table.git
cd periodic-table
npm install
npm run dev        # http://localhost:4321
```

## Usage

| Command | Action |
| --- | --- |
| `npm run dev` | Start the local dev server |
| `npm run build` | Build the production site to `./dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run deploy` | Build and deploy with Wrangler |

## Testing

```sh
npm test           # runs Vitest
```

Unit tests cover the formula parser, equation balancer, significant-figure logic and case correction (`src/lib/*.test.ts`).

## Engineering notes

- Chemistry logic (parsing formulas, balancing equations, counting significant figures) lives in plain TypeScript modules in `src/lib/`, separate from the UI, so it can be unit-tested directly.
- Pages are pre-rendered to static files; the Worker only runs for `/api/*`, which keeps the site fast and cheap to host.
