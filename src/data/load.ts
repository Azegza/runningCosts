import {
  appliancesFileSchema,
  ratesFileSchema,
  productsFileSchema,
  type Appliance,
  type Rate,
  type ProductSet,
} from './schema';
import appliancesRaw from './appliances.json';
import ratesRaw from './rates.json';
import productsRaw from './products.json';

/**
 * The build-time data layer (THREAT-MODEL A6).
 * Loads every JSON file THROUGH its Zod schema. A validation failure throws,
 * which fails the Astro build — bad data never ships. This module is the only
 * place data enters the app; pages and getStaticPaths consume from here.
 */

/** Parse-or-die: turns a Zod failure into a readable build error. */
function loadOrThrow<T>(
  label: string,
  schema: { safeParse: (d: unknown) => { success: boolean; data?: T; error?: unknown } },
  raw: unknown,
): T {
  const result = schema.safeParse(raw);
  if (!result.success) {
    throw new Error(
      `[data] ${label} failed validation — build aborted.\n${JSON.stringify(result.error, null, 2)}`,
    );
  }
  return result.data as T;
}

export const appliances: Appliance[] = loadOrThrow('appliances.json', appliancesFileSchema, appliancesRaw);
export const rates: Rate[] = loadOrThrow('rates.json', ratesFileSchema, ratesRaw);
export const products: ProductSet[] = loadOrThrow('products.json', productsFileSchema, productsRaw);

// ---------------------------------------------------------------------------
// Staleness gate (A4): fresh-looking pages must not show stale numbers.
// In production a rate older than the threshold FAILS the build (fail-closed);
// in dev it only warns so local work isn't blocked.
// ---------------------------------------------------------------------------
const STALE_DAYS = 60;
const isProd = process.env.NODE_ENV === 'production' || process.env.CI === 'true';

export function auditFreshness(now: Date = new Date()): string[] {
  const problems: string[] = [];
  for (const r of rates) {
    const ageDays = (now.getTime() - Date.parse(r.lastUpdated)) / 86_400_000;
    if (ageDays > STALE_DAYS) {
      problems.push(`${r.regionName} (${r.region}) rate last updated ${r.lastUpdated} — ${Math.round(ageDays)} days old`);
    }
  }
  if (problems.length) {
    const msg = `[data] STALE RATES (> ${STALE_DAYS} days):\n - ${problems.join('\n - ')}`;
    if (isProd) throw new Error(`${msg}\nRefusing to build stale rates in production. Run rates:refresh.`);
    console.warn(`⚠️  ${msg}\n(dev mode: warning only)`);
  }
  return problems;
}
auditFreshness();

// ---------------------------------------------------------------------------
// Lookups + the join
// ---------------------------------------------------------------------------
const applianceBySlug = new Map(appliances.map((a) => [a.slug, a]));
const productByAppliance = new Map(products.map((p) => [p.appliance, p]));

export const getAppliance = (slug: string): Appliance | undefined => applianceBySlug.get(slug);
export const getProducts = (slug: string): ProductSet | undefined => productByAppliance.get(slug);
export const ratesForCountry = (country: Rate['country']): Rate[] =>
  rates.filter((r) => r.country === country);
export const usStates = (): Rate[] =>
  rates.filter((r) => r.country === 'us' && r.region !== 'united-states');
export const nationalRate = (country: Rate['country']): Rate | undefined =>
  rates.find(
    (r) =>
      (country === 'us' && r.region === 'united-states') ||
      (country === 'uk' && r.region === 'united-kingdom') ||
      (country === 'ca' && r.region === 'canada') ||
      (country === 'au' && r.region === 'australia'),
  );

/** A fully-joined page context — what a template renders from. */
export interface PageData {
  appliance: Appliance;
  rate: Rate;
  products?: ProductSet;
}

/**
 * Expands the appliance × region matrix into validated page contexts (A6).
 * Only emits pairs where BOTH sides validated, so no `/.../undefined/` route
 * can ever be produced.
 */
export function buildPages(filter?: (r: Rate) => boolean): PageData[] {
  const pages: PageData[] = [];
  for (const appliance of appliances) {
    for (const rate of rates) {
      if (filter && !filter(rate)) continue;
      pages.push({ appliance, rate, products: productByAppliance.get(appliance.slug) });
    }
  }
  return pages;
}
