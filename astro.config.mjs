import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// Every figure on the site depends on the rates, so their newest check date is
// the honest "last modified" for the sitemap.
const rates = JSON.parse(readFileSync(new URL('./src/data/rates.json', import.meta.url), 'utf8'));
const lastmod = rates.map((r) => r.lastUpdated).sort().at(-1);

// RunningCost — static pSEO site. No SSR, no server: every page pre-rendered.
// Plain CSS (no utility framework) — lean output, CWV-first.
// https://astro.build/config
export default defineConfig({
  site: 'https://runningcost.com',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [react(), mdx(), sitemap({ lastmod: new Date(`${lastmod}T00:00:00Z`) })],
});
