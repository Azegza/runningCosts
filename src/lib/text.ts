import type { Appliance, Rate } from '../data/schema';

/** Lower-case a display name without breaking initialisms ("EV home charging"). */
export function lowerName(name: string): string {
  return name
    .split(' ')
    .map((w) => (w.length > 1 && w === w.toUpperCase() ? w : w.toLowerCase()))
    .join(' ');
}

/** "a dehumidifier", "an air conditioner", "an EV home charger". */
export function withArticle(noun: string): string {
  return `${/^([aeiou]|EV\b)/i.test(noun) ? 'an' : 'a'} ${noun}`;
}

const isEv = (a: Pick<Appliance, 'slug'>) => a.slug === 'ev-charging';

/** Singular noun for sentences. */
export function noun(a: Pick<Appliance, 'slug' | 'name'>): string {
  return isEv(a) ? 'EV home charger' : lowerName(a.name);
}

/** The verb phrase after "cost to": "run an air conditioner", "charge an EV at home". */
export function runPhrase(a: Pick<Appliance, 'slug' | 'name'>): string {
  return isEv(a) ? 'charge an EV at home' : `run ${withArticle(noun(a))}`;
}

/** Subject of a cost sentence: "A dehumidifier", "Charging an EV at home". */
export function subject(a: Pick<Appliance, 'slug' | 'name'>): string {
  if (isEv(a)) return 'Charging an EV at home';
  const s = withArticle(noun(a));
  return s[0].toUpperCase() + s.slice(1);
}

/** Region name as it reads mid-sentence: "the US", "the UK", "Texas". */
export function placeName(region: Pick<Rate, 'region' | 'regionName'>): string {
  if (region.region === 'united-states') return 'the US';
  if (region.region === 'united-kingdom') return 'the UK';
  return region.regionName;
}

/** "18.64¢" or "32.69p". */
export function rateText(rate: Pick<Rate, 'kwhRate' | 'currency'>): string {
  return `${(rate.kwhRate * 100).toFixed(2)}${rate.currency === 'GBP' ? 'p' : '¢'}`;
}

export function longDate(iso: string, currency = 'USD'): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(currency === 'USD' ? 'en-US' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function monthYear(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** 1 becomes "1st", 22 becomes "22nd". */
export function ordinal(n: number): string {
  const t = n % 100;
  if (t >= 11 && t <= 13) return `${n}th`;
  return `${n}${['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
}
