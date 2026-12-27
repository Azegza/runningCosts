# RunningCost — Build Progress

> Living tracker. Updated at each phase gate. This file is the source of truth for where the build stands — resume from here, don't re-derive from memory.

_Last updated: 2026-12-26_  ·  _Current phase: 8 Security audit (next) — pilot pages build & render_  ·  _Progress: 7/19 phases_

## Project State
- **Idea:** Programmatic SEO content site answering "what does it cost to run [appliance]?" with region-accurate, pre-calculated numbers + an interactive slider. Monetized by AdSense + affiliate (NOT a SaaS — no auth/subscriptions/dashboards).
- **Target user (ICP):** Search-arriving US/UK/CA/AU homeowner/renter at a moment of cost concern about a specific appliance — transactional, non-returning, mobile-heavy. The "user" is effectively a search query.
- **Value proposition:** "The instant, region-accurate answer to what any appliance costs to run — pre-calculated for your state, adjustable in one slider."
- **Stack:** Leaning **Astro** (zero-JS static pages + one calculator island = best CWV/SEO + easy data-driven maintenance). **Formal lock in Phase 5.**
- **Hosting:** TBD (Phase 11 — likely Vercel/Cloudflare Pages, static CDN).
- **Core engine:** `(wattage ÷ 1000) × hours × kWh rate`, rendered across appliance × framing × region matrix from `appliances.json × rates.json`.
- **Key decisions:** see Decision log.
- **Open risks:** (1) AI Overviews zero-clicking head terms (68% zero-click in 2026) — mitigated by long-tail + interactive + commercial focus; (2) helpful-content filter — mitigated by staged batched rollout + genuine per-appliance writing + pruning; (3) region pages may not rank/index — M1 pilot gate tests this cheaply; (4) realistic earnings may be ~$0 (pSEO base rate).

## Phase status

| # | Phase | Status | Date | Key decision / exit deliverable |
|---|-------|--------|------|---------------------------------|
| 1 | Ideation | ✅ | 2026-06-17 | Sharpened: content site not SaaS; ICP = non-returning search visitor; biggest risk = AIO zero-click |
| 2 | Market validation | ✅ | 2026-06-17 | go/pivot/kill: **GO (conditional)**. Niche proven+occupied but region-pinning gap is open. AIO verified serious → reweight value to long-tail/interactive/commercial. See PHASE-2-MARKET-VALIDATION.md |
| 3 | Planning & roadmap | ✅ | 2026-06-17 | MVP = ~11-page dehumidifier pilot (cut from 30). Activation = region answer above fold <1s + 1 slider drag. Growth = funnel + internal-link/session-depth compounding loop (honest: no viral loop). Roadmap M0–M6 |
| 4 | Engineering principles | ✅ | 2026-06-17 | Node22/TS-strict/Astro6 static + React19 island (calculator only). Zod-validated JSON data backbone w/ provenance. Build-fails on missing displayed-cost data; graceful degrade for affiliate. Vitest on calc engine. Trunk-based + Conventional Commits (`data:`). Build from scratch, cherry-picked lean deps |
| 5 | Architecture & system design | ✅ | 2026-06-17 | Astro 6 static + React island + nanostores + Zod + Tailwind + MDX; build-time data-join → getStaticPaths matrix; decoupled client calc + monthly rate-refresh-via-commit; Cloudflare Pages; unit econ ~$0/user, ~$0/mo hosting. Red-teamed → THREAT-MODEL.md |
| 6 | Backend & logic | ✅ | 2026-06-18 | Scaffolded lean Astro project. Zod schemas w/ sanity bounds (A2), data layer (load.ts validate+join+freshness gate A4/A6), single calc engine (calc.ts, A1) shared static+island, 15 Vitest tests pass, rate-refresh.ts skeleton (B2 fail-closed). A2 units-bug rejection proven. |
| 7 | Frontend & UI/UX | ✅ | 2026-06-18 | "Gentle claymorphism" design system (warm paper/ink, emerald accent, Inter, tabular nums). Master CostPage template + Calculator island (shares calc.ts, A1) + CostTable/FAQ/Sources/Affiliate/RegionSwitcher. 14 pages build clean from data matrix. FAQPage+Breadcrumb JSON-LD. Region variation verified (TX $22.75 vs HI $65.40 vs UK £37.56). Dropped Tailwind (unused) → lean plain CSS. Portable Node 22 in .tools/ (system Node was 20). |
| 8 | Security audit | ⬜ | | (light — static site) |
| 9 | Rate limiting & performance | ⬜ | | CWV pass (critical for SEO) |
| 10 | Testing & scalability | ⬜ | | calc-engine unit tests, build-scale check |
| 11 | Deployment & hosting | ⬜ | | host + launch cost: |
| 12 | CI/CD & environments | ⬜ | | |
| 13 | Observability & ops | ⬜ | | rate-refresh cron monitoring |
| 14 | Legal & compliance | ⬜ | | privacy, affiliate disclosure, cookie/consent |
| 15 | SEO / AEO / GEO | ⬜ | | **core phase** — GEO/AEO for AIO citation |
| 16 | Distribution | ⬜ | | launch date: |
| 17 | Marketing & writing | ⬜ | | |
| 18 | Support & lifecycle | ⏭ | | No accounts/support surface for a content site |
| 19 | Analytics & experimentation | ⬜ | | GSC + GA4; track slider-interaction rate |

Legend: ⬜ Not started · ▶ In progress · ✅ Done · ⏭ Skipped (reason) · 🚧 Blocked (reason)

## Roadmap (build milestones) & page counts

| Milestone | Scope | Pages (cumulative) | Gate to advance |
|---|---|---|---|
| **M0** Engine + pilot | Data layer, calc engine, 1 template, dehumidifier (US national + CA/TX/NY/FL/HI states + UK/CA/AU + 2 framing), calculator, schema, GSC | **~11** | Deploys, passes CWV, indexes |
| **M1** Validate | Submit to GSC, 2–3 wk watch | ~11 | Region pages get impressions on `[appliance]+[state]`; check AIO citation |
| **M2** Rate-refresh cron | Monthly EIA/Ofgem/AER job + "last updated" | ~11 | Runs green before scaling |
| **M3** Tier 1 scale | 11 appliances × 50 US states + UK/CA/AU + framings, **batches ≤150** | **~680** | Each batch indexes before next |
| **M4** Monitor + prune | 4–6 wk, cut non-indexing/zero-impression pages | ~680 | Pruned, stable |
| **M5** Tier 2 + comparison/aggregate | +12 appliances + /compare + /most-expensive | **~1,455** | — |
| **M6** Tier 3 long-tail / brand | Dyson/Vornado etc. where volume exists | ~1,500–1,600 | — |

## Earnings model (realistic, at ~12mo maturity if it works)

| Scenario | Sessions/mo | AdSense/mo | Affiliate/mo | **Total/mo** |
|---|---|---|---|---|
| Fails (pSEO base rate) | 2K–10K | ~$0–80 | ~$0–70 | **~$0–150** |
| Conservative | 20K–40K | ~$240 | ~$150–300 | **~$400–600** |
| Moderate (likely if executed well) | 50K–90K | ~$770 | ~$500–900 | **~$1,300–1,800** |
| Optimistic | 120K–180K | ~$2,100 | ~$1,200–2,000 | **~$3,300–4,100** |

Notes: blended 4-market RPM ~$6–14 (UK/CA/AU run 40–70% of US). Quick-answer traffic bounces → lower RPM/conversion. Affiliate = upside variance (high-CPC pages). Asset resale ~30–36× monthly net.

## Affiliate strategy (decided)

**Hybrid: curate the *what*, automate the *how*.** Manually curate ~2–4 genuinely good products **per appliance category** (~75 picks total, once) into `products.json`; template renders them programmatically across all pages. Start with **static ASIN + affiliate-tag links** (Amazon PA-API requires 3 qualifying sales first; add PA-API for live price/stock in M3+). Diversify beyond Amazon: manufacturer programs, energy-monitor brands (Emporia, Sense), smart-plug brands. NO auto-generated product picks (helpful-content/trust risk).

## Metrics (content-site translation)
- **Activation rate:** % of sessions with a slider interaction
- **Retention:** Google re-serving the page (GSC impressions/clicks trend) — no user retention exists
- **Loop efficiency:** pages per session (internal-link loop)
- **Conversion / cost-to-serve:** ad RPM + affiliate CTR; serving cost ≈ $0 (static CDN)
- **Time-to-value:** LCP of above-the-fold answer (target <1.5s)

## Decision log
_Append-only. One line per significant decision, newest at top._
- 2026-12-27 — AI answers: added /appliance-running-costs/ (one comparison of every appliance and region, with a CSV and Dataset data) as the page to be cited. No llms.txt: Google says it neither helps nor harms. At launch on Cloudflare, check Security Settings lets Search, Agent and Training bots through, since new domains can block Agent and Training on pages with ads.
- 2026-12-26 — Redesign: replaced "gentle claymorphism" with an Apple-style system (tokens.css + global.css, self-hosted Geist, one blue accent, light and dark). Home headline sentence is the calculator; US state tile map links every state.
- 2026-12-26 — SEO: added /electricity-rates/ and one page per region (55 URLs), hreflang between country pages, per-page answers with that page's own numbers, WebPage/WebSite/Organization data, robots.txt, sitemap lastmod, share images, 404. The matrix is now 686 pages, well past the ~11-page M0 pilot: decide what to submit before launch.
- 2026-12-26 — Rates refreshed by hand: EIA October 2026, Ofgem January to March 2027, AER DMO 2026–27 (mean of 5 networks), Canada = mean of 12 cities in Hydro-Québec's April 2025 comparison (the old 14¢ could not be traced to its source). rates:refresh is still a skeleton, so the 60-day build gate trips again on 2027-02-25.
- 2026-12-26 — Theme: follows the device until the visitor uses the nav switch; the choice is kept in localStorage (disclosed on the privacy page). Phones show the state map as an alphabetical grid of coloured tiles, since an 11-column map leaves 26px targets.
- 2026-12-26 — Photos: one Unsplash photo per appliance in src/assets/appliances, credit in appliances.json. Dehumidifier, freezer and pool pump show context (condensation, frozen fruit, a pool) because no good free photo of the appliance was found.
- 2026-12-26 — Removed placeholder ASINs: affiliate links and the Amazon disclosure only render for products with a real ASIN or URL.
- 2026-06-18 — Calculator upgraded: in-tool region selector (auto-fills rate+currency for any of 9 regions), editable+typeable wattage (slider + number input up to 15000W), rate-help text. Deferred: multi-device comparison calculator → M5 (/compare template); "match real device models to wattage" → Tier 2 (affiliate angle).
- 2026-06-18 — Expanded to full Tier-1 roster (11 appliances) with REAL wattage data + genuine per-appliance copy (non-thin). Built professional home page (sticky nav, hero, trust bar, appliance cards w/ live costs, how-it-works, regions, credibility, FAQ schema, 4-col footer). 124 pages build clean. Kept states at 5 pilot states (helpful-content discipline — no 50-state explosion yet).
- 2026-06-18 — Frontend design: "gentle claymorphism" (soft depth + rounded, restrained for YMYL trust), deep emerald accent + amber for affiliate, Inter humanist sans, tabular numerals. Plain CSS (dropped Tailwind — unused, was breaking the build via Vite version clash; leaner/faster).
- 2026-06-18 — Dev env: system Node is 20.12 (too old for Astro 6); installed PORTABLE Node 22.12 in .tools/ rather than changing global Node (respects other projects). Build/preview use it.
- 2026-06-17 — Architecture red-teamed (design-level threat model in THREAT-MODEL.md). Secure-by-design: bake A1/A2/A4/A6/B2/B3/B5 into Phase 6, carry B1/B4/B6/A3/A5 to CI/security/legal phases. Static architecture eliminates most OWASP Top 10 by construction; real risk = data integrity, supply chain, third-party scripts.
- 2026-06-17 — Architecture locked: Astro 6 static, build-time Zod-validated data-join → getStaticPaths matrix, decoupled client-only calculator + monthly rate-refresh-via-commit, Cloudflare Pages. Unit econ ~$0/user, ~$0/mo hosting (free CDN tier).
- 2026-06-17 — Build RunningCost from scratch as its OWN clean Astro project (NOT inside launchingpages, which is a separate product = launchingpages.com). Reuse launchingpages only as a version reference (Astro 6 / React 19 / Zod 4 / Tailwind 4). Cherry-pick ~12 lean deps; exclude three.js/recharts/d3/motion/confetti/express (CWV poison).
- 2026-06-17 — Engineering principles locked: TS strict, Zod data-validation build gate, build-fail on missing displayed-cost data, calc engine unit-tested (Vitest), trunk-based + Conventional Commits incl `data:` for rate audit trail.
- 2026-06-17 — Affiliate links: hybrid model — curate ~75 products once into `products.json`, render programmatically; static ASIN+tag links to start, PA-API later.
- 2026-06-17 — MVP pilot cut from 30 → ~11 pages (1 appliance, 5 states); same validation signal, faster, lower helpful-content exposure.
- 2026-06-17 — Activation moment redefined for content site = region answer above fold <1s + ≥1 slider interaction; growth is a funnel + internal-link compounding loop (no viral loop — stated honestly).
- 2026-06-17 — Phase 2 GO (conditional): model revenue on long-tail/commercial only, treat head pages as AIO-citation/link-equity hubs, GEO/AEO from day one. Grounding saved to PHASE-2-MARKET-VALIDATION.md.
- 2026-06-17 — Adapted the 19-phase SaaS path for a content site: dropped payments/auth/dashboards/churn; kept data pipeline, templates, CWV, legal (privacy/affiliate disclosure), and SEO/AEO/GEO as the core.
- 2026-06-17 — Stack leaning Astro (static + calculator island) for best CWV/SEO + data-driven maintenance; formal lock in Phase 5.
- 2026-06-17 — Pilot appliance = dehumidifier (high volume, $12+ CPC, rate-sensitive → showcases region angle).

## Next action
- Run **Phase 4 — Engineering principles**: lock language/runtime, code conventions, data-file conventions (JSON schema discipline), error handling for missing rate/wattage data, testing philosophy for the calc engine, and git flow. Then Phase 5 to formally lock Astro.
