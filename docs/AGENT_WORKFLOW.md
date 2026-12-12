# Multi-agent engineering workflow

> **Goal:** let multiple coding agents work on Hope Theory Labs without overwriting, duplicating or destabilizing each other's work.
>
> Read this document after `AGENTS.md`, `docs/STATUS.md`, `docs/ROADMAP.md`, and the relevant SPEC/brand rules.
> Programme: [10/10 readiness plan](10_OF_10_READINESS_PLAN.md).
> Audit baseline: [13 December engineering audit](ENGINEERING_AUDIT_2026-12-13.md).

## 1. Golden rules

1. **One issue = one implementation branch = one focused PR.**
2. Never work directly on `main`; it is protected and deploys to production after merge.
3. Never modify another agent's branch or force-push/rebase a shared branch.
4. Before coding, inspect the live issue, current `main`, all open PRs and their changed-file lists.
5. Claim the issue in its conversation before starting. Include agent identity, branch name, expected files and a brief task plan.
6. If another open PR changes any of your planned files, stop and coordinate. Do not race it.
7. Prefer one focused PR, not a large "cleanup everything" PR. Avoid stacked PRs unless the dependency cannot reasonably be merged first; if stacking is necessary, document the base branch and merge order.
8. Do not mark work complete until tests have run and evidence is linked.
9. Never merge, deploy, change account settings, rotate secrets, touch production data or spend money without Fahad's direct approval.
10. If the code and docs disagree, trust the current code for what runs, check the governing `docs/SPEC.md` for intended product behavior, and record the discrepancy in your PR. Never silently choose.

## 2. Start-of-task checklist

Every agent must:

- [ ] Read `AGENTS.md` and current `docs/STATUS.md`.
- [ ] Read `docs/ROADMAP.md` and this workflow.
- [ ] Read `docs/SPEC.md`, `docs/BRAND.md`, `docs/DESIGN_RULES.md` as relevant.
- [ ] Open the assigned issue and inspect its latest comments/acceptance criteria.
- [ ] Fetch latest `main` and note the exact SHA.
- [ ] List current open PRs and their changed-file lists.
- [ ] Check whether another agent already claimed the issue.
- [ ] Check whether any open PR touches the same files or dependency.
- [ ] Comment with the intended file ownership and branch before coding.
- [ ] If conflict or unclear scope exists, stop and ask the issue owner; do not improvise.

### Claim comment format

Use a brief issue comment such as:

```text
Claiming #<issue> for implementation.
Agent: <agent/tool identity>
Branch: issue-<number>
Planned files: <explicit path list>
Dependencies/conflicts checked: <PR numbers or "none">
I will not modify main, another agent's branch, account settings or production.
```

If two agents claim the same issue, only one proceeds. The other selects a different unclaimed issue or waits for owner direction.

## 3. Branch and pull request rules

- Branch from the latest `main`: `issue-<number>` (the existing repository convention).
- Use a separate worktree/checkout for each agent when using a shared development machine.
- Keep commits small and descriptive.
- Before pushing, fetch `main`. If `main` advanced, rebase your **own, unshared** branch or merge main according to repository policy. Never rewrite a branch another agent is using.
- Run the checks required by `AGENTS.md` and the issue. For backend changes, run actual HTTP tests against the built/running Next app. For external integrations, use the isolated staging project and actual test credentials.
- Open one PR with `Closes #<number>` or `Refs #<number>` as appropriate.
- Complete `.github/pull_request_template.md`. Include actual commands, outputs, CI link, changed files, manual tests, known gaps and what was not tested.
- Request review; do not self-merge.
- A passing preview or CI is not permission to merge or deploy.
- After merge, remove only your own merged branch if no unique work remains. Never delete an unmerged/other agent branch.

## 4. File ownership / collision map

This map reflects the 13 December 2026 audit and the PRs that were open at that time. It is a warning, not a permanent lock list. Re-check live GitHub before each task.

| Workstream | Main file ownership | Must coordinate with |
|---|---|---|
| Existing draft #98 — Gemini assistant | `app/api/chat/route.ts`, `.env.example`, `AGENTS.md`, `docs/ASSISTANT.md`, `lib/assistant/kb.ts`, related scripts/content | #104, #103 and any chat/assistant task |
| Existing draft #99 — preset-only demo | `app/api/preset-demo/**`, `app/preset-demo/**`, `lib/assistant/preset-demo.mjs`, `package.json`, `vercel.json`, demo docs/scripts | Any package/deploy config task; keep isolated/default-off |
| Existing PR #97 — hero visuals | `components/LabsBackground.tsx`, `components/experience/scene/**` | Visual/WebGL tasks only |
| Existing #75 — lead reliability | `components/assistant/AssistantPanel.tsx`, `app/api/lead/route.ts`, `lib/assistant/server.ts`, lead tests/docs | #104 and #103 (shared server helper) |
| #104 — provider credential migration | `app/api/chat/route.ts`, `lib/assistant/server.ts`, `.env.example`, assistant docs | PR #98 and #75 |
| #103 — public API hardening | `app/api/chat/route.ts`, `app/api/lead/route.ts`, `lib/assistant/server.ts`, API tests | #75 and #104; implement after the API flows stabilize |
| #105 — SQL and cron | new forward-only SQL migrations and database runbook/tests | #67 owner permissions and #103 rate-key change; avoid app route files |
| #106 — CI/runtime/security scanning | `.github/workflows/**`, runtime pin/config, package engine metadata, security scan config | PR #99/package.json and any concurrent CI change |
| #110 — lead notification outbox/retries | new lead notification migration/table, private worker or scheduler, Resend webhook route, lead operations docs/tests | #75 must land first; coordinate schema/scheduler with #105 and owner settings #67; also wait for #104/#103 if editing `lib/assistant/server.ts` |
| #66 — manual QA | QA scripts, screenshots, QA result docs | latest visual/assistant PRs; test the final merged release candidate |
| #67 — owner actions | Vercel/GitHub/Supabase/Resend project settings and production secrets | Fahad only; agents prepare steps, owner applies them |

### Sequential and parallel lanes

**Do not run concurrently on the same source files:**

`PR #98 decision → #75 database-first lead flow → #104 credential migration → #103 API hardening → #110 notification outbox/retries`

This is the conservative order because the chat and server helpers are shared. The exact order may be adjusted by Fahad after reviewing the PR diffs, but file ownership must remain explicit.

**Potentially parallel after conflict check:**

- #105 database migration work can be prepared on a separate branch from #106 CI changes.
- #110 must wait for #75's database-first contract and coordinate with #105's scheduler/function permissions; do not build a second cron/scheduler before reviewing #105.
- #87 brand collateral audit is separate from backend work.
- #66 final manual QA should run against the chosen release candidate, not a moving set of concurrent PRs.
- #76 Workflow Lab should not distract from P0 enquiry/security blockers.

## 5. Testing rules — never overstate verification

### Real running application

- Playwright should start the built application with `next start` or use an explicitly documented isolated staging deployment.
- API tests must send HTTP requests through the real Next.js route handlers.
- Do not substitute source-text matching for behavior tests.
- Do not mock the route handler or application code when claiming an integration test.

### External services

- Use a dedicated test Supabase project/database, Resend test destination and provider test credentials.
- Real staging tests must call actual service APIs and record only safe pass/fail evidence, timestamps and provider IDs where non-sensitive.
- Controlled failure injection may simulate network/provider failures at the adapter boundary, but label those tests as fault-injection tests. They do not prove the provider itself works.
- UI tests may intercept a route to verify display states. Label them UI contract tests, never backend/provider integration tests.
- CI must not contain production API keys or send real customer messages.
- Production POSTs are prohibited unless Fahad explicitly approves a tightly scoped synthetic test.

### Evidence required in each PR

- Commit SHA and changed-file list.
- Exact test commands run and results.
- Test count: passed, failed and skipped.
- CI workflow URL.
- If UI: preview URL, device widths, browser list, screenshots and accessibility results.
- If database: migration applied in staging, grants/RLS/function ACL verification, cleanup test and backup/restore note.
- If provider: actual staging provider call and safe evidence of its response/receipt.
- Explicit list of things not verified.
- No "all done", "fully secure" or "10/10" claims based only on successful build.

## 6. Security and privacy rules

- Never commit `.env.local`, secrets, access tokens, service-role/secret keys or actual customer enquiries.
- Never paste secret values into GitHub issue comments, PRs, chat, screenshots or logs.
- Use variable names only in docs and issue text.
- Do not log names, phone numbers, email addresses, message bodies, auth headers or full URLs containing credentials.
- Do not copy live leads into fixtures or screenshots; use fabricated synthetic data in an isolated test environment.
- Do not enable analytics, cookies, CAPTCHA, a paid tool or a new external script without owner approval and privacy review.
- Do not rewrite Git history or remove historical artifacts without a separate owner-approved review.
- Preserve public company identity/pricing rules and all requirements in `docs/SPEC.md`.

## 7. Scope discipline

Reject these patterns:

- A broad refactor bundled with an unrelated security fix.
- Adding a framework or service without a measured requirement.
- Hardcoded mock responses used as if they were production data.
- Unused feature flags, placeholder modules, dead code or TODOs in completed scope.
- Defensive branches for impossible states that make the code harder to follow without reducing a real risk.
- CI steps that only print success without executing the behavior they claim to test.
- Updating another agent's branch or resolving conflicts by discarding their changes.

A completed PR should be the smallest change that fully meets the issue's acceptance criteria.

## 8. Owner decision points

Fahad is the final approver for production and business risk. Agents must escalate decisions about:

- Whether/when to deploy Gemini to production, including hosting terms and provider data-handling terms.
- Whether any new paid plan/service is acceptable.
- Secret rotation and account ownership.
- Production data or real test enquiries.
- Retention/deletion policy changes.
- Branch protection, admin bypass and GitHub security settings.
- Public content, prices, identities, client examples and collateral.
- Merge/deployment approval.

## 9. When you finish

- [ ] PR is linked to exactly one focused issue.
- [ ] Acceptance criteria have evidence.
- [ ] Required tests pass and skips are explained.
- [ ] No unrelated agent files were touched.
- [ ] No secrets or PII appear in diff or artifacts.
- [ ] Docs and runbooks reflect actual implemented behavior.
- [ ] The issue is updated with PR/verification links.
- [ ] PR awaits owner/reviewer approval; agent has not merged it.
