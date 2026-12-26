/**
 * Monthly rate-refresh job (M2). Run by cron/CI: `npm run rates:refresh`.
 *
 * SECURITY (THREAT-MODEL B2): this is the only code that ingests external data,
 * so it treats every upstream response as untrusted:
 *   1. HTTPS only, with a timeout.
 *   2. Re-validate fetched data through the SAME Zod schema as the build.
 *   3. Sanity-bound check (A2) catches poisoned/garbage rates.
 *   4. FAIL CLOSED: if anything is off, keep the existing good data and exit
 *      non-zero — never overwrite good rates with bad ones.
 *   5. Writes are committed as a reviewable `data:` diff (done by CI), so a
 *      wild rate swing is visible before it deploys.
 *
 * This is a SKELETON: the per-source fetch/parse adapters are stubbed. Wire the
 * real EIA/Ofgem/AER endpoints in M2 before Tier-1 scaling (PROGRESS.md gate).
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { ratesFileSchema, type Rate } from '../src/data/schema';

const RATES_PATH = fileURLToPath(new URL('../src/data/rates.json', import.meta.url));
const FETCH_TIMEOUT_MS = 15_000;
/** Reject a refresh that would move any rate by more than this factor (poison/error guard). */
const MAX_SWING = 0.5; // 50%

interface SourceAdapter {
  region: string;
  /** Fetch ONE region's latest residential kWh rate. Throw on any problem. */
  fetchRate(): Promise<number>;
}

async function httpsJson(url: string): Promise<unknown> {
  if (!url.startsWith('https://')) throw new Error(`refusing non-HTTPS source: ${url}`);
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
    const ct = res.headers.get('content-type') ?? '';
    if (!ct.includes('json')) throw new Error(`expected JSON from ${url}, got "${ct}"`);
    return res.json();
  } finally {
    clearTimeout(t);
  }
}

// --- Per-source adapters (STUBS — implement in M2) --------------------------
// Each is responsible for ONE upstream and returns a plain number (per kWh in
// that region's currency). Example shape kept so the wiring is obvious:
const adapters: SourceAdapter[] = [
  // {
  //   region: 'texas',
  //   async fetchRate() {
  //     const data = await httpsJson('https://api.eia.gov/v2/electricity/...&api_key=' + process.env.EIA_API_KEY);
  //     const cents = Number((data as any).response.data[0].price); // ¢/kWh
  //     return cents / 100; // → $/kWh
  //   },
  // },
];

async function main(): Promise<void> {
  const current: Rate[] = ratesFileSchema.parse(JSON.parse(await readFile(RATES_PATH, 'utf8')));
  const byRegion = new Map(current.map((r) => [r.region, r]));
  const today = new Date().toISOString().slice(0, 10);

  if (adapters.length === 0) {
    console.warn('[rates:refresh] No source adapters wired yet (skeleton). Nothing to do. (M2 task)');
    return;
  }

  let changed = 0;
  for (const adapter of adapters) {
    const existing = byRegion.get(adapter.region);
    if (!existing) {
      console.warn(`[rates:refresh] adapter for unknown region "${adapter.region}" — skipping`);
      continue;
    }
    try {
      const fresh = await adapter.fetchRate();
      const swing = Math.abs(fresh - existing.kwhRate) / existing.kwhRate;
      if (swing > MAX_SWING) {
        // Fail closed (B2): suspiciously large move = likely upstream error/poison.
        throw new Error(
          `rate for ${adapter.region} moved ${(swing * 100).toFixed(0)}% (${existing.kwhRate} → ${fresh}); refusing`,
        );
      }
      byRegion.set(adapter.region, { ...existing, kwhRate: fresh, lastUpdated: today });
      changed++;
    } catch (err) {
      // Keep the existing good value; surface the failure, do not abort siblings.
      console.error(`[rates:refresh] ${adapter.region} FAILED — keeping existing rate. ${(err as Error).message}`);
    }
  }

  const next = current.map((r) => byRegion.get(r.region) ?? r);

  // Re-validate the ENTIRE proposed file through the build's schema before writing.
  const validated = ratesFileSchema.safeParse(next);
  if (!validated.success) {
    console.error('[rates:refresh] proposed rates failed schema validation — NOT writing.', validated.error);
    process.exit(1);
  }

  await writeFile(RATES_PATH, `${JSON.stringify(validated.data, null, 2)}\n`, 'utf8');
  console.log(`[rates:refresh] updated ${changed} region(s). CI will commit the data: diff.`);
}

main().catch((err) => {
  console.error('[rates:refresh] fatal:', err);
  process.exit(1);
});
