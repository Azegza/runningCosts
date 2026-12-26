/**
 * Standalone data gate for CI (`npm run validate:data`).
 * Imports the loader, which validates every JSON file through Zod and runs the
 * freshness audit. Exits non-zero on any problem so a bad data commit can never
 * merge. Runs fast — no Astro build needed.
 */
import { appliances, rates, products, auditFreshness } from '../src/data/load';

try {
  auditFreshness();
  console.log(
    `[validate:data] OK — ${appliances.length} appliance(s), ${rates.length} rate(s), ${products.length} product set(s).`,
  );
} catch (err) {
  console.error('[validate:data] FAILED:', (err as Error).message);
  process.exit(1);
}
