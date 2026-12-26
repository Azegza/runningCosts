import type { Rate } from '../data/schema';
import { usStates, rates } from '../data/load';

/** [column, row] on the 11 × 8 tile map, plus the postal abbreviation. */
export const STATE_TILES: Record<string, { abbr: string; col: number; row: number }> = {};

const layout: Record<string, string[]> = {
  alaska: ['AK', '0', '0'], maine: ['ME', '10', '0'],
  wisconsin: ['WI', '5', '1'], vermont: ['VT', '9', '1'], 'new-hampshire': ['NH', '10', '1'],
  washington: ['WA', '0', '2'], idaho: ['ID', '1', '2'], montana: ['MT', '2', '2'], 'north-dakota': ['ND', '3', '2'],
  minnesota: ['MN', '4', '2'], illinois: ['IL', '5', '2'], michigan: ['MI', '6', '2'], 'new-york': ['NY', '8', '2'],
  massachusetts: ['MA', '9', '2'],
  oregon: ['OR', '0', '3'], nevada: ['NV', '1', '3'], wyoming: ['WY', '2', '3'], 'south-dakota': ['SD', '3', '3'],
  iowa: ['IA', '4', '3'], indiana: ['IN', '5', '3'], ohio: ['OH', '6', '3'], pennsylvania: ['PA', '7', '3'],
  'new-jersey': ['NJ', '8', '3'], connecticut: ['CT', '9', '3'], 'rhode-island': ['RI', '10', '3'],
  california: ['CA', '0', '4'], utah: ['UT', '1', '4'], colorado: ['CO', '2', '4'], nebraska: ['NE', '3', '4'],
  missouri: ['MO', '4', '4'], kentucky: ['KY', '5', '4'], 'west-virginia': ['WV', '6', '4'], virginia: ['VA', '7', '4'],
  maryland: ['MD', '8', '4'], delaware: ['DE', '9', '4'],
  arizona: ['AZ', '1', '5'], 'new-mexico': ['NM', '2', '5'], kansas: ['KS', '3', '5'], arkansas: ['AR', '4', '5'],
  tennessee: ['TN', '5', '5'], 'north-carolina': ['NC', '6', '5'], 'south-carolina': ['SC', '7', '5'],
  'district-of-columbia': ['DC', '8', '5'],
  oklahoma: ['OK', '3', '6'], louisiana: ['LA', '4', '6'], mississippi: ['MS', '5', '6'], alabama: ['AL', '6', '6'],
  georgia: ['GA', '7', '6'],
  hawaii: ['HI', '0', '7'], texas: ['TX', '3', '7'], florida: ['FL', '8', '7'],
};
for (const [slug, [abbr, col, row]] of Object.entries(layout)) {
  STATE_TILES[slug] = { abbr, col: Number(col), row: Number(row) };
}
for (const r of usStates()) {
  if (!STATE_TILES[r.region]) throw new Error(`[regions] no map tile for ${r.region}`);
}

/** US states and DC, cheapest electricity first. */
export const statesByRate: Rate[] = [...usStates()].sort((a, b) => a.kwhRate - b.kwhRate);
export const cheapestState = statesByRate[0];
export const dearestState = statesByRate[statesByRate.length - 1];

/** 1 = cheapest electricity in the US. */
export const rateRank = (region: string): number => statesByRate.findIndex((r) => r.region === region) + 1;

/** Colour step 1 to 5, by fixed price bands so the legend can state them. */
export const RATE_BANDS = [0.14, 0.16, 0.2, 0.28];
export const rateStep = (kwhRate: number): number => RATE_BANDS.filter((b) => kwhRate >= b).length + 1;

/** Newest date any rate was checked: drives "last checked" and sitemap dates. */
export const lastChecked: string = rates.map((r) => r.lastUpdated).sort().at(-1)!;
export const lastCheckedYear: string = lastChecked.slice(0, 4);

/** URL of the all-appliances page for one region. */
export const regionPath = (r: Pick<Rate, 'region'>): string =>
  r.region === 'united-states' ? '/electricity-rates/' : `/electricity-rates/${r.region}/`;
