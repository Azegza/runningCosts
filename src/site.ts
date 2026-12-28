/**
 * Name and address of the site, in one place. No domain has been chosen yet:
 * while `live` is false every page is noindex and robots.txt blocks crawlers,
 * so a preview can never be indexed under the wrong address.
 */
export const SITE = {
  name: 'Used Car Costs',
  url: 'https://example.com',
  live: false,
} as const;
