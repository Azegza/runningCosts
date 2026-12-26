# RunningCost — Phase 2: Market Validation Findings

> Grounding document for all downstream phases. Date: 2026-06-17.
> Verdict: **GO (conditional)** — recalibrated traffic model.

---

## 1. Project framing (carried from Phase 1)

- **What it is:** programmatic SEO content site, monetized by **AdSense + affiliate** — *not* a traditional SaaS (no auth, no subscriptions, no dashboards).
- **Core engine:** `(wattage ÷ 1000) × hours × kWh rate`, rendered across an **appliance × framing × region** matrix.
- **Value prop:** *"The instant, region-accurate answer to what any appliance costs to run — pre-calculated for your state, adjustable in one slider."*
- **ICP:** search-arriving US/UK/CA/AU homeowner/renter at a moment of cost concern about a specific appliance — **transactional, non-returning, mobile-heavy.** The "user" is effectively a search query, not a person.
- **Pilot appliance:** dehumidifier.

---

## 2. Competitive landscape (live SERP, pilot query)

Page-one incumbents for *"how much does it cost to run a dehumidifier"*:

| Type | Examples |
|---|---|
| Niche pSEO/content sites (same model) | learnmetrics.com, ecocostsavings.com, airconditionerlab.com, ohsospotless.com |
| Direct calculator competitor | slashplan.com (dehumidifier energy calculator) |
| Brand/manufacturer content | Jackery, AlorAir, Abestorm |
| Major publishers | Homes & Gardens (UK-strong) |

**Two findings:**
1. **Niche is proven AND occupied** — sites running this exact playbook already rank. Demand validated; "untapped" narrative is dead. Contested SERP.
2. **The gap is real and matches the wedge:** *none of the incumbents are region-pinned.* All give national-average ranges ($0.83–$3.54/day). **Nobody serves "cost to run a dehumidifier in Texas" with a real Texas rate.** The entity × region long-tail is open.

---

## 3. Riskiest assumption — AI Overviews (verified, serious)

Grounded data:
- **Zero-click searches = 68% of US Google searches (Jan–Apr 2026).**
- AIO drives **CTR drops ~47% desktop / ~38% mobile**, and **~79% for the #1 organic result** on AIO queries.
- Global publisher Google referrals **fell ~33% in 2025.**

**Implication for RunningCost:**
- **National-default head pages will be zero-clicked hard** — short factual queries are exactly what AIO answers inline.
- **AIO is weak on:** (a) region-specific long-tail ("...in Texas"), (b) interactive intent (can't drag a slider), (c) commercial "how to reduce / best efficient model" (affiliate-bearing).
- **Net:** AIO doesn't kill the project; it **kills the head terms and reweights all value onto the long-tail + interactive + commercial layers** — exactly where the winnable surface and CPCs already are. Threat and strategy point the same way.

---

## 4. Data pipeline — validated buildable

- **EIA US state rates:** avg **17.65¢/kWh**, range **11.64¢ (North Dakota) → 43.00¢ (Hawaii)** as of Feb 2026; downloadable EIA tables (table_5a.pdf).
- **The ~3.7× inter-state spread is the entire justification for region pages** — the answer genuinely differs by region.
- Pipeline is **public, authoritative, refreshable** (legal + maintainable). UK Ofgem / CA provincial / AU AER to be wired similarly.

---

## 5. Reachability / monetization / cost-to-serve

- **Primary channel:** organic search only (no social sharing of a running-cost page). pSEO by design. Realistic top-of-funnel = **breadth × low per-page traffic**, NOT the 419K headline.
- **"Payment" = ad RPM + affiliate.** Validated by the contested SERP (incumbents monetize identically) and real $12–40 CPCs on hot tub / dehumidifier / EV commercial intent.
- **Cost-to-serve:** static pages on a CDN ≈ near-zero. SaaS free-tier economics don't apply.

---

## 6. Recommendation: GO (conditional) — with binding conditions

1. **Do not model on head terms.** National/head pages = link-equity hubs + AIO-citation bait, not traffic earners. **Model revenue on region long-tail + commercial pages only. Halve any naive volume estimate** for AIO/zero-click.
2. **Lean into what AIO can't eat:** the calculator must be genuinely useful (zero-click moat); the "reduce this cost" affiliate sections must be real content, not stubs.
3. **GEO/AEO from day one** (Phase 15): structure pages to *be cited by* AI Overviews — that's the new "ranking" for factual queries. Schema, sourced numbers, "last updated."

- **Primary growth channel:** organic search, region-long-tail-first.
- **Cheapest validation experiment:** build the ~30-page dehumidifier pilot (5 US states + UK/CA/AU + framings), submit to GSC, watch 2–3 weeks for: (a) indexation, (b) impressions on `[appliance] + [state]` queries, (c) appearance as an AIO citation. Scale if region pages get impressions; pivot harder into calculator/commercial if only the zero-clicked national page does.

**Confidence: high on GO.** Live data strengthened the case but **lowered the traffic ceiling** vs. the headline.

---

## Sources

- https://searchengineland.com/google-zero-click-searches-2026-study-479717
- https://www.searchenginejournal.com/impact-of-ai-overviews-how-publishers-need-to-adapt/556843/
- https://pressgazette.co.uk/media-audience-and-business-data/google-traffic-down-2025-trends-report-2026/
- https://www.eia.gov/electricity/sales_revenue_price/pdf/table_5a.pdf
- https://learnmetrics.com/cost-of-running-a-dehumidifier/
- https://ecocostsavings.com/cost-to-run-dehumidifier/
- https://www.slashplan.com/dehumidifier-energy-calculator-cost-and-kwh-usage/
- https://www.homesandgardens.com/life-design/how-much-does-it-cost-to-run-a-dehumidifier
