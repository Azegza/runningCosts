import { describe, it, expect } from 'vitest';
import { appliances, nationalRate, rates } from '../src/data/load';
import { applianceCost, costFaqs, costPageMeta, voltsFor } from '../src/lib/page';
import { formatMoney } from '../src/lib/calc';
import { cheapestState, dearestState, rateRank, rateStep, statesByRate } from '../src/lib/regions';
import { costCsv, rankedCosts } from '../src/lib/dataset';
import { noun, ordinal, placeName, runPhrase, subject, withArticle } from '../src/lib/text';

const get = (slug: string) => appliances.find((a) => a.slug === slug)!;
const us = nationalRate('us')!;

describe('wording', () => {
  it('uses the right article and keeps initialisms', () => {
    expect(runPhrase(get('air-conditioner'))).toBe('run an air conditioner');
    expect(runPhrase(get('hot-tub'))).toBe('run a hot tub');
    expect(runPhrase(get('ev-charging'))).toBe('charge an EV at home');
    expect(withArticle(noun(get('ev-charging')))).toBe('an EV home charger');
    expect(subject(get('electric-fireplace'))).toBe('An electric fireplace');
  });
  it('reads region names mid-sentence', () => {
    expect(placeName(us)).toBe('the US');
    expect(placeName(nationalRate('uk')!)).toBe('the UK');
  });
  it('forms ordinals', () => {
    expect([1, 2, 3, 11, 12, 13, 21, 42].map(ordinal)).toEqual(['1st', '2nd', '3rd', '11th', '12th', '13th', '21st', '42nd']);
  });
});

describe('page metadata', () => {
  const metas = appliances.flatMap((a) => rates.map((r) => ({ a, r, m: costPageMeta(a, r) })));
  it('is unique per page', () => {
    expect(new Set(metas.map((x) => x.m.title)).size).toBe(metas.length);
    expect(new Set(metas.map((x) => x.m.description)).size).toBe(metas.length);
  });
  it('states the same cost the page shows', () => {
    for (const { a, r, m } of metas) {
      expect(m.title).toContain(formatMoney(applianceCost(a, r).costPerMonth, r.currency));
    }
  });
  it('answers with the local figure', () => {
    const tx = rates.find((r) => r.region === 'texas')!;
    const a = get('dehumidifier');
    expect(costFaqs(a, tx, us)[0].a).toContain(formatMoney(applianceCost(a, tx).costPerMonth, 'USD'));
  });
});

describe('cost dataset', () => {
  const lines = costCsv().trimEnd().split('\n');
  it('has one row per appliance and region', () => {
    expect(lines).toHaveLength(1 + appliances.length * rates.length);
  });
  it('matches the figures on the pages', () => {
    const { a, c } = rankedCosts(us)[0];
    const row = lines.find((l) => l.startsWith(`US,${us.regionName},${a.name},`))!;
    expect(row).toContain(`,${c.costPerMonth.toFixed(2)},`);
  });
  it('quotes source names that contain commas', () => {
    const plain = lines.map((l) => l.replace(/"(?:[^"]|"")*"/g, 'x').split(',').length);
    expect(new Set(plain)).toEqual(new Set([12]));
  });
});

describe('regions', () => {
  it('ranks 50 states and DC by price', () => {
    expect(statesByRate).toHaveLength(51);
    expect(rateRank(cheapestState.region)).toBe(1);
    expect(rateRank(dearestState.region)).toBe(51);
  });
  it('maps prices to five colour steps', () => {
    expect([0.1, 0.14, 0.18, 0.2, 0.5].map(rateStep)).toEqual([1, 2, 3, 4, 5]);
  });
  it('uses 240 V for large US appliances', () => {
    expect(voltsFor(get('tumble-dryer'), us)).toBe(240);
    expect(voltsFor(get('refrigerator'), us)).toBe(120);
    expect(voltsFor(get('refrigerator'), nationalRate('uk')!)).toBe(230);
  });
});
