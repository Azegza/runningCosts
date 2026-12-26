# RunningCost — Threat Model & Architecture Red-Team

> Secure-by-design grounding. We build anticipating future vulnerabilities, so controls exist BEFORE the vulnerable surface (ads, analytics, cron) is added. Date: 2026-06-17.
> Status: design-level threat model (nothing deployed yet). Re-run as a live audit in Phase 8.

## Security posture summary

Static CDN architecture (Astro `output: 'static'`, no server, no DB, no auth, no persisted user input) **eliminates most of the OWASP Top 10 by construction**: SQLi/NoSQLi, auth/session attacks, IDOR, SSRF, CSRF, file-upload abuse, and app-endpoint DoS are **N/A**. Real risk concentrates in three places: **(1) data integrity, (2) supply chain / build pipeline, (3) third-party scripts added later.**

---

## A. Architecture pressure test (correctness / scaling)

| ID | Risk | Sev | Fix (where) |
|---|---|---|---|
| **A1** | Static answer vs React-island recompute diverge → page contradicts itself (wrong number, invisible in tests) | 🔴 High | Single `lib/calc.ts` imported by BOTH `.astro` page and island. Test: static default === calculator default for every appliance. **Phase 6.** |
| **A2** | Rounding / units bug (cents↔dollars, missing decimal) propagates to all pages | 🔴 High | Zod `.refine()` sanity bounds: `0.03 ≤ kwhRate ≤ 1.00` USD-equiv, `5 ≤ watts ≤ 25000`. Out-of-band = build fail. **Phase 6.** |
| **A3** | Build time (not traffic) is the scaling ceiling; silent page-count sprawl → slow builds + helpful-content penalty | 🟠 Med | Hard page-count budget in CI; build fails above a consciously-raised threshold. **Phase 12.** |
| **A4** | Stale rates ship "fresh-looking" if cron silently dies | 🟠 Med | In production, >60-day stale = **build fail** (not warn). Dead-man's-switch alert if no `data:` commit in 35 days. **Phase 6 + 13.** |
| **A5** | Renamed slug = lost ranking / 404 to Google | 🟡 Low-Med | Committed `slugs.lock.json`; CI fails on removed slug unless a redirect is added. **Phase 12.** |
| **A6** | `getStaticPaths` emits garbage routes from malformed data (`/.../undefined/`) | 🟡 Low | `load.ts` emits paths only from Zod-validated pairs; assert no empty/undefined slug. **Phase 6.** |

## B. Security threat model / attack surface

| ID | Risk | Sev | Fix (where) |
|---|---|---|---|
| **B1** | **Supply chain = #1 risk.** No runtime server means CI build IS production. Poisoned npm dep / GitHub Action injects JS into all pages, steals affiliate tag, or mines crypto. | 🔴 High | `npm ci` + committed lockfile; `npm audit` CI gate; pin Actions to commit SHAs (not `@v4`); minimal deps; SRI on third-party scripts; least-privilege CI secrets, no secrets to fork PR builds. **Phase 6 + 12.** |
| **B2** | **Rate-refresh job = only live code; parses untrusted external data** (EIA/Ofgem/AER). Upstream returns malformed/poisoned/HTML-error data or MITM injects absurd rates. | 🔴 High | HTTPS only + verify content-type; **re-validate fetched data through the SAME Zod schema before commit** (A2 bounds catch poison); commit as reviewable diff; fail-closed — keep old data + alert if fetch is junk, never overwrite good with bad. **Phase 6.** |
| **B3** | Affiliate-tag / outbound-link integrity. Income IS the tag; injection rewrites it. `target="_blank"` w/o rel leaks `window.opener`/referrer. | 🟠 Med ($) | Affiliate tag = single constant, asserted present in build test. Outbound links: `rel="sponsored nofollow noopener noreferrer"`. **Phase 6 + 7.** |
| **B4** | **Third-party scripts (AdSense + analytics) = biggest real XSS/privacy surface**, added later to every page. | 🟠 Med→High (deferred) | **Content-Security-Policy** allowlisting only Google/ad domains (highest-value control for a static site); load ads/analytics deferred post-LCP; consent-gate cookies. **Phase 9 + 14.** |
| **B5** | Calculator input abuse → `$Infinity`/`NaN` on screen (cosmetic, trust-visible) | 🟡 Low | Clamp/validate island inputs to sane ranges; never render `NaN`/`Infinity`. **Phase 6 + 7.** |
| **B6** | Missing security headers (static host defaults omit them) | 🟡 Low (easy win) | `_headers`: CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, HSTS, `Permissions-Policy`. DNS CAA record; lock deploy webhook. **Phase 9 + 11.** |

## N/A by design (architecture eliminates these)
SQLi · NoSQLi · auth/session attacks · IDOR · SSRF · CSRF · file-upload abuse · app-endpoint rate-limit DoS. No server, DB, auth, uploads, or dynamic endpoints exist. DoS absorbed by CDN.

## Build-now vs track-later

- **Bake into Phase 6 (data layer + calc engine, cheap from scratch):** A1, A2, A4, A6, B2, B3, B5.
- **CI / pipeline (Phase 12):** A3, A5, B1.
- **Security audit + perf + legal (Phase 8/9/14):** B4, B6, finalize CSP + consent.

## Secure-by-design principles (apply throughout)
1. Never trust external data — re-validate everything through Zod, including the cron's fetched rates.
2. The build pipeline is production — harden it like a server.
3. Fail closed on anything affecting a displayed cost; degrade gracefully only for additive content.
4. Design CSP + consent + headers NOW even though ads/analytics come later — the controls precede the surface.
5. One calc function, one affiliate-tag constant — single sources of truth that can be asserted in tests.
