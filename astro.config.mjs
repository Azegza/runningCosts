import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

import { SITE } from './src/site.ts';

const states = JSON.parse(readFileSync(new URL('./src/data/states.json', import.meta.url), 'utf8'));
const lastmod = states.map((s) => s.lastChecked).sort().at(-1);

// Static site: every page is rendered at build time, with no server.
export default defineConfig({
  site: SITE.url,
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [react(), sitemap({ lastmod: new Date(`${lastmod}T00:00:00Z`) })],
});
