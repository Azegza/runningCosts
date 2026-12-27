/**
 * JSON-LD builders. Hand-written for full control over the structured data
 * that search engines and AI answers read.
 */

export interface Crumb {
  name: string;
  url: string;
}

export interface QA {
  q: string;
  a: string;
}

export const SITE_NAME = 'RunningCost';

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

export interface PhotoLd {
  url: string;
  caption: string;
  credit: string;
  sourcePage: string;
}

export function webPageLd(
  p: { url: string; name: string; description: string; dateModified: string; photo?: PhotoLd },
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
    ...(p.photo && {
      primaryImageOfPage: {
        '@type': 'ImageObject',
        contentUrl: p.photo.url,
        caption: p.photo.caption,
        creditText: `${p.photo.credit}, Unsplash`,
        creator: { '@type': 'Person', name: p.photo.credit },
        copyrightNotice: p.photo.credit,
        license: 'https://unsplash.com/license',
        acquireLicensePage: p.photo.sourcePage,
      },
    }),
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

/** The downloadable cost table, described so dataset search and assistants can find it. */
export function datasetLd(
  p: { path: string; csv: string; name: string; description: string; dateModified: string; places: string[] },
  site: string,
) {
  const url = new URL(p.path, site).href;
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    '@id': `${url}#dataset`,
    name: p.name,
    description: p.description,
    url,
    dateModified: p.dateModified,
    isAccessibleForFree: true,
    creator: { '@id': `${site}#organization` },
    spatialCoverage: p.places,
    variableMeasured: ['Electricity use per day (kWh)', 'Electricity price per kWh', 'Cost per day', 'Cost per month', 'Cost per year'],
    distribution: { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: new URL(p.csv, site).href },
  };
}
