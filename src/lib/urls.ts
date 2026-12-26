import type { Rate } from '../data/schema';

/** Canonical URL path for an (appliance, region) pair: the URL contract. */
export function canonicalPath(applianceSlug: string, rate: Pick<Rate, 'country' | 'region'>): string {
  if (rate.country === 'us') {
    return rate.region === 'united-states'
      ? `/cost-to-run/${applianceSlug}/`
      : `/cost-to-run/${applianceSlug}/${rate.region}/`;
  }
  return `/${rate.country}/cost-to-run/${applianceSlug}/`;
}
