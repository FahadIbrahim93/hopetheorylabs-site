# Status — 2 December 2026

**Readiness:** The live Vercel alias passed signed-out GET smoke checks; that is not a branded-domain launch, enquiry-delivery verification, or cross-device acceptance. Track release work in the [launch epic](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/90). Use [SPEC.md](SPEC.md) for intended behavior and [QA_RESULTS.md](QA_RESULTS.md) for dated results.

- On 2 December 2026 (Asia/Dhaka), a signed-out production smoke test against https://hopetheorylabs.vercel.app returned HTTP 200 for the public pages (`/`, `/about`, `/services`, `/pricing`, `/contact`, `/work` and the three case pages), both API health routes, `robots.txt`, `sitemap.xml` and `og.png`. `/api/chat` and `/api/lead` returned JSON `{ "ok": true, "service": "chat" }` and `{ "ok": true, "service": "lead" }`, with no login wall. Run the check with `npm run smoke:prod`. The script was added in [#94](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/94); it now also covers those public files and accepts a base URL.
- [#89](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/89), [#91](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/91), [#92](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/92), [#93](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/93) and [#94](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/94) merged on 27 November. A signed-out check that day also returned 200 for the public pages and both API health routes.
- One synthetic enquiry reached the production database on 25 November and was removed after verification. Email alerts were inactive at that check. See [production evidence](PRODUCTION_CHECK_2026-11-25.md) and [lead operations](LEAD_OPERATIONS.md). Later smoke tests sent GET requests only.
- Remaining launch work includes inbox delivery, real-device QA and the internal [Workflow Lab prototype](FLAGSHIP_DEMO_WORKFLOW_LAB.md). The soft-launch date is a target, not release approval.

## Current deploy

- Public address: https://hopetheorylabs.vercel.app. Vercel project `hopetheorylabs`. Marketing pages are prerendered; chat and enquiry handlers live at `app/api/chat/route.ts` and `app/api/lead/route.ts` and run as Node functions. This is not a static export. Merges to `main` deploy production.
- The latest production SHA recorded from the Vercel dashboard is `42d8575bb03423cf8a9b539c4f6e60e1ad9e9503` (27 November, READY), after [#89](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/89) and [#92](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/92). The 2 December smoke ran against the live production alias and does not re-record the dashboard SHA.
- [#81](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/81) merged on 21 November and replaced the legacy root `api/*.ts` functions (HTTP 500 on 20 November) with the App Router handlers above. `next.config.ts` no longer sets `output: "export"`. Public GET health for both routes has since been verified (27 November and 2 December). [#74](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/74) and [#80](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/80) can be closed once that evidence is posted on the issues.
- Public business copy presents forward-deployed engineering, custom web and mobile software, AI integration and enterprise systems. An AI Audit is optional; managed engineering and package websites are separate offers. Preserve the Instrument brand, the approved hero heading, and the published website prices.
- No personal founder profile is approved for the current website or assistant. Historic print and brand outputs still need the [#87](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/87) audit. Do not publish private identities in issue comments or assets.

## Open production and business risks — prioritize

| Priority | Status | Owner issue / evidence |
| --- | --- | --- |
| **P0 — Public routes and APIs** | Signed-out GETs passed on 27 November and 2 December, including both API health routes. Close [#74](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/74) and [#80](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/80) with that evidence. | [#74](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/74), [#80](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/80) |
| **P0 — Lead delivery** | Code now reports a failed save and email as a failure, but live email delivery and assistant-to-lead behaviour still need a truthful check. WhatsApp contact is a distinct route. | [#75](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/75) |
| **P1 — Public AI engineering proof** | Public examples are a storefront Concept, a shipped game and the studio's own website. No verified client AI, FDE or enterprise outcome is publicly documented. `/work` pages from [#89](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/89) are live. | [#76](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/76) |
| **P1 — Brand privacy/consent** | Website identity policy is in place, but generated print and PDF assets and lead data notices still need review. | [#87](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/87), [#75](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/75) |
| **P1 — Human visual, accessibility and real devices** | Historical Chromium and Lighthouse passes are not a fresh human sign-off. Real WebGL GPU, keyboard, screen reader, Safari and Firefox remain unverified on the current build. | [#66](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/66) |
| **P1 — Documentation and copy accuracy** | The work card and active docs no longer describe a static export or `npx serve out`. Historical 26 October QA results are left in place and marked as of that date. | This status file, [ROADMAP.md](ROADMAP.md), [QA_RESULTS.md](QA_RESULTS.md), `content/en.ts` |
| **P1 — Security and config** | Required-check, alerts, secret targets, and live protection still need an owner review. Do not treat absent alerts as evidence of security. | [#67](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/67) |
| **P2 — Brand presence and localization** | A custom domain and company email are owner choices. A Bangla website is not approved until native-reviewed copy exists. No language toggle ships. | [#90](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/90), optional [#68](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/68) |

## Historical recorded QA — do not imply a retest on 2 December

- [20 November five-page Lighthouse](https://github.com/FahadIbrahim93/hopetheorylabs-site/actions/runs/44640447740): homepage mobile **92 Performance, 100 Accessibility, 100 Best Practices, 100 SEO**, LCP 1,158 ms, CLS 0.000. `/services`, `/pricing`, `/about` and `/contact` recorded **100/100/100/100** each. Metrics predate later production changes; new measurements are still needed for a release sign-off.
- [20 November responsive Chromium + axe](https://github.com/FahadIbrahim93/hopetheorylabs-site/actions/runs/44615009731): 360/390/768/1440/1920 px tested with no detected horizontal overflow, JS errors or axe violations in that run. Those tests do not prove full screen-reader accessibility or actual GPU motion quality.
- Full evidence, dated baselines and limitations: [QA_RESULTS.md](QA_RESULTS.md).

## Project and governance

- **Launch-quality epic:** [#90](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/90); detailed [audit](LAUNCH_READINESS_AUDIT_2026-11-23.md); ordered implementation [ROADMAP.md](ROADMAP.md); focused sprint coordination [#77](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/77) (ends 4 December).
- Repo default is `main`; merges deploy to Vercel production. **Owner approval is required** before merges, synthetic production submissions, branch deletion, account or security settings, and DNS changes.
- The public website is English-only. The chat assistant may reply in Bangla when a visitor writes in Bangla. There is no approved public language toggle.
- Public pricing: Starter ৳10,000 / Counter ৳25,000 / Showroom ৳45,000. Engineering and AI audits are quoted per scope. Do not publish an invented range, offer or customer outcome.
- Branch history and settings housekeeping: [#67](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/67).
- Historical repositioning coordination: [#42](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/42) / [#43](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/43). Rendered copy is live; a further hero subheading change still needs owner sign-off in the pull request that carries it. Collateral audit still open.
