import type { Appliance, Rate } from '../data/schema';
import { computeCost, costFromDailyKwh, formatMoney, type CostBreakdown } from './calc';

/** True when this appliance uses the kWh/day cost model (cyclic/thermostatic). */
export function isKwhBased(appliance: Appliance): boolean {
  return typeof appliance.kwhPerDayTypical === 'number';
}

/** Unified cost: kWh/day model when available, else watts × hours. */
export function applianceCost(appliance: Appliance, rate: Rate): CostBreakdown {
  return isKwhBased(appliance)
    ? costFromDailyKwh(appliance.kwhPerDayTypical as number, rate.kwhRate)
    : computeCost({
        watts: appliance.watts.typical,
        hoursPerDay: appliance.hoursPerDayDefault,
        kwhRate: rate.kwhRate,
      });
}

/** Canonical URL path for an (appliance, region) pair — the URL contract. */
export function canonicalPath(applianceSlug: string, rate: Rate): string {
  if (rate.country === 'us') {
    return rate.region === 'united-states'
      ? `/cost-to-run/${applianceSlug}/`
      : `/cost-to-run/${applianceSlug}/${rate.region}/`;
  }
  return `/${rate.country}/cost-to-run/${applianceSlug}/`;
}

/** Rate-unit symbol per currency for slider/readout copy. */
export function rateUnit(currency: string): string {
  return currency === 'GBP' ? 'p' : '¢';
}

export interface CostPageMeta {
  h1: string;
  title: string;
  description: string;
  heroAmount: string;
  heroSub: string;
  canonical: string;
}

export function costPageMeta(appliance: Appliance, rate: Rate): CostPageMeta {
  const a = appliance.name.toLowerCase();
  const c = applianceCost(appliance, rate);
  const month = formatMoney(c.costPerMonth, rate.currency);
  const region = rate.regionName;
  const inRegion = rate.region === 'united-states' ? 'the US' : region;

  // Basis line + descriptor adapt to which cost model the appliance uses.
  const basis = isKwhBased(appliance)
    ? `~${(appliance.kwhPerDayTypical as number).toFixed(1)} kWh/day · ${rate.regionName} rate`
    : `${appliance.hoursPerDayDefault} hrs/day · ${appliance.watts.typical} W · ${rate.regionName} rate`;
  const descriptor = isKwhBased(appliance)
    ? `A typical ${a} using about ${(appliance.kwhPerDayTypical as number).toFixed(1)} kWh/day`
    : `A typical ${appliance.watts.typical} W ${a}`;

  return {
    h1: `Cost to run a ${a} in ${inRegion}`,
    title: `Cost to run a ${a} in ${inRegion} (${new Date().getFullYear()}) | RunningCost`,
    description: `${descriptor} in ${inRegion} costs about ${month}/month at ${rate.regionName} electricity rates. See daily, monthly and yearly costs and adjust for your usage.`,
    heroAmount: month,
    heroSub: `at ${basis}`,
    canonical: canonicalPath(appliance.slug, rate),
  };
}
