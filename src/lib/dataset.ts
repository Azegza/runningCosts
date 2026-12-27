import { appliances, rates } from '../data/load';
import type { Appliance, Rate } from '../data/schema';
import { applianceCost } from './page';

export const DATASET_PATH = '/appliance-running-costs/';
export const DATASET_CSV = '/appliance-running-costs.csv';

/** Every appliance in one region, most expensive to run first. */
export function rankedCosts(rate: Rate): { a: Appliance; c: ReturnType<typeof applianceCost> }[] {
  return appliances
    .map((a) => ({ a, c: applianceCost(a, rate) }))
    .sort((x, y) => y.c.costPerMonth - x.c.costPerMonth);
}

const cell = (v: string | number): string => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** One row per appliance and region, with the price and source behind it. */
export function costCsv(): string {
  const head = [
    'country', 'region', 'appliance', 'kwh_per_day', 'price_per_kwh', 'currency',
    'cost_per_day', 'cost_per_month', 'cost_per_year', 'price_source', 'price_source_url', 'price_checked',
  ];
  const rows = rates.flatMap((r) =>
    rankedCosts(r).map(({ a, c }) => [
      r.country.toUpperCase(), r.regionName, a.name, Number(c.kwhPerDay.toFixed(3)), r.kwhRate, r.currency,
      c.costPerDay.toFixed(2), c.costPerMonth.toFixed(2), c.costPerYear.toFixed(2), r.source, r.sourceUrl, r.lastUpdated,
    ]),
  );
  return [head, ...rows].map((row) => row.map(cell).join(',')).join('\n') + '\n';
}
