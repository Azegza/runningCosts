import type { DealId } from '../data/schema';

export function longDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export const DEALS: { id: DealId; label: string; /** Start of the home page sentence. */ sentence: string }[] = [
  { id: 'private', label: 'Buying from a private seller', sentence: 'Buying' },
  { id: 'family-sale', label: 'Buying from close family', sentence: 'Buying from family' },
  { id: 'family-gift', label: 'A gift from close family', sentence: 'Being given by family' },
  { id: 'other-gift', label: 'A gift from someone else', sentence: 'Being given by a friend' },
];
/** Example price used wherever a page shows one figure. */
export const EXAMPLE_PRICE = 15_000;
