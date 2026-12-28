import type { CarState, DealId, FeeItem } from '../data/schema';

/**
 * The only calculation on the site. The static pages and the calculators in the
 * browser both call it, so they cannot disagree.
 */
export interface Inputs {
  deal: DealId;
  /** What was paid. Ignored for gifts. */
  price: number;
  /** The state's value for the car, or what it is worth. Defaults to the price. */
  value?: number;
  locality?: string;
  registration?: string;
  extras?: string[];
}
export interface Line {
  label: string;
  amount: number;
  /** Index into the state's sources, when one page covers the line. */
  source?: number;
}
export interface Result {
  taxable: number;
  tax: Line[];
  title: Line[];
  registration: Line[];
  taxTotal: number;
  feeTotal: number;
  total: number;
}

export const MAX_PRICE = 500_000;
export const clamp = (n: number, min: number, max: number) => (Number.isFinite(n) ? Math.min(Math.max(n, min), max) : min);
const cents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const sum = (lines: Line[]) => cents(lines.reduce((t, l) => t + l.amount, 0));
export const isGift = (deal: DealId) => deal === 'family-gift' || deal === 'other-gift';
export const percent = (rate: number) => `${Number((rate * 100).toFixed(3))}%`;

function feeAmount(i: FeeItem, value: number): number {
  if (i.amount !== undefined) return i.amount;
  if (i.percent !== undefined) return cents(value * i.percent);
  return i.tiers!.find(([below]) => below === null || value < below)![1];
}

/** Whether the result depends on what the car is worth, so the form should ask. */
export function needsValue(s: CarState, deal: DealId, registration?: string): boolean {
  const taxed = s.deals[deal].kind === 'full' || s.deals[deal].kind === 'reduced';
  const reg = s.registration.find((r) => r.id === registration) ?? s.registration[0];
  return (taxed && s.base !== 'price') || (isGift(deal) && Boolean(reg.needsValue));
}

/** What the tax is charged on. */
export function taxableAmount(s: CarState, deal: DealId, price: number, value: number): number {
  if (s.base === 'book') return value;
  if (s.base === 'price-or-book') return Math.max(isGift(deal) ? 0 : price, value * s.bookShare!);
  return isGift(deal) ? value : price;
}

export function extrasFor(s: CarState, deal: DealId, registration: string) {
  return s.extras.filter((e) => !e.notFor?.includes(deal) && (!e.only || e.only.includes(registration)));
}

export function calculate(s: CarState, input: Inputs): Result {
  const price = clamp(input.price, 0, MAX_PRICE);
  const value = clamp(input.value ?? price, 0, MAX_PRICE);
  const reg = s.registration.find((r) => r.id === input.registration) ?? s.registration[0];
  const place = s.localities.find((l) => l.id === (input.locality ?? s.defaultLocality));
  const d = s.deals[input.deal];

  const tax: Line[] = [];
  let taxable = 0;
  if (d.kind === 'exempt') {
    tax.push({ label: s.taxName, amount: 0 });
  } else if (d.kind === 'flat') {
    tax.push({ label: 'Gift tax', amount: d.amount! });
  } else {
    taxable = taxableAmount(s, input.deal, price, value);
    const rate = d.kind === 'reduced' ? d.rate! : s.stateRate;
    tax.push({ label: `${s.taxName}, ${percent(rate)}`, amount: cents(taxable * rate) });
    if (place && place.rate > 0) {
      const base = Math.min(taxable, s.localCap ?? Infinity);
      tax.push({
        label: `Local tax, ${percent(place.rate)}${s.localCap && taxable > s.localCap ? ` of the first ${money(s.localCap)}` : ''}`,
        amount: cents(base * place.rate),
      });
    }
  }

  // Fees based on value use the price of a sale, and the car's worth for a gift.
  const worth = isGift(input.deal) ? value : price;
  const line = (i: FeeItem): Line => ({ label: i.label, amount: feeAmount(i, worth), source: i.source });
  const title = s.titleFees.map(line);
  const registration = [
    ...reg.items.map(line),
    ...extrasFor(s, input.deal, reg.id).filter((e) => input.extras?.includes(e.id)).map((e) => line(e.item)),
  ];
  const taxTotal = sum(tax);
  const feeTotal = sum([...title, ...registration]);
  return { taxable, tax, title, registration, taxTotal, feeTotal, total: cents(taxTotal + feeTotal) };
}

/** "$1,234" for whole dollars, "$1,234.50" otherwise. */
export function money(n: number): string {
  const safe = Number.isFinite(n) ? n : 0;
  const whole = Number.isInteger(safe);
  return safe.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
}
export const dollars = (n: number) => money(Math.round(n));
