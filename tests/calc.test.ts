import { describe, it, expect } from 'vitest';
import {
  computeCost,
  computeAmps,
  clamp,
  formatMoney,
  formatKwh,
  DAYS_PER_MONTH,
  DAYS_PER_YEAR,
} from '../src/lib/calc';

describe('computeCost — core formula (watts/1000 * hours * rate)', () => {
  it('computes the canonical 500W / 10h / $0.1765 case', () => {
    const c = computeCost({ watts: 500, hoursPerDay: 10, kwhRate: 0.1765 });
    expect(c.kwhPerDay).toBeCloseTo(5, 10); // 0.5kW * 10h
    expect(c.costPerDay).toBeCloseTo(0.8825, 10); // 5 * 0.1765
  });

  it('keeps monthly * 12 EXACTLY equal to yearly (no self-contradiction, A1)', () => {
    const c = computeCost({ watts: 700, hoursPerDay: 8, kwhRate: 0.31 });
    expect(c.costPerMonth * 12).toBeCloseTo(c.costPerYear, 9);
    expect(c.kwhPerMonth * 12).toBeCloseTo(c.kwhPerYear, 9);
  });

  it('derives daily/monthly/yearly from the same daily base', () => {
    const c = computeCost({ watts: 1000, hoursPerDay: 24, kwhRate: 0.2 });
    expect(c.costPerDay).toBeCloseTo(4.8, 10); // 24kWh * 0.2
    expect(c.costPerMonth).toBeCloseTo(4.8 * DAYS_PER_MONTH, 9);
    expect(c.costPerYear).toBeCloseTo(4.8 * DAYS_PER_YEAR, 9);
  });

  it('costPerHour ignores hoursPerDay (it is a per-hour rate)', () => {
    const c = computeCost({ watts: 500, hoursPerDay: 3, kwhRate: 0.2 });
    expect(c.costPerHour).toBeCloseTo(0.1, 10); // 0.5kW * 0.2
  });

  it('zero inputs yield zero cost, never NaN', () => {
    const c = computeCost({ watts: 0, hoursPerDay: 0, kwhRate: 0 });
    expect(c.costPerYear).toBe(0);
    expect(Number.isNaN(c.costPerYear)).toBe(false);
  });
});

describe('B5 — engine never emits NaN/Infinity even on hostile input', () => {
  it('coerces NaN inputs to safe bounds', () => {
    const c = computeCost({ watts: NaN, hoursPerDay: NaN, kwhRate: NaN });
    expect(Number.isFinite(c.costPerYear)).toBe(true);
    expect(c.costPerYear).toBe(0);
  });

  it('clamps absurd inputs instead of producing $Infinity', () => {
    const c = computeCost({ watts: 1e12, hoursPerDay: 999, kwhRate: 1e9 });
    expect(Number.isFinite(c.costPerYear)).toBe(true);
  });

  it('clamps negative inputs up to zero', () => {
    const c = computeCost({ watts: -500, hoursPerDay: -5, kwhRate: -1 });
    expect(c.costPerDay).toBe(0);
  });
});

describe('clamp', () => {
  it('bounds within range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(99, 0, 10)).toBe(10);
  });
  it('returns min for non-finite values', () => {
    expect(clamp(NaN, 2, 10)).toBe(2);
    expect(clamp(Infinity, 2, 10)).toBe(2);
  });
});

describe('computeAmps', () => {
  it('500W at 120V ≈ 4.17A', () => {
    expect(computeAmps(500, 120)).toBeCloseTo(4.1667, 3);
  });
  it('500W at 230V ≈ 2.17A', () => {
    expect(computeAmps(500, 230)).toBeCloseTo(2.1739, 3);
  });
});

describe('formatters — single rounding source (A2)', () => {
  it('formats each currency with its symbol', () => {
    expect(formatMoney(12.5, 'USD')).toBe('$12.50');
    expect(formatMoney(12.5, 'GBP')).toBe('£12.50');
  });
  it('never renders NaN as money', () => {
    expect(formatMoney(NaN, 'USD')).toBe('$0.00');
  });
  it('formats kWh', () => {
    expect(formatKwh(5)).toBe('5.00 kWh');
    expect(formatKwh(NaN)).toBe('0.00 kWh');
  });
});
