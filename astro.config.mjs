import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// RunningCost — static pSEO site. No SSR, no server: every page pre-rendered.
// Plain CSS (no utility framework) — lean output, CWV-first.
// https://astro.build/config
export default defineConfig({
  site: 'https://runningcost.com',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [react(), mdx(), sitemap()],
});
