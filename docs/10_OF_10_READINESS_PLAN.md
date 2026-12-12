# 10/10 engineering readiness plan

> **Purpose:** turn the audit into an evidence-driven, low-risk implementation programme for Hope Theory Labs.
>
> **Baseline:** [Engineering audit, 13 December 2026](ENGINEERING_AUDIT_2026-12-13.md).
> **Issue umbrella:** [#90 — Evidence-backed 10/10 readiness](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/90).
> **Agent rules:** [Multi-agent workflow](AGENT_WORKFLOW.md).

A 10/10 target means all agreed acceptance gates pass with retained evidence. It does not mean "no bugs can ever exist", a perfect Lighthouse score, or a marketing claim. Do not call the site 10/10 while any critical/high finding is open or any release gate lacks proof.

## 1. What is the finished state?

A release can be approved only when all of these are true:

1. The exact live commit is known and matches an approved, tested commit.
2. No known Critical or High security findings remain open.
3. Public API input size, shape and abuse controls are tested.
4. Provider secrets stay server-side and current key mechanisms are used.
5. Supabase permissions are verified in a real staging database.
6. Lead capture creates a durable record and notification state is visible.
7. Real staging integrations with Supabase, Groq/Gemini and Resend have been exercised.
8. Automated CI passes, skips are justified, and dependency/code security scans are active.
9. Performance and accessibility targets are measured on the latest build.
10. Real-browser/device acceptance is complete.
11. Monitoring, backups, restore and rollback have been rehearsed.
12. Owner-only production settings and final production tests have explicit approval and evidence.

## 2. Work already in progress — do not duplicate it

| Existing issue | Responsibility | Rule |
|---|---|---|
| [#90](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/90) | Umbrella coordination, evidence-backed launch readiness | Keep it as the launch epic; use focused tickets below it |
| [#75](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/75) | Lead delivery correctness, privacy/retention, owner-approved end-to-end test | Finish or explicitly revise it; do not create a duplicate lead ticket |
| [#67](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/67) | Owner-only GitHub/Vercel/Supabase/Resend settings and configuration | Agent may prepare a checklist, but Fahad applies account/secret/production changes |
| [#66](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/66) | Manual cross-device, cross-browser, accessibility and latest-build Lighthouse acceptance | Do not count historical QA as current-release evidence |
| [#87](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/87) | Public brand assets and personal-identity review | Keep separate from API/security work |
| [#76](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/76) | Honest internal Workflow Lab engineering demo | Not a production security blocker; do after core reliability work |
| [#110](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/110) | Durable notification status, bounded retries and verified email delivery events | Follow-up to #75; coordinate with #105 and #67 |
| [#43](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/43) | Approved public identity/positioning constraints | Do not publish founder profiles or unapproved claims |

## 3. New focused implementation issues

| Issue | Priority | Work | Primary area |
|---|---|---|---|
| [#104](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/104) | P0 | Migrate provider credentials and current Supabase secret key handling | `app/api/chat/route.ts`, `lib/assistant/server.ts`, `.env.example` |
| [#103](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/103) | P0 | Request-size/schema validation, safe rate limiting and abuse controls | `app/api/*/route.ts`, `lib/assistant/server.ts` |
| [#105](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/105) | P1 | Restrict privileged SQL function access and schedule verified cleanup | New Supabase migrations / database verification |
| [#106](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/106) | P1 | Node LTS upgrade, dependency scanning and GitHub Actions hardening | CI workflows / package runtime config |
| [#110](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/110) | P1 | Durable lead notification state, bounded retries and delivery webhooks | Lead delivery, new Supabase migration, scheduler/webhook route |

The issue descriptions contain file-level scope, evidence, dependencies and acceptance criteria. Always read the live issue and open PR list before starting.

## 4. Recommended implementation sequence

### Gate 0 — Confirm the actual baseline and protect production

**Owners:** Fahad + engineering. Related: #67, #75.

- Confirm the current Vercel production deployment SHA, domain, runtime and deployment state.
- Compare it to latest `main`; do not assume a successful main CI means that commit is live.
- Verify environment variable **names and targets only**; never copy secret values into GitHub, documents or chat.
- Create and test a recoverable Supabase backup before schema or key migration.
- Confirm staging credentials and an isolated staging database.
- Record existing open PRs and their file changes.

**Exit:** production version, staging environment, backup/restore evidence and an owner contact are recorded.

### Gate 1 — Resolve current Gemini assistant draft before touching shared code

**Current conflict:** draft [PR #98](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/98) changes `app/api/chat/route.ts`, `.env.example`, `AGENTS.md`, `docs/ASSISTANT.md` and assistant knowledge/tests. It includes a production rollout gate concerning hosting/commercial terms and data handling. Draft [PR #99](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/99) adds a separate default-off demo.

- Owner/reviewer decides whether #98 should be revised, merged or closed.
- Do not merge or provision production AI credentials until the rollout requirements in that PR are resolved.
- Do not make #104/#103 edits to files owned by #98 until its outcome is final.
- Re-fetch the pull requests and compare file lists after that decision.

**Exit:** chat-provider direction is settled and there is no overlapping unreviewed work.

### Gate 2 — Make enquiries reliably recorded and recoverable

**Primary issue:** #75 for database-first correctness. Follow-up [#110](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/110) owns durable email notification state, retries and delivery-event verification. Coordinate with #67.

Recommended desired behavior:

1. Validate the request.
2. Persist the enquiry as the durable company record.
3. Track notification status separately from record persistence.
4. Send the owner notification.
5. Track notification outcomes and retry transient failures safely without duplicate leads or duplicate mail (**follow-up #110**, after the database-first change in #75).
6. Show a truthful message to the visitor and preserve the WhatsApp fallback.
7. Provide a documented manual review path if a notification is delayed.

The implementation should not equate "email provider accepted a request" with "owner read the email". Use verified delivery webhooks or the Resend dashboard as appropriate. Verify webhook signatures and make event processing idempotent.

Use an isolated staging database and real test inbox/provider credentials. Tests must hit the actual running Next.js app and real staging services. Production POSTs require Fahad's explicit approval and a single clearly labelled synthetic enquiry.

**Exit for #75:** staging proves a valid lead is saved before success is returned, and email is attempted only after the save. The owner separately verifies the test inbox. **Exit for #110:** notification state is durable, retries are bounded/idempotent, and delivery/bounce events are verified.

### Gate 3 — Upgrade and migrate provider credentials

**Issue:** #104. Depends on Gate 1 and coordination with #75.

- Use Gemini's API-key header, not a query-string key.
- Migrate legacy Supabase `service_role` key usage to the current secret-key mechanism.
- Use the correct Supabase REST header semantics for the new secret key; do not assume the new short secret key is a legacy JWT Bearer token.
- Add/update server-only environment variable names and documentation.
- Check compiled browser assets and response/log output for accidental leakage.
- Add a controlled dual-key transition only if necessary, with explicit removal criteria.

**Current Supabase timing:** its official migration guide says legacy `anon` and `service_role` keys are deprecated in **early 2027**. The guide says both key types can coexist during migration, then the legacy key can be disabled after all consumers have switched. Treat this as a near-term migration, not a reason to rotate production keys without preparation.

**Exit:** new credentials are tested in staging, production environment targets have been owner-verified, provider calls work, and old keys are disabled only after the owner authorizes the cutover.

### Gate 4 — Harden public endpoints

**Issue:** #103. Depends on Gate 2 and Gate 3 because it shares API/server helper files.

- Enforce a streaming request-body byte cap before parsing JSON (32 KiB is the initial proposal, not a magic universal limit).
- Validate each chat turn, including assistant turns, roles, message count and lengths.
- Validate lead field types and server-side lengths.
- Verify the trusted client IP source on actual Vercel/staging requests; do not blindly trust a user-supplied `X-Forwarded-For`.
- Use a strong keyed HMAC if retaining IP-derived rate-limit identifiers.
- Make limiter behavior during database outage explicit and tested; no silent fail-open.
- Add Vercel Firewall/WAF rules for the two API paths if they are suitable for the active Vercel plan and cost model. Vercel WAF custom rules and rate limiting have plan/usage details; check current account pricing and request allowance before enabling. Do not assume every rate-limiting feature is free on every plan.
- Preserve anonymous visitor access; do not add a login wall or CAPTCHA without evidence and owner approval.

**Exit:** actual HTTP tests show valid requests succeed, malformed/oversized requests are rejected, rate limits enforce boundaries, spoofing cannot cheaply bypass the trusted source, and backend limiter failures follow the approved policy.

### Gate 5 — Restrict database functions and automate housekeeping

**Issue:** #105. Coordinate account access and backup with #67/#75.

- Add a **new forward migration**; never rewrite a migration that may already be applied.
- Revoke public/anonymous execution on the `SECURITY DEFINER` cleanup function.
- Grant only the minimum scheduler/owner role that needs execution.
- Confirm whether Supabase Cron/`pg_cron` is enabled and available for this project/plan.
- Schedule cleanup only for expired `rate_limit_hits` records; never touch lead/customer data.
- Inspect actual staging table grants, RLS and function ACLs.
- Verify the scheduled job appears in `cron.job` and the run history reports success (or use the confirmed equivalent).

**Exit:** staging proves anonymous execution is denied, the approved maintenance identity succeeds, and cleanup deletes only expired rate-limit rows.

### Gate 6 — Modernize CI and supply-chain security

**Issue:** #106. Can run in a separate branch from API/SQL work, after checking current PR conflicts.

- Move CI/local instructions to Node 24 LTS, supported by Vercel and the installed dependency engine requirement.
- Verify Next.js 16, React 19, Playwright, axe and every installed package under Node 24.
- Keep exact versions in the lockfile.
- Pin GitHub Actions by verified full-length commit SHA or use an approved workflow dependency lockfile.
- Add dependency vulnerability checks and CodeQL for JavaScript/TypeScript.
- Configure Dependabot where appropriate.
- Keep workflow token permissions minimal and never expose production secrets to pull-request CI.
- Triage findings instead of using blind `npm audit fix --force`.
- Record all skipped tests and warning counts.

**Exit:** all required CI jobs are green on Node 24, no unsupported-engine warnings remain, and vulnerability/code scanning produces reviewable results.

### Gate 7 — Monitoring, backup and recovery

**Owners:** engineering + Fahad. Related: #67/#75.

- Define alerts for public route 5xx, repeated chatbot provider failures, lead-save failures, notification backlog, webhook signature failures and unusual traffic.
- Correlate requests with non-sensitive IDs.
- Never log keys, names, contact details, message bodies, full provider URLs containing credentials, or database rows.
- Define monthly/weekly backup verification frequency appropriate to the project plan and data-change rate.
- Perform a restore test in a separate project/environment.
- Document Vercel rollback and database migration recovery. Database rollback may require a forward corrective migration; do not assume rolling back a deployment reverses schema/data changes.
- Set budget/usage alerts for hosting and AI provider accounts.

**Exit:** a test alert reaches the responsible person, a restore is demonstrated, and the previous known-good deployment can be restored using the documented steps.

### Gate 8 — Whole-site quality assurance

**Issue:** #66.

Required checks on the current release candidate:

- HTML pages: `/`, `/about`, `/services`, `/pricing`, `/work`, all work details and `/contact`, including the assistant UI on pages where it is available.
- API routes such as `/api/chat` and `/api/lead`: verify with real HTTP status/body/schema, abuse and integration tests; do **not** apply Lighthouse page scores to JSON endpoints.
- Devices/widths: 360, 390, 768, 1024, 1280, 1440 and 1920 px, plus representative physical devices.
- Browsers: Chromium, Safari/WebKit and Firefox.
- Interactions: mobile nav, forms, WhatsApp, chatbot, keyboard focus, modal focus, 3D interaction and fallback.
- Motion: `prefers-reduced-motion` and constrained-device behavior.
- Accessibility: automated axe WCAG 2.2 AA checks plus manual keyboard and screen-reader review.
- Performance: mobile and desktop Core Web Vitals at the 75th percentile when field data exists; lab data alone must be labelled lab data. Good thresholds: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1.
- Lighthouse: target >=90 in Performance, Accessibility, Best Practices and SEO for every required route on the latest build. Record raw reports and date; do not infer scores.
- SEO and content: metadata, canonical links, sitemap, social previews, accurate prices and no unsupported client/ROI claims.

**Exit:** all automated checks pass, manual reviewer signs off, and every exception has an owner-approved explanation.

### Gate 9 — Production release and sign-off

- All P0/P1 issues are closed or explicitly accepted with written owner risk acceptance.
- Every PR has code review and CI evidence.
- Vercel deployment commit matches the approved merge commit.
- A signed-out GET smoke test passes.
- Owner-approved synthetic production chat/lead tests are performed only as needed and cleaned up.
- Actual notification receipt is verified by the owner.
- Logs/monitoring are watched during the release.
- Rollback instructions and responsible contact are available.
- Update `docs/STATUS.md`, `docs/QA_RESULTS.md`, `docs/ROADMAP.md` with dates, exact SHA, evidence links and known limits.

**Exit:** owner signs the release record. Only then may the team describe the site as meeting the 10/10 readiness standard for the audited scope.

## 5. Measurable targets

| Area | Target |
|---|---|
| Critical/high security | 0 unresolved, unless owner records explicit risk acceptance |
| Secret exposure | 0 secrets in client bundle, public files, URLs, logs or CI output |
| API validation | Oversized/malformed input rejected before expensive work |
| Rate limits | Boundaries and failure mode covered by automated tests |
| Lead record | One durable record per valid accepted enquiry (idempotent under retry) |
| Email notification | Status tracked separately; actual delivery event verified |
| Data access | Public/anon roles cannot read/write leads; function ACL verified in staging |
| Backups | Successful restore rehearsal recorded |
| CI | All required jobs pass; all skips explained |
| Dependency security | No unresolved critical/high exploitable findings without documented acceptance |
| Performance | Core Web Vitals good thresholds at p75 where measurable |
| Lighthouse | >=90 in all four categories, per target route, from actual current run |
| Accessibility | WCAG 2.2 AA automated + manual review |
| Production | Exact approved commit deployed and smoke-tested |
| Operations | Alerts, owner, rollback and runbook verified |

## 6. Owner-only actions (never automate without approval)

Fahad must personally approve:

- Creating, viewing, rotating or revoking production secret values.
- Changing Vercel project plan, environment variables, firewall settings, domains, SSO or production configuration.
- Changing Supabase project plan, RLS, service keys, production ACLs, scheduled jobs or database data.
- Sending a production POST or synthetic lead.
- Merging a pull request into `main` or promoting a release.
- Changing GitHub branch protection, rulesets, security settings or bypass permissions.
- Any paid service, plan upgrade, analytics, tracking or cookie addition.
- Changing public company identity, pricing, client claims or brand collateral.

Agents may create a detailed checklist and draft migrations/configuration in a PR, but they must not perform owner-only actions.

## 7. Technology choices

Keep the existing stack: Next.js App Router, TypeScript, Vercel, Supabase, Groq/Gemini, Resend, GitHub Actions and Playwright.

Use Node 24 LTS as the low-risk runtime target for the current dependency/Vercel matrix. Node 26 is also listed as LTS by Node.js as of December 2026, but do not move to a newer major until Next.js/Vercel/dependency compatibility is verified and deliberately chosen.

Prefer platform capabilities already paid for. Verify Vercel WAF rate-limit pricing/allowance before enabling rules. Do not add Kubernetes, microservices, a customer auth provider, Redis, analytics or a new paid monitoring vendor without a demonstrated requirement and owner approval.

## 8. Official technical references (checked 13 December 2026)

- Node.js release status and EOL: https://nodejs.org/en/about/previous-releases
- Vercel supported Node.js versions: https://vercel.com/docs/functions/runtimes/node-js/node-js-versions
- Vercel WAF rate limiting: https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting
- Vercel WAF pricing/usage: https://vercel.com/docs/vercel-firewall/vercel-waf/usage-and-pricing
- Supabase new key migration (legacy keys deprecated early 2027): https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
- Supabase API key handling: https://supabase.com/docs/guides/getting-started/api-keys
- Supabase database function permissions: https://supabase.com/docs/guides/database/functions
- Supabase Cron: https://supabase.com/docs/guides/cron
- Google Gemini API key security: https://ai.google.dev/gemini-api/docs/api-key
- Resend webhooks: https://resend.com/docs/dashboard/webhooks/introduction
- GitHub Actions secure use: https://docs.github.com/en/actions/reference/security/secure-use
- GitHub CodeQL: https://docs.github.com/en/code-security/code-scanning/introduction-to-code-scanning/about-code-scanning
- OWASP API Security Top 10: https://owasp.org/www-project-api-security/
- Core Web Vitals: https://web.dev/articles/vitals
- WCAG 2.2: https://www.w3.org/TR/WCAG22/

## 9. Definition of done for this programme

Do not mark a stage complete until its acceptance checks are linked from the relevant issue/PR. Do not mark the programme 10/10 until Gate 9 is signed off. If an external account, provider, test device or production setting was unavailable, say so and leave the gate open; never simulate a pass.
