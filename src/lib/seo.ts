/**
 * JSON-LD builders. Hand-written for full control over the structured data
 * Google + AI Overviews read (AEO/GEO is the core ranking surface — Phase 2).
 * FAQPage + BreadcrumbList ship on every page.
 */

export interface Crumb {
  name: string;
  url: string;
}

export interface QA {
  q: string;
  a: string;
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
