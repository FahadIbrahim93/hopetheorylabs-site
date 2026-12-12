# Engineering audit — 13 December 2026

> **Status:** baseline audit snapshot; not a certification.
>
> **Audited revision:** `main` at `06a3f633d05ee8591b7db226ee5ec9ad08204f69` (5 December 2026).
> **Audit date:** 13 December 2026 (Asia/Dhaka).
> **Scope:** repository inventory plus deep inspection of the public API, assistant, lead delivery, credentials, Supabase migration, CI/E2E tests and recorded production evidence.
> **Companion plan:** [10/10 readiness plan](10_OF_10_READINESS_PLAN.md).
> **Agent process:** [multi-agent workflow](AGENT_WORKFLOW.md).

The repository and live infrastructure can change after this snapshot. Before implementing any finding, compare the relevant files with the latest `main`, inspect open PRs, and verify production configuration. This audit intentionally distinguishes source evidence, historical test evidence and facts that require owner access.

## 1. Executive summary

The site is a public marketing website. Visitors do **not** log in to use the chatbot or send an enquiry. The reviewed application contains no user login, registration, password, OAuth, session-cookie, JWT-session or Supabase Auth implementation.

That is not automatically a defect: the current product is a public company website, not a customer portal.

The backend does authenticate to external services using server-side API credentials:

- Groq and Gemini for optional AI responses.
- Supabase for lead persistence and rate-limit storage.
- Resend for email notifications.

The main engineering risks are public API abuse controls, credential handling/migration, database-function permissions, reliable lead delivery, and incomplete production verification. The existing CI and Playwright coverage are meaningful strengths and should be extended, not discarded.

**Judgement score at the audited revision: 6.0/10.** This is an engineering judgement, not a measured quality metric. It is a baseline for prioritization; it must only be revised when new verification evidence exists.

## 2. What authentication means in this repository

### Visitor-to-website access

The routes `GET/POST /api/chat` and `GET/POST /api/lead` are publicly reachable. The route handlers do not check a visitor login, identity token or session before accepting POST requests.

Evidence:

- [`app/api/chat/route.ts`, lines 123–127](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/app/api/chat/route.ts#L123-L127) parses the body and checks the message list without visitor-session authentication.
- [`app/api/lead/route.ts`, lines 45–48](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/app/api/lead/route.ts#L45-L48) does the equivalent for lead submissions.
- The 2 December production smoke-test record says the public API GET health routes returned JSON without a login wall; GET health does not prove POST delivery.

Do not add user accounts, passwords or OAuth just to improve the score. Add authentication only when a real account-only feature is approved. Until then, protect public endpoints as public endpoints: validate input, control abuse, minimize privileges, protect secrets and monitor usage.

### Backend-to-provider authentication

| Service | Source configuration | How the reviewed code authenticates |
|---|---|---|
| Groq | `GROQ_API_KEY` | `Authorization: Bearer <key>` |
| Gemini | `GEMINI_API_KEY` | API key in the `?key=` query parameter (change to header) |
| Supabase | `SUPABASE_SERVICE_ROLE_KEY` | legacy `apikey` and Bearer headers (migrate to current secret-key method) |
| Resend | `RESEND_API_KEY` | `Authorization: Bearer <key>` |

Evidence:

- Groq: [`app/api/chat/route.ts`, lines 54–67](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/app/api/chat/route.ts#L54-L67).
- Gemini: [`app/api/chat/route.ts`, lines 84–101](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/app/api/chat/route.ts#L84-L101).
- Supabase: [`lib/assistant/server.ts`, lines 61–73](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/lib/assistant/server.ts#L61-L73).
- Resend: [`lib/assistant/server.ts`, lines 145–172](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/lib/assistant/server.ts#L145-L172).
- Configuration names (no values): [`.env.example`](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/.env.example).

The reviewed source reads credentials from server environment variables. This audit did not inspect secret values, Vercel environment targets or production runtime memory. Do not infer that secrets are correctly configured or valid solely from the source code.

### Request flow in plain terms

**Chat:** browser sends up to 12 conversation turns to `/api/chat`; the server validates, applies a rate limit, checks the identity policy, tries Groq then Gemini, and finally uses the local FAQ. A price guard and response sanitizer run before returning a reply. See [chat route lines 123–196](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/app/api/chat/route.ts#L123-L196).

**Lead:** browser sends a name, contact method, need and honeypot field to `/api/lead`; the server validates, applies a rate limit, attempts a Supabase insert and a Resend notification, and returns a WhatsApp fallback link. See [lead route lines 45–104](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/app/api/lead/route.ts#L45-L104).

## 3. Confirmed strengths

1. **Server-side credentials:** provider keys are read via `process.env`; `.env.example` says never to commit real values and never expose the Supabase service role key to the browser.
2. **Database table protection:** the migration enables RLS and revokes table permissions from `anon` and `authenticated` for both `leads` and `rate_limit_hits`. See [migration lines 20–33](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/supabase/migrations/20261030_assistant_leads.sql#L20-L33).
3. **Bounded provider calls:** Groq and Gemini have 12-second timeouts and bounded model output.
4. **Honest lead failure at the audited revision:** `app/api/lead/route.ts` calculates `delivered = saved || notified` and returns 503 if neither succeeded. See [lines 84–103](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/app/api/lead/route.ts#L84-L103).
5. **Real local integration tests:** Playwright starts the built Next.js server with `next start` and exercises HTTP routes. See [`playwright.config.ts`, lines 22–27](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/playwright.config.ts#L22-L27).
6. **Protected main branch:** GitHub branch metadata read on 13 December 2026 reports `main` as protected and a required `lint-typecheck-build` check enforced for non-admins. This does not establish every branch-rule setting or whether admins can bypass it; see #67 for the remaining owner review.

## 4. Findings and required action

Severity meanings: **Critical** = immediate compromise or loss; **High** = material security/reliability risk; **Medium** = important hardening or verification gap; **Low** = maintainability issue. A finding may be conditional when the relevant live setting is unavailable.

| ID | Severity | Finding | Evidence / required action |
|---|---|---|---|
| AUD-01 | High | Public request bodies have no explicit byte limit before parsing. | `readJson()` calls `request.json()` at [`lib/assistant/server.ts:19–26`](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/lib/assistant/server.ts#L19-L26). Enforce a streaming byte cap before JSON parsing; validate every turn, including assistant turns. |
| AUD-02 | High | Rate limiting fails open when its shared check errors. | Chat catches a limiter error and sets `limited = false` at [`app/api/chat/route.ts:148–153`](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/app/api/chat/route.ts#L148-L153); shared helper also returns false after an error at [`lib/assistant/server.ts:108–120`](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/lib/assistant/server.ts#L108-L120). Choose and test an explicit failure policy. |
| AUD-03 | Medium | Gemini key is included in a URL query parameter. | [`app/api/chat/route.ts:84–101`](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/app/api/chat/route.ts#L84-L101). Move it to `x-goog-api-key`; never log it. |
| AUD-04 | High | Supabase uses the legacy service-role key. | [`lib/assistant/server.ts:61–73`](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/lib/assistant/server.ts#L61-L73) and `.env.example`. Migrate safely to the new Supabase secret key and correct header semantics. |
| AUD-05 | Medium | Rate-limit fingerprint is a weak 32-bit non-cryptographic value, but the SQL comment claims salted SHA-256. | Actual algorithm: [`lib/assistant/server.ts:29–43`](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/lib/assistant/server.ts#L29-L43); inaccurate comment: [migration line 39](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/supabase/migrations/20261030_assistant_leads.sql#L38-L39). Use keyed HMAC if retaining IP-derived identifiers and update the comment in a forward migration. |
| AUD-06 | Medium / conditional | `prune_rate_limit_hits()` is `SECURITY DEFINER` without an explicit function EXECUTE revoke in the migration. | [migration lines 41–49](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/supabase/migrations/20261030_assistant_leads.sql#L41-L49). Add least-privilege grants in a forward migration and verify actual staging ACLs. Live production ACL was not inspected. |
| AUD-07 | Medium | A cleanup function exists, but no schedule is present in the reviewed repository. | [migration lines 41–49](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/supabase/migrations/20261030_assistant_leads.sql#L41-L49). Add a supported, monitored scheduled cleanup after confirming extension/plan permissions. |
| AUD-08 | High | Full provider integration and email receipt are not proven by CI. | CI has no production credentials; E2E tests use the local Next server. Stage real service tests safely and verify actual inbox delivery. |
| AUD-09 | Medium | CI uses Node 20 while the resolved `@axe-core/playwright@4.14.0` declares `node >=22.12.0`. | 5 December CI log emitted `EBADENGINE`; CI configured Node 20.20.2. Upgrade and verify the full stack on Vercel-supported Node 24 LTS. |
| AUD-10 | Medium | Workflow/dependency security scanning is incomplete in the audited CI workflow. | `.github/workflows/ci.yml` runs install, lint, typecheck, build, tests and Lighthouse, but no explicit dependency vulnerability scan or CodeQL workflow. Add security checks with clear triage; do not blindly auto-fix. |
| AUD-11 | High | Historical production evidence proves database receipt once, not current email delivery. | `docs/PRODUCTION_CHECK_2026-11-25.md` lines 21–27 records one synthetic row, `saved=true`, `notified=false`, and email alerts inactive. The 2 Dec smoke test used GET only. Re-run an owner-approved synthetic staging and then production flow. |
| AUD-12 | Medium | Lead retention is documented as manual, not enforced automatically. | `docs/LEAD_OPERATIONS.md` lines 3–9. Implement approved retention rules without deleting active customer records. |
| AUD-13 | Medium | Observability is basic structured console logging, without demonstrated request correlation, alert routing or SLOs. | [`lib/assistant/server.ts:175–180`](https://github.com/FahadIbrahim93/hopetheorylabs-site/blob/06a3f633d05ee8591b7db226ee5ec9ad08204f69/lib/assistant/server.ts#L175-L180). Add redacted correlation and actionable alerts; never log enquiry PII or secrets. |
| AUD-14 | Medium | Rollback is not demonstrated by the reviewed release evidence. | Document and rehearse the Vercel rollback and database migration recovery plan before declaring release readiness. |
| AUD-15 | Low | Stale/incorrect comments describe the helper as supporting Edge-style runtime and refer to the old root `api/` layout. | `lib/assistant/server.ts:1–5`; route files explicitly select Node. Correct comments when touching the relevant files. |

### Notes on findings

- The absence of visitor login is a product architecture fact, not a security defect by itself.
- The service-role key being powerful is expected; exposure to browser code or an untrusted client is not.
- The `SECURITY DEFINER` concern is based on migration source. Actual production ACLs must be queried before asserting anonymous execution is possible.
- Vercel request headers and firewall pricing/features must be confirmed against the actual deployment and plan; do not trust arbitrary client-supplied forwarding headers.
- The rate-limit HMAC change needs a coordinated transition because changing fingerprints invalidates existing rate-limit buckets. Do not change it without an expiry/rollout plan.

## 5. Test and production evidence

### CI on audited main commit

GitHub Actions run: [47556264245](https://github.com/FahadIbrahim93/hopetheorylabs-site/actions/runs/47556264245), commit `06a3f633d05ee8591b7db226ee5ec9ad08204f69`, 5 December 2026.

Recorded job evidence:

- `npm ci`, lint, typecheck, build, `npm test`, Lighthouse CI: successful.
- Playwright: 122 tests discovered, **97 passed and 25 skipped**.
- The workflow and job completed successfully.
- Lint emitted warnings (two findings, zero errors).
- npm emitted an engine warning because `@axe-core/playwright@4.14.0` requires Node >=22.12.0 while CI used Node 20.20.2.
- Deprecation warnings also appeared. They should be triaged, not hidden.

This is good CI evidence. It is not proof of real Groq/Gemini/Supabase/Resend production integrations.

### Production records available at audit time

- `docs/STATUS.md` records signed-out GET smoke checks on 2 December 2026; these establish page/API reachability and JSON health responses only.
- `docs/PRODUCTION_CHECK_2026-11-25.md` records a single synthetic production enquiry successfully persisted in Supabase and removed after checking. Email notification was inactive at that test.
- The recorded production SHA in `docs/STATUS.md` was `42d8575bb03423cf8a9b539c4f6e60e1ad9e9503` on 27 November. It is not evidence that the 5 December main commit was deployed.
- Re-check the Vercel dashboard before claiming the current commit is live.

### Repository governance

GitHub branch metadata read on 13 December reports `main` protected with required context `lint-typecheck-build` enforced for non-admins. The owner should still inspect admin bypass, required review, stale-approval and other rules as part of #67.

## 6. Scorecard

| Dimension | Baseline score | Reason |
|---|---:|---|
| Code quality | 7/10 | Small modules and clear route separation; some responsibilities/comments need cleanup |
| Readability | 7/10 | Mostly clear naming; inaccurate SQL hash documentation |
| Performance / scale | 5/10 | Provider timeouts exist; request bytes and distributed limiter require hardening |
| Security | 5/10 | Server-side secrets/RLS are good; public abuse controls and credential migration need work |
| Testing / reliability | 6/10 | Running Next.js E2E exists; external service and production delivery coverage incomplete |
| Architecture | 7/10 | Good fit for a marketing site; no visitor identity layer is intentionally present |
| Standards / idioms | 6/10 | Good TypeScript/fetch use; Node engine mismatch and credential migration |
| Team readiness | 7/10 | Good documentation and protected main; more agent coordination and security gates needed |
| Business alignment | 6/10 | WhatsApp fallback and honest error response; live notification path not verified |
| Operations / extras | 5/10 | Security headers and CI exist; monitoring, rollback and current release evidence incomplete |

**Overall baseline: 6.0/10.** Scores are judgement calls, not objective measurements. Do not raise them until the linked acceptance gates pass.

## 7. Immediate action map

- **Existing P0:** [#75 lead delivery](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/75).
- **Existing owner actions:** [#67 account and repository settings](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/67).
- **New P0:** [#104 provider credential migration](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/104), then [#103 public API hardening](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/103).
- **New P1:** [#105 database function permissions and cleanup](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/105), [#106 Node/CI/dependency security](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/106).
- **Existing release QA:** [#66 cross-device, accessibility and performance](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/66).
- **Existing launch umbrella:** [#90 evidence-backed 10/10 readiness](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/90).

See the [implementation sequence](10_OF_10_READINESS_PLAN.md) and [multi-agent ownership rules](AGENT_WORKFLOW.md).

## 8. What this audit did not establish

This audit did **not** inspect production secret values, send a new production enquiry, inspect live Supabase ACLs, confirm actual inbox delivery, run a new local build, inspect every historical Git blob, perform a penetration test, or complete manual screen-reader/real-device QA. These are explicit gaps, not implied passes.
