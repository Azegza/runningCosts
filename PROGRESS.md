# Used car tax and fees by state

What a buyer owes the state for a used car: tax, title and registration, for private sales, family sales and gifts.
The site was an appliance running-cost calculator until December 2026. That version is in git history before the switch.

## Where things are

| | |
|---|---|
| Rates, fees, papers, sources | `src/data/states.json`, checked by `src/data/schema.ts` |
| The calculation | `src/lib/calc.ts`, used by both the pages and the calculators |
| Site name and address | `src/site.ts` |

## Before launch

1. Choose a name and domain, set them in `src/site.ts`, and set `live: true`. Until then every page is noindex.
2. Check every figure against its source again if more than 90 days have passed. A production build refuses older data.
3. Confirm the Ohio gift rule with a county title office. No official page was found for it.

## Keeping it right

- California: city rates change each quarter, DMV fees each January.
- Florida: county surtax rates change each January (form DR-15DSS).
- Georgia: the electric vehicle fee changes each July.
- Ohio: county rates can change each quarter. The published map is from October 2025; Warren County's October 2026 change is added on top.

## Next

More states, then Canada and Australia.
