import { z } from 'zod';

/**
 * Zod schemas = the build-time data gate (THREAT-MODEL A2/A6/B2).
 * Every JSON file loads THROUGH these. Malformed or out-of-band data fails
 * the build and is never shipped. The cron (B2) re-validates fetched data
 * through the SAME schemas before committing — never trust upstream.
 */

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'must be kebab-case')
  .min(2)
  .max(60);

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'must be YYYY-MM-DD')
  .refine((d) => !Number.isNaN(Date.parse(d)), 'must be a real date');

const httpsUrl = z.string().url().startsWith('https://', 'sources must be HTTPS');

/** Wattage stored as a defensible range, not a fabricated single value. */
export const wattageRangeSchema = z
  .object({
    // Sanity bounds (A2): catches a missing decimal / unit slip at build time.
    min: z.number().int().min(1).max(25_000),
    typical: z.number().int().min(1).max(25_000),
    max: z.number().int().min(1).max(25_000),
  })
  .refine((w) => w.min <= w.typical && w.typical <= w.max, {
    message: 'wattage must satisfy min <= typical <= max',
  });

const climateTag = z.enum(['humid', 'dry', 'hot', 'cold', 'temperate', 'all']);

/** Credit for the photo at src/assets/appliances/<slug>.jpg. */
const imageSchema = z.object({
  alt: z.string().min(2).max(160),
  credit: z.string().min(1).max(120),
  license: z.string().min(2).max(60),
  sourcePage: httpsUrl,
});

export const applianceSchema = z
  .object({
    slug,
    name: z.string().min(2).max(80),
    /** Plural display name, e.g. "dehumidifiers" for comparison/aggregate copy. */
    namePlural: z.string().min(2).max(80),
    category: z.enum([
      'climate',
      'kitchen',
      'laundry',
      'entertainment',
      'water',
      'outdoor',
      'ev',
      'misc',
    ]),
    watts: wattageRangeSchema,
    /** Default daily runtime used for the resistive (on/off) cost model. */
    hoursPerDayDefault: z.number().min(0.1).max(24),
    /**
     * For CYCLIC/THERMOSTATIC appliances (fridge, freezer, hot tub, water
     * heater, EV charging) energy is best expressed as kWh/day, sourced from
     * DOE/ENERGY STAR kWh-per-year. When present, the cost model uses THIS
     * (kwhPerDay × rate) instead of watts × hours, which is far more accurate.
     * Resistive on/off appliances (heaters, kettle, dryer) leave it undefined.
     */
    kwhPerDayTypical: z.number().min(0.02).max(200).optional(),
    /** Internal targeting only (never shown to users) — gates region coverage. */
    climateRelevance: z.array(climateTag).min(1).default(['all']),
    /** Slugs of related appliances for internal-link loop (>=2 recommended). */
    related: z.array(slug).max(8).default([]),
    /** Key into products.json; optional — affiliate is additive (B3 graceful). */
    productKey: slug.optional(),
    /** Credit and description of the photo; the file is matched by slug. */
    image: imageSchema.nullable().optional(),
  })
  // kWh-sanity gate (A2): the implied daily energy must be physically plausible,
  // so a peak-watts-as-continuous mistake (fridge at 500 W × 24 h) is rejected.
  .refine(
    (a) => {
      const impliedKwh = a.kwhPerDayTypical ?? (a.watts.typical / 1000) * a.hoursPerDayDefault;
      return impliedKwh >= 0.005 && impliedKwh <= 300;
    },
    { message: 'implied kWh/day is implausible — check watts/hours or kwhPerDayTypical' },
  );

export const rateSchema = z.object({
  region: slug,
  regionName: z.string().min(2).max(60),
  country: z.enum(['us', 'uk', 'ca', 'au']),
  /**
   * Residential price PER kWh in `currency`. Sanity bounds (A2): a real
   * residential rate sits well inside this window in any of our 4 markets.
   * 0.142 stored as 14.2 (units bug) trips this and fails the build.
   */
  kwhRate: z.number().min(0.03).max(1.0),
  currency: z.enum(['USD', 'GBP', 'CAD', 'AUD']),
  /** Mains voltage — used for the amps figure on power-consumption pages. */
  volts: z.union([z.literal(120), z.literal(230), z.literal(240)]),
  /** Dominant climate of the region — internal coverage-gating only (Phase plan). */
  climate: z
    .enum([
      'humid-subtropical',
      'hot-arid',
      'continental-cold',
      'temperate',
      'tropical',
      'mediterranean',
      'oceanic',
    ])
    .optional(),
  /** Provenance is mandatory — a page cannot render a number it can't attribute. */
  source: z.string().min(2).max(80),
  sourceUrl: httpsUrl,
  /** Vintage of the upstream figure (e.g. EIA "Feb 2026" → 2026-02-01). */
  sourceAsOf: isoDate,
  /** When WE last refreshed/verified this record. Drives the staleness gate (A4). */
  lastUpdated: isoDate,
});

const productLinkSchema = z.object({
  name: z.string().min(2).max(120),
  asin: z.string().regex(/^[A-Z0-9]{10}$/, 'ASIN must be 10 chars').optional(),
  /** Non-Amazon programs: a full HTTPS destination instead of an ASIN. */
  url: httpsUrl.optional(),
  why: z.string().min(4).max(240),
});

export const productSetSchema = z.object({
  appliance: slug,
  efficientPick: productLinkSchema.optional(),
  smartPlug: productLinkSchema.optional(),
  energyMonitor: productLinkSchema.optional(),
});

export const appliancesFileSchema = z.array(applianceSchema).min(1);
export const ratesFileSchema = z.array(rateSchema).min(1);
export const productsFileSchema = z.array(productSetSchema);

export type Appliance = z.infer<typeof applianceSchema>;
export type Rate = z.infer<typeof rateSchema>;
export type ProductSet = z.infer<typeof productSetSchema>;
export type ProductLink = z.infer<typeof productLinkSchema>;
