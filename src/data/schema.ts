import { z } from 'zod';

/** Every figure on the site comes from states.json and passes through here. */

const item = z
  .object({
    label: z.string().min(3),
    amount: z.number().min(0).max(600).optional(),
    /** Share of the car's value, such as California's 0.65% licence fee. */
    percent: z.number().gt(0).lt(0.02).optional(),
    /** [value below, fee] steps; null means no upper limit. */
    tiers: z.array(z.tuple([z.number().nullable(), z.number().min(0).max(600)])).optional(),
    /** Index into the state's `sources`. */
    source: z.number().int().min(0),
  })
  .refine((i) => [i.amount, i.percent, i.tiers].filter((x) => x !== undefined).length === 1, 'exactly one of amount, percent or tiers');

export const dealIds = ['private', 'family-sale', 'family-gift', 'other-gift'] as const;

const deal = z.object({
  kind: z.enum(['full', 'reduced', 'flat', 'exempt']),
  rate: z.number().gt(0).lt(0.05).optional(),
  amount: z.number().gt(0).max(100).optional(),
  why: z.string().optional(),
  /** True when no official page states the rule; the page says so. */
  unofficial: z.boolean().optional(),
});

export const stateSchema = z
  .object({
    slug: z.string().regex(/^[a-z-]+$/),
    name: z.string(),
    abbr: z.string().length(2),
    lastChecked: z.iso.date(),
    agency: z.string(),
    taxName: z.string(),
    stateRate: z.number().min(0).max(0.09),
    /** What the tax is charged on: the price, the state's own value, or the higher of price and a share of that value. */
    base: z.enum(['price', 'book', 'price-or-book']),
    bookShare: z.number().gt(0).max(1).optional(),
    bookLabel: z.string().optional(),
    bookHint: z.string().optional(),
    bookUrl: z.url().optional(),
    /** The local rate only applies up to this price (Florida). */
    localCap: z.number().positive().optional(),
    localityLabel: z.string().nullable(),
    localities: z.array(z.object({ id: z.string(), name: z.string(), rate: z.number().min(0).max(0.05) })),
    defaultLocality: z.string().optional(),
    localityNote: z.string(),
    deals: z.object({ private: deal, 'family-sale': deal, 'family-gift': deal, 'other-gift': deal }),
    titleFees: z.array(item).min(1),
    registrationLabel: z.string(),
    registration: z.array(z.object({ id: z.string(), label: z.string(), /** How the fee table describes this option. */ when: z.string().optional(), needsValue: z.boolean().optional(), items: z.array(item) })).min(1),
    extras: z.array(
      z.object({
        id: z.string(),
        label: z.string(),
        item,
        notFor: z.array(z.enum(dealIds)).optional(),
        only: z.array(z.string()).optional(),
        /** Extras in the same group exclude each other. */
        group: z.string().optional(),
      }),
    ),
    notIncluded: z.string(),
    deadline: z.object({ days: z.string(), text: z.string() }),
    papers: z.array(z.string()).min(3),
    seller: z.array(z.string()).min(1),
    how: z.array(z.string()).min(1),
    sources: z.array(z.object({ title: z.string(), url: z.url() })).min(1),
  })
  .superRefine((s, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: 'custom', message: `${s.slug}: ${message}` });
    if (s.base !== 'price' && !(s.bookLabel && s.bookHint && s.bookUrl)) fail('a state value needs a label, a hint and a link');
    if (s.base === 'price-or-book' && !s.bookShare) fail('bookShare is missing');
    if (s.localities.length && !s.localities.some((l) => l.id === s.defaultLocality)) fail('defaultLocality is not in the list');
    if (new Set(s.localities.map((l) => l.id)).size !== s.localities.length) fail('duplicate locality');
    for (const [id, d] of Object.entries(s.deals)) {
      if (d.kind === 'reduced' && !d.rate) fail(`${id} needs a rate`);
      if (d.kind === 'flat' && !d.amount) fail(`${id} needs an amount`);
      if (id !== 'private' && !d.why) fail(`${id} needs an explanation`);
    }
    const items = [...s.titleFees, ...s.registration.flatMap((r) => r.items), ...s.extras.map((e) => e.item)];
    if (items.some((i) => i.source >= s.sources.length)) fail('a fee points at a source that does not exist');
  });

export const statesFileSchema = z.array(stateSchema).min(1);
export type CarState = z.infer<typeof stateSchema>;
export type FeeItem = z.infer<typeof item>;
export type DealId = (typeof dealIds)[number];
