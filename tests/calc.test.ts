import { describe, expect, it } from 'vitest';
import { getState, states, staleStates } from '../src/data/load';
import { statesFileSchema } from '../src/data/schema';
import { calculate, extrasFor, needsValue } from '../src/lib/calc';
import raw from '../src/data/states.json';

const run = (slug: string, i: Parameters<typeof calculate>[1]) => calculate(getState(slug), i);

// Expected totals below are worked out by hand from the published rates.
describe('Texas', () => {
  it('charges 6.25% of the price, plus title and a new registration', () => {
    const r = run('texas', { deal: 'private', price: 15000 });
    expect(r.taxTotal).toBe(937.5);
    expect(r.feeTotal).toBe(97); // 33 + 50.75 + 13.25
    expect(r.total).toBe(1034.5);
  });
  it('taxes 80% of the state value when the price is lower', () => {
    expect(run('texas', { deal: 'private', price: 5000, value: 10000 }).taxTotal).toBe(500); // 8,000 x 6.25%
    expect(run('texas', { deal: 'private', price: 9000, value: 10000 }).taxTotal).toBe(562.5); // the price is higher
  });
  it('charges close family $10 for a gift, and others 80% of value', () => {
    expect(run('texas', { deal: 'family-gift', price: 0, value: 10000, registration: 'current' }).total).toBe(45.5);
    expect(run('texas', { deal: 'other-gift', price: 0, value: 10000 }).taxTotal).toBe(500);
  });
});

describe('Florida', () => {
  it('applies the county surtax to the first $5,000 only', () => {
    const r = run('florida', { deal: 'private', price: 15000, locality: 'miami-dade' });
    expect(r.tax.map((l) => l.amount)).toEqual([900, 50]);
    expect(r.total).toBe(1314.35); // 950 + 75.25 + 225 + 28 + 36.10
  });
  it('applies it to the whole price below $5,000', () => {
    expect(run('florida', { deal: 'private', price: 4000, locality: 'gadsden' }).taxTotal).toBe(320);
  });
  it('has no local line where there is no surtax, and no tax on a gift', () => {
    expect(run('florida', { deal: 'private', price: 10000, locality: 'collier' }).tax).toHaveLength(1);
    expect(run('florida', { deal: 'other-gift', price: 0, value: 20000 }).taxTotal).toBe(0);
  });
});

describe('Georgia', () => {
  it('taxes the state value, not the price', () => {
    expect(run('georgia', { deal: 'private', price: 8000, value: 12000 }).total).toBe(878); // 840 + 18 + 20
  });
  it('charges immediate family 0.5%', () => {
    expect(run('georgia', { deal: 'family-gift', price: 0, value: 12000 }).taxTotal).toBe(60);
    expect(run('georgia', { deal: 'other-gift', price: 0, value: 12000 }).taxTotal).toBe(840);
  });
  it('adds the electric fee', () => {
    expect(run('georgia', { deal: 'private', price: 10000, extras: ['ev'] }).feeTotal).toBe(276.59);
  });
});

describe('California', () => {
  it('charges the rate where the buyer lives', () => {
    expect(run('california', { deal: 'private', price: 15000, locality: 'los-angeles', registration: 'current' }).total).toBe(1552.5); // 10.25% + 15
    expect(run('california', { deal: 'private', price: 15000, locality: 'other' }).taxTotal).toBe(1087.5);
  });
  it('adds registration fees by value when they are due', () => {
    const r = run('california', { deal: 'private', price: 25000, locality: 'other', registration: 'due' });
    expect(r.feeTotal).toBe(426.5); // 15 + 76 + 35 + 138 + 162.50
  });
  it('leaves family sales untaxed and free of the smog fee', () => {
    const r = run('california', { deal: 'family-sale', price: 15000, registration: 'current', extras: ['smog'] });
    expect(r.total).toBe(15);
    expect(run('california', { deal: 'private', price: 0, registration: 'current', extras: ['smog'] }).feeTotal).toBe(23);
  });
});

describe('Ohio', () => {
  it('adds the county rate', () => {
    expect(run('ohio', { deal: 'private', price: 15000, locality: 'franklin' }).total).toBe(1262); // 8% + 18 + 44
    expect(run('ohio', { deal: 'private', price: 10000, locality: 'warren' }).taxTotal).toBe(725);
  });
  it('only adds the hybrid fee with a new registration', () => {
    expect(run('ohio', { deal: 'private', price: 0, registration: 'move', extras: ['ev'] }).feeTotal).toBe(27);
    expect(run('ohio', { deal: 'private', price: 0, registration: 'new', extras: ['ev'] }).feeTotal).toBe(262);
  });
});

describe('every state', () => {
  it('has all its counties', () => {
    expect(getState('florida').localities).toHaveLength(67);
    expect(getState('ohio').localities).toHaveLength(88);
  });
  it('adds up, for every kind of deal and option', () => {
    for (const s of states)
      for (const deal of ['private', 'family-sale', 'family-gift', 'other-gift'] as const)
        for (const reg of s.registration) {
          const r = calculate(s, { deal, price: 12345, value: 13000, registration: reg.id, extras: extrasFor(s, deal, reg.id).map((e) => e.id) });
          const lines = [...r.tax, ...r.title, ...r.registration];
          expect(lines.reduce((t, l) => t + l.amount, 0)).toBeCloseTo(r.total, 6);
        }
  });
  it('never shows NaN or Infinity', () => {
    for (const s of states)
      for (const price of [NaN, Infinity, -5, 1e12]) expect(Number.isFinite(calculate(s, { deal: 'private', price }).total)).toBe(true);
  });
  it('asks for a value only when it matters', () => {
    expect(needsValue(getState('texas'), 'private')).toBe(true);
    expect(needsValue(getState('texas'), 'family-gift')).toBe(false);
    expect(needsValue(getState('ohio'), 'private')).toBe(false);
    expect(needsValue(getState('california'), 'family-gift', 'current')).toBe(false);
    expect(needsValue(getState('california'), 'family-gift', 'due')).toBe(true);
  });
});

describe('data checks', () => {
  it('rejects a fee that points at a missing source', () => {
    const bad = structuredClone(raw) as any[];
    bad[0].titleFees[0].source = 99;
    expect(statesFileSchema.safeParse(bad).success).toBe(false);
  });
  it('rejects a rate typed as a percentage', () => {
    const bad = structuredClone(raw) as any[];
    bad[0].stateRate = 7.25;
    expect(statesFileSchema.safeParse(bad).success).toBe(false);
  });
  it('flags data older than 90 days', () => {
    expect(staleStates(new Date('2027-01-15'))).toHaveLength(0);
    expect(staleStates(new Date('2027-06-01'))).toHaveLength(states.length);
  });
});
