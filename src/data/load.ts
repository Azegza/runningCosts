import { statesFileSchema, type CarState } from './schema';
import raw from './states.json';

/** Bad data throws here, which fails the build, so it never ships. */
const parsed = statesFileSchema.safeParse(raw);
if (!parsed.success) {
  throw new Error(`[data] states.json is not valid, build stopped.\n${JSON.stringify(parsed.error.issues, null, 2)}`);
}
export const states: CarState[] = [...parsed.data].sort((a, b) => a.name.localeCompare(b.name));
export const getState = (slug: string): CarState => {
  const s = states.find((x) => x.slug === slug);
  if (!s) throw new Error(`[data] unknown state ${slug}`);
  return s;
};

/** Oldest check date on the site, so a page never claims to be fresher than its data. */
export const lastChecked = states.map((s) => s.lastChecked).sort()[0];

// Rates change every quarter. A production build refuses data older than this.
export const STALE_DAYS = 90;
export function staleStates(now: Date = new Date()): string[] {
  return states
    .filter((s) => (now.getTime() - Date.parse(s.lastChecked)) / 86_400_000 > STALE_DAYS)
    .map((s) => `${s.name}, last checked ${s.lastChecked}`);
}
const stale = staleStates();
if (stale.length) {
  const msg = `[data] Check these against their official sources again (older than ${STALE_DAYS} days):\n - ${stale.join('\n - ')}`;
  if (process.env.NODE_ENV === 'production' || process.env.CI === 'true') throw new Error(msg);
  console.warn(msg);
}
