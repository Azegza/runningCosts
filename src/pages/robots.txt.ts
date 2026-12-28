import { SITE } from '../site';

export const GET = () =>
  new Response(SITE.live ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap-index.xml\n` : 'User-agent: *\nDisallow: /\n');
