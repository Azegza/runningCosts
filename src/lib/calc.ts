/**
 * THE calculation engine (THREAT-MODEL A1).
 *
 * This is the SINGLE source of truth for every cost number on the site.
 * Both the static .astro page AND the React calculator island import from
 * here — they can never diverge. Pure functions, no side effects, no I/O.
 */

/**
 * Keep monthly * 12 === yearly exactly, so a page can never contradict
 * itself ("$15/mo" but "$200/yr"). Months use the average month length.
 */
export const DAYS_PER_YEAR = 365;
export const DAYS_PER_MONTH = DAYS_PER_YEAR / 12; // 30.4166...

export interface CostInputs {
  /** Appliance power draw in watts. */
  watts: number;
  /** Hours run per day. */
  hoursPerDay: number;
  /** Price per kWh in the page's currency. */
  kwhRate: number;
}

export interface CostBreakdown {
  kwhPerDay: number;
  kwhPerMonth: number;
  kwhPerYear: number;
  costPerHour: number;
  costPerDay: number;
  costPerMonth: number;
  costPerYear: number;
}

/** Inclusive clamp; coerces NaN/Infinity to the lower bound (B5: never NaN on screen). */
export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

/**
 * Core formula: (watts / 1000) * hours * rate.
 * Inputs are clamped to sane ranges so the engine can never emit
 * NaN/Infinity even if a malformed value reaches it from the client island.
 */
export function computeCost(inputs: CostInputs): CostBreakdown {
  const watts = clamp(inputs.watts, 0, 50_000);
  const hoursPerDay = clamp(inputs.hoursPerDay, 0, 24);
  const kwhRate = clamp(inputs.kwhRate, 0, 5);

  const kwhPerDay = (watts / 1000) * hoursPerDay;
  const costPerDay = kwhPerDay * kwhRate;
  const kwhPerHour = watts / 1000;

  return {
    kwhPerDay,
    kwhPerMonth: kwhPerDay * DAYS_PER_MONTH,
    kwhPerYear: kwhPerDay * DAYS_PER_YEAR,
    costPerHour: kwhPerHour * kwhRate,
    costPerDay,
    costPerMonth: costPerDay * DAYS_PER_MONTH,
    costPerYear: costPerDay * DAYS_PER_YEAR,
  };
}

/**
 * Cost model for CYCLIC/THERMOSTATIC appliances, driven by a known daily kWh
 * (from DOE/ENERGY STAR kWh-per-year) rather than watts × hours. More accurate
 * for fridges, freezers, hot tubs, water heaters and EV charging.
 */
export function costFromDailyKwh(kwhPerDayInput: number, kwhRate: number): CostBreakdown {
  const kwhPerDay = clamp(kwhPerDayInput, 0, 300);
  const rate = clamp(kwhRate, 0, 5);
  const costPerDay = kwhPerDay * rate;
  return {
    kwhPerDay,
    kwhPerMonth: kwhPerDay * DAYS_PER_MONTH,
    kwhPerYear: kwhPerDay * DAYS_PER_YEAR,
    costPerHour: (kwhPerDay / 24) * rate, // average over the day (continuous/cyclic load)
    costPerDay,
    costPerMonth: costPerDay * DAYS_PER_MONTH,
    costPerYear: costPerDay * DAYS_PER_YEAR,
  };
}

/** Amps drawn at a given mains voltage — for power-consumption/amps framing pages. */
export function computeAmps(watts: number, volts: number): number {
  const v = clamp(volts, 1, 1000);
  return clamp(watts, 0, 50_000) / v;
}

const CURRENCY_LOCALE: Record<string, string> = {
  USD: 'en-US',
  GBP: 'en-GB',
  CAD: 'en-CA',
  AUD: 'en-AU',
};

/** Money formatter — single place so every page rounds identically (A2). */
export function formatMoney(amount: number, currency: string): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat(CURRENCY_LOCALE[currency] ?? 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatKwh(kwh: number): string {
  const safe = Number.isFinite(kwh) ? kwh : 0;
  return `${safe.toFixed(2)} kWh`;
}
