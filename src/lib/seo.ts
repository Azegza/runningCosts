/**
 * JSON-LD builders. Hand-written for full control over the structured data
 * that search engines and AI answers read.
 */

import { SITE } from '../site';

export interface Crumb {
  name: string;
  url: string;
}

export interface QA {
  q: string;
  a: string;
}

export const SITE_NAME = SITE.name;

export function siteLd(site: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${site}#organization`, name: SITE_NAME, url: site, logo: `${site}icon-512.png` },
      {
        '@type': 'WebSite',
        '@id': `${site}#website`,
        name: SITE_NAME,
        url: site,
        publisher: { '@id': `${site}#organization` },
      },
    ],
  };
}

export function webPageLd(
  p: { url: string; name: string; description: string; dateModified: string },
  site: string,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': p.url,
    url: p.url,
    name: p.name,
    description: p.description,
    dateModified: p.dateModified,
    inLanguage: 'en',
    isPartOf: { '@id': `${site}#website` },
    publisher: { '@id': `${site}#organization` },
  };
}

export function breadcrumbLd(crumbs: Crumb[], site: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: new URL(c.url, site).href,
    })),
  };
}

export function faqLd(qas: QA[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: qas.map((qa) => ({
      '@type': 'Question',
      name: qa.q,
      acceptedAnswer: { '@type': 'Answer', text: qa.a },
    })),
  };
}
