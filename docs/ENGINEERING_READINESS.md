# Engineering readiness documentation

This is the maintained starting point for the engineering hardening programme created from the 13 December 2026 audit.

## Read in this order

1. [Engineering audit — 13 December 2026](ENGINEERING_AUDIT_2026-12-13.md): what was inspected, what is proven, exact source references, baseline scores and verification gaps.
2. [10/10 readiness plan](10_OF_10_READINESS_PLAN.md): the staged implementation sequence, issue map, exit gates, metrics and owner-only decisions.
3. [Multi-agent workflow](AGENT_WORKFLOW.md): how multiple coding agents claim issues, avoid overlapping files, create separate branches and provide evidence.
4. [Project status](STATUS.md): dated production evidence and known live gaps.
5. [Roadmap](ROADMAP.md): current ordered work.
6. [Agent guide](../AGENTS.md): repository entry point and hard constraints.

## GitHub work tracking

Existing work (do not duplicate):
- [#90 — launch-readiness umbrella](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/90)
- [#75 — lead delivery](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/75)
- [#67 — owner-only account/repository checks](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/67)
- [#66 — cross-device and accessibility QA](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/66)

New focused issues:
- [#104 — provider credentials and Supabase key migration](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/104)
- [#103 — public API validation and abuse protection](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/103)
- [#105 — database function permissions and cleanup](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/105)
- [#106 — Node LTS, CI and dependency security](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/106)
- [#110 — durable lead notification state, retries and delivery verification](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/110)

## Evidence policy

- Audit evidence is pinned to commit `06a3f633d05ee8591b7db226ee5ec9ad08204f69`; paths and line numbers refer to that revision.
- This is not a certification or a claim that the live production deployment runs that exact SHA.
- Re-check code, open PRs, provider documentation, account plans and production settings before implementation.
- A task is complete only when its acceptance criteria have actual evidence attached to its GitHub issue or PR.
