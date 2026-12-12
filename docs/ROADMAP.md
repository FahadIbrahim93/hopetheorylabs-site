# Roadmap — 2 December 2026

**Source of truth:** [Evidence-backed launch-readiness audit](LAUNCH_READINESS_AUDIT_2026-11-23.md) and [#90 launch epic](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/90). This roadmap tracks **remaining** work, not automatically authorized production work. Read [STATUS.md](STATUS.md), the live issue and pull request state, and `main` before choosing a task.

**Priority principle:** make production customer contact demonstrably reliable before declaring the site ready; then validate claims, complete real-device QA, publish reproducible engineering proof, and polish the external presence. Keep the approved hero heading and the Instrument system.

## Engineering hardening programme — 13 December 2026

Use [ENGINEERING_READINESS.md](ENGINEERING_READINESS.md) as the index, [ENGINEERING_AUDIT_2026-12-13.md](ENGINEERING_AUDIT_2026-12-13.md) for the evidence snapshot, [10_OF_10_READINESS_PLAN.md](10_OF_10_READINESS_PLAN.md) for gates, and [AGENT_WORKFLOW.md](AGENT_WORKFLOW.md) for parallel agent rules. Audit evidence is pinned to commit `06a3f633d05ee8591b7db226ee5ec9ad08204f69`; re-check current `main` and open PRs before coding.

New focused implementation issues: [#104 credentials](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/104) → [#103 API hardening](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/103); separate database work [#105](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/105), CI/runtime work [#106](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/106), and the post-#75 notification retry/delivery work [#110](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/110). Continue to use existing [#75 lead delivery](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/75), [#67 owner settings](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/67), [#66 QA](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/66), and [#90 launch epic](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/90); do not duplicate them.

## Now — production and contact blockers (P0)

| Order | Work | Dependency / acceptance | Owner |
| --- | --- | --- | --- |
| 1 | [#75](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/75) Enquiry pipeline correctness and delivery | Database-first success semantics, offline failure-path tests, and an owner-approved **single synthetic** end-to-end submission or an owner-approved WhatsApp-only fallback | Engineering + owner |

[#74](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/74) signed-out production and API health checks passed on 27 November and again on 2 December 2026 (Asia/Dhaka), including `robots.txt`, `sitemap.xml` and `og.png`. [#80](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/80) was fixed in merged [#81](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/81); both API GET health routes now return the expected JSON. Close those two issues once the evidence is posted.

## Branded launch gate (owner decision)

- Before calling the launch complete, verify the approved primary domain over HTTPS, canonical URLs, redirects, and sitemap. This does not authorize a purchase or DNS change. Company-domain email is separate; if it is adopted, verify delivery and DNS authentication before relying on it.

## Next — truth, safety, release quality (P1)

| Order | Work | Dependency / acceptance | Owner |
| --- | --- | --- | --- |
| 2 | [#87](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/87) Audit distributed brand and print PDF identities and regenerate if needed | Public identity policy [#43](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/43); review actual assets, generators, rendered PDFs and publishing surfaces | Brand + owner |
| 3 | Review supporting hero copy and conversion hierarchy; keep the AI Audit optional and website packages visibly separate | Preserve the exact approved headline, brand, pricing and no-public-founder rules in [SPEC.md](SPEC.md). Option A merged in [#95](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/95); keep the heading unchanged and verify the supported copy on the target deployment | Owner + UX |
| 4 | [#66](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/66) Fresh production route-by-route responsive, WebGL, cross-browser and accessibility sign-off | Real phone and GPU, Safari and Firefox, keyboard and screen reader, 360–1920 px, latest-build Lighthouse ≥90 in each category, CLS <0.1 | Engineering + manual reviewer |
| 5 | [#67](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/67) Owner-only CI, alerting, Vercel and repository controls | Check required gates, security alerts, env names and targets, deployment protection and rollback; never print or share values | Owner |
| 6 | [#110](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/110) Durable lead notification state and delivery | After #75; bounded retries, idempotency and verified Resend delivery events, coordinated with #105/#67 | Engineering + owner |

## Prove the business — before elite enterprise marketing claims (P1)

| Order | Work | Dependency / acceptance | Owner |
| --- | --- | --- | --- |
| 6 | [#76](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/76) HTL Workflow Lab internal engineering proof | Synthetic invoices → extraction and validation → mock cross-check → human approval → auditable result; test artifacts; no invented real client | Engineering |
| 7 | Validate two lead journeys (bespoke FDE, AI or software vs fixed-price websites); add real, consented case evidence **only when available** | Human buyer validation; no analytics or tracking without a separately approved privacy design | Product + owner |

## Later — polish and optional work (P2)

- [#68](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/68) Optional Bangla site: only after reviewed Bangla copy and font and visual accessibility QA. This is not a current launch blocker, and no language toggle should ship beforehand.
- [#42](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/42) Historical positioning epic: reconcile after [#43](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/43) is verified in production and collateral; do not reopen shipped design.
- [#77](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/77) 23 November–4 December sprint remains a timeboxed coordination record. [#90](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/90) is the quality umbrella, **not a duplicate implementation backlog**.

## Completed implementation (not selectable unfinished work)

- Copy and documentation accuracy: the Hope Theory Labs work card and active setup docs no longer describe a static export or `npx serve out`. Historical 26 October QA figures stay in [QA_RESULTS.md](QA_RESULTS.md), marked as of that date.
- [PR #89](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/89) — dedicated `/work` index and case pages, **merged** 27 November.
- [PR #94](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/94) — credential-free production smoke test, **merged** 27 November and later extended with public file checks and a configurable base URL.
- [PR #81](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/81) — Next route-handler migration **merged**; production GET health verified on 27 November and 2 December.
- [PR #85](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/85) — approved FDE hero heading update **merged**.
- [PR #88](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/88) — broad engineering positioning, public rendered identity guard and separated lead/chat rate limits **merged**.
- [PR #70](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/70) — brand and book icon fixes and repeatable live QA merged; [#64](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/64) and [#65](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/65) resolved.
- Recorded [20 November five-page Lighthouse](https://github.com/FahadIbrahim93/hopetheorylabs-site/actions/runs/44640447740): homepage 92/100/100/100 and secondary routes 100/100/100/100. Historical evidence only; manual sign-off still pending #66.

## Issue and pull request workflow

Each implementation task must have a focused issue, a separate pull request, tests, evidence, a risk and rollback note, and owner approval before merge. Update [QA_RESULTS.md](QA_RESULTS.md), [STATUS.md](STATUS.md), and evidence after actual production verification, not from assumptions.
