import type { Appliance, Rate } from '../data/schema';
import type { QA } from './seo';
import { computeAmps, computeCost, costFromDailyKwh, formatMoney, type CostBreakdown } from './calc';
import { cheapestState, dearestState, lastCheckedYear, rateRank, statesByRate } from './regions';
import { canonicalPath } from './urls';
import { noun, placeName, rateText, runPhrase, subject, withArticle } from './text';

/** True when this appliance uses the kWh/day cost model (cyclic/thermostatic). */
export function isKwhBased(appliance: Appliance): boolean {
  return typeof appliance.kwhPerDayTypical === 'number';
}

/** Unified cost: kWh/day model when available, else watts × hours. */
export function applianceCost(appliance: Appliance, rate: Pick<Rate, 'kwhRate'>): CostBreakdown {
  return isKwhBased(appliance)
    ? costFromDailyKwh(appliance.kwhPerDayTypical as number, rate.kwhRate)
    : computeCost({
        watts: appliance.watts.typical,
        hoursPerDay: appliance.hoursPerDayDefault,
        kwhRate: rate.kwhRate,
      });
}

/** Rate-unit symbol per currency for slider/readout copy. */
export function rateUnit(currency: string): string {
  return currency === 'GBP' ? 'p' : '¢';
}

/** Large US appliances run on 240 V circuits, so amps must not assume 120 V. */
const US_240V = new Set(['tumble-dryer', 'hot-tub', 'ev-charging']);
export const usVolts = (appliance: Appliance): number => (US_240V.has(appliance.slug) ? 240 : 120);
export const voltsFor = (appliance: Appliance, rate: Rate): number =>
  rate.country === 'us' || rate.country === 'ca' ? usVolts(appliance) : 230;

/** "a typical 1,100 W unit used 8 hours a day" / "about 1.3 kWh a day". */
export function usageText(appliance: Appliance): string {
  return isKwhBased(appliance)
    ? `about ${appliance.kwhPerDayTypical} kWh a day`
    : `a typical ${appliance.watts.typical.toLocaleString('en-US')} W unit used ${appliance.hoursPerDayDefault} hours a day`;
}

/** How this state's price compares with the US average, e.g. "13% below". */
export function versusUs(rate: Rate, us: Rate): string {
  const pct = Math.round((rate.kwhRate / us.kwhRate - 1) * 100);
  if (pct === 0) return 'about the same as';
  return `${Math.abs(pct)}% ${pct > 0 ? 'above' : 'below'}`;
}

export interface CostPageMeta {
  h1: string;
  title: string;
  description: string;
  canonical: string;
}

export function costPageMeta(appliance: Appliance, rate: Rate): CostPageMeta {
  const c = applianceCost(appliance, rate);
  const month = formatMoney(c.costPerMonth, rate.currency);
  const place = placeName(rate);
  const h1 = `Cost to ${runPhrase(appliance)} in ${place}`;
  const base = `${h1}: ${month} a month`;
  const dated = `${base} (${lastCheckedYear})`;
  return {
    h1,
    title: dated.length <= 65 ? dated : base,
    description: `${subject(appliance)} in ${place} costs about ${month} a month, or ${formatMoney(c.costPerYear, rate.currency)} a year, at ${rateText(rate)} per kWh. Work out your own cost by hours and wattage.`,
    canonical: canonicalPath(appliance.slug, rate),
  };
}

/** Questions every cost page answers, with this page's own numbers in the answers. */
export function costFaqs(appliance: Appliance, rate: Rate, us: Rate): QA[] {
  const place = placeName(rate);
  const c = applianceCost(appliance, rate);
  const money = (n: number) => formatMoney(n, rate.currency);
  const volts = voltsFor(appliance, rate);
  const watts = appliance.watts;
  const w = (n: number) => n.toLocaleString('en-US');

  const qas: QA[] = [
    {
      q: `How much does it cost to ${runPhrase(appliance)} in ${place}?`,
      a: `About ${money(c.costPerDay)} a day, ${money(c.costPerMonth)} a month or ${money(c.costPerYear)} a year. That assumes ${usageText(appliance)} and a price of ${rateText(rate)} per kWh.`,
    },
  ];

  if (rate.country === 'us' && rate.region !== 'united-states') {
    const usCost = applianceCost(appliance, us);
    const rank = rateRank(rate.region);
    qas.push({
      q: `Is ${place} an expensive place to ${runPhrase(appliance)}?`,
      a: `Electricity in ${place} is ${versusUs(rate, us)} the US average, and ${rank === 1 ? 'the cheapest' : rank === statesByRate.length ? 'the most expensive' : `number ${rank} of ${statesByRate.length}`} when states and DC are ranked from cheapest to most expensive. The same use costs ${formatMoney(usCost.costPerMonth, 'USD')} a month at the average US price.`,
    });
  } else if (rate.region === 'united-states') {
    qas.push({
      q: `Which state is cheapest to ${runPhrase(appliance)} in?`,
      a: `${cheapestState.regionName}, at about ${money(applianceCost(appliance, cheapestState).costPerMonth)} a month. ${dearestState.regionName} is the most expensive, at about ${money(applianceCost(appliance, dearestState).costPerMonth)} for the same use.`,
    });
  }

  qas.push(
    {
      q: `How many watts does ${withArticle(noun(appliance))} use?`,
      a: `Most draw between ${w(watts.min)} and ${w(watts.max)} watts while running, and ${w(watts.typical)} watts is typical. Check the rating label on yours for the exact figure.`,
    },
    {
      q: `How many amps does ${withArticle(noun(appliance))} draw?`,
      a: `At ${w(watts.typical)} watts on a ${volts}-volt supply, about ${computeAmps(watts.typical, volts).toFixed(1)} amps.`,
    },
  );
  return qas;
}

