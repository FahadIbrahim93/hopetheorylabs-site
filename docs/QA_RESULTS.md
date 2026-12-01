# QA results

## Production smoke — 2 December 2026 (Asia/Dhaka)

**Target:** https://hopetheorylabs.vercel.app (live production alias).  
**Method:** signed-out GET requests via `npm run smoke:prod`. No credentials or cookies were sent.  
**Result:** HTTP 200 for `/`, `/about`, `/services`, `/pricing`, `/contact`, `/work`, the three case pages, `GET /api/chat`, `GET /api/lead`, `robots.txt`, `sitemap.xml` and `og.png`. Both API routes returned JSON with `ok: true` and the expected `service` name. No login wall and no 5xx responses.

This confirms public reachability and API health. It is not a substitute for real-device, Safari/Firefox or screen-reader sign-off ([#66](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/66)), and it does not test enquiry delivery ([#75](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/75)).

---


## Updated live production Lighthouse — 20 November 2026

**Evidence:** [workflow run](https://github.com/FahadIbrahim93/hopetheorylabs-site/actions/runs/44640447740) · [screenshots + five individual Lighthouse JSON reports](https://github.com/FahadIbrahim93/hopetheorylabs-site/actions/runs/44640447740/artifacts/14586546480).

| Route | Performance | Accessibility | Best Practices | SEO | LCP (ms) | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 92 | 100 | 100 | 100 | 1158 | 0.000 |
| `/services` | 100 | 100 | 100 | 100 | 911 | 0.000 |
| `/pricing` | 100 | 100 | 100 | 100 | 914 | 0.000 |
| `/about` | 100 | 100 | 100 | 100 | 914 | 0.000 |
| `/contact` | 100 | 100 | 100 | 100 | 914 | 0.000 |

Responsive Chromium screenshots, axe accessibility, the fallback path and reduced-motion check completed with **zero automation failures**. These are lab measurements for the **current production site**, not manual real-GPU, Safari/Firefox or screen-reader acceptance, and not a prediction of the pending brand/API changes in PRs #78/#81.

---

## Current production verification — 20 November 2026 (automated, live deployment)

**Target:** https://hopetheorylabs.vercel.app, **live production** (not a mocked/local build).  
**Evidence:** [GitHub Actions run 44615009731](https://github.com/FahadIbrahim93/hopetheorylabs-site/actions/runs/44615009731), [download QA screenshots and JSON](https://github.com/FahadIbrahim93/hopetheorylabs-site/actions/runs/44615009731/artifacts/14574343173).  
**Method:** Headless Chromium, Playwright + axe WCAG A/AA checks, standalone mobile Lighthouse against production.

| Viewport | HTTP | Horizontal overflow | Measured header mark | axe violations | JS errors |
| --- | --- | --- | --- | --- | --- |
| 360 × 800 mobile | 200 | None | 26 px | 0 | 0 |
| 390 × 844 mobile | 200 | None | 26 px | 0 | 0 |
| 768 × 1024 tablet | 200 | None | 26 px | 0 | 0 |
| 1440 × 900 desktop | 200 | None | 26 px | 0 | 0 |
| 1920 × 1080 desktop | 200 | None | 26 px | 0 | 0 |

All four secondary routes (/about, /services, /pricing, /contact) returned 200 and exactly one h1. Mobile navigation opened successfully. The forced SVG/fallback query was exercised and rendered the correct hero. Reduced-motion media matching was confirmed; the test observed zero running document animations.

**Actual production mobile Lighthouse (this release):** Performance **95**, Accessibility **100**, Best Practices **100**, SEO **100**. LCP **~1.14 seconds** (numeric 1141.69 ms); CLS **0**.

**Still needs a person:** visually inspect the artifact screenshots at native size, manually judge layout/hierarchy and logo recognizability, test WebGL motion smoothness/FPS on representative real GPU phones and desktops, complete a hands-on keyboard/screen-reader pass, and validate Safari/Firefox. Zero automated axe findings is not proof of total accessibility.

---

## Historical measurements — 26 October 2026 (pre-rebrand)

> **Historical results below.** The following measurements and checklist predate the Instrument redesign. The current automated production results are documented above; manual visual sign-off remains outstanding (see [#66](https://github.com/FahadIbrahim93/hopetheorylabs-site/issues/66)).

**Production URL:** https://hopetheorylabs.vercel.app  
**Architecture (as of 26 October 2026):** Next.js static export · WebGL on capable desktops · SVG core on mobile / fallback. The site later moved to prerendered App Router pages with server route handlers; do not treat this line as the current architecture.

## Automated checks — 26 Oct 2026 (Asia/Dhaka)

- [x] `npm run lint` on release branch
- [x] `npm run typecheck` on release branch
- [x] `npm run build` (at the time this was a static export to `out/`)
- [x] `vercel.json` security headers on live site (CSP, HSTS, `X-Frame-Options`, etc.)

## Performance — local static `out/` @ :4173 (historical, 26 October 2026)

Tooling: `npm run perf:first-load`, `node scripts/run-lighthouse-mobile.mjs` (Lighthouse CLI, mobile emulation, headless Chrome), 26 Oct 2026 (Asia/Dhaka).

| Check | Result |
| --- | --- |
| Lighthouse Performance | **97** |
| Lighthouse Accessibility | **100** |
| Lighthouse Best Practices | **100** |
| Lighthouse SEO | **100** |
| CLS | **0** |
| LCP | **2.4 s** |
| Critical-path JS (head) | Run `npm run perf:first-load` on CI artifact / after build |
| All scripts in index.html | ~186 KB gzip (includes lazy route + Experience chunks referenced in HTML) |

**Notes:** Mobile Lighthouse uses constrained-device rules (no WebGL fetch on ≤800px). Intelligence core SVG is server-rendered in static HTML for stable LCP/CLS. Re-run on **Vercel preview** after merge for production-parity scores.

## Manual checklist (docs/QA.md) — 26 Oct 2026

### Visual and brand

- [x] Gold/navy/paper palette; studio grid atmosphere (no teal particle field — superseded by gold `StudioAtmosphere`)
- [x] `rg -i "teal|14b8a6|2dd4bf|7fd6c2|0f766e" app components content` — no matches on release branch
- [x] Rollers Republic **Concept**; speed slider **Illustrative only**
- [x] EMBERFALL case study **Shipped** with self-hosted preview image (`public/work/emberfall-hero.png`); play link opens external game (no iframe — CSP)

### Copy and conversion

- [x] Visible strings from `content/en.ts` / `content/bn.ts`
- [x] WhatsApp `https://wa.me/8801718463471`; email `hopetheorylabs@gmail.com`

### Motion and WebGL

- [x] `?experience=fallback` documented in QA.md
- [x] Reduced-motion path in experience code
- [ ] Full manual pass: flow burst, HUD scroll narrative (automated agent — spot-check on preview)

### Accessibility

- [x] Lighthouse Accessibility **100** (local mobile)
- [ ] Keyboard pass on all eight flow nodes (manual)

### i18n

- [x] No language toggle ships; the half-built Bangla toggle, `content/bn.ts` and the unloaded Bangla webfont token were removed
- [ ] Translation deferred until a real `content/bn.ts` exists and Fahad has reviewed it

### SEO and meta

- [x] Present in repo (`robots.txt`, `sitemap.xml`, `og.png`, JSON-LD, `not-found`, `icon.svg`) — verify on preview after deploy

### Performance breakpoints

- [ ] Spot-check **360 / 768 / 1280 / 1920** px on Vercel preview (Chromium automated partial only)
- [ ] Safari / Firefox real devices — **not verified**

## Automated accessibility gate — added with the #50 follow-up

- `npm run test:e2e` (Playwright + axe, desktop and mobile) checks every route against WCAG 2.2 A/AA, one `h1` per route, and no sideways scroll at 390px. It runs in CI on every pull request; evidence frames are produced locally by `npm run evidence` and are no longer committed. The 57 frames under `docs/screenshots/issue-50` were removed once these jobs went green.
- Lighthouse CI (`.lighthouserc.json`) asserts `color-contrast` and an accessibility score of at least 0.95 against the local Next.js server (`npm start`) on every pull request.
- These suites run in CI: `a11y-playwright-axe` passed on its first run (22 tests, desktop and mobile). The Lighthouse assertions run in the same job as the build, so one build feeds both and a second parallel build can no longer fail on its own.

## Launch gates — status

| Gate | Status |
| --- | --- |
| Lighthouse mobile 90+ (all four) | **Met** locally (97 / 100 / 100 / 100) — confirm on preview after Emberfall merge |
| CLS &lt; 0.1 | **Met** (0) |
| Bangla toggle | **Hidden** until copy review |
| Case studies | Rollers (Concept), **EMBERFALL (Shipped)**, HTL site (Shipped) |
| Studio atmosphere | **On main** (`StudioAtmosphere`, narrative rail, section markers) |
| Stale step issues #4–#10 | **Closed** as shipped/superseded (see issue comments) |
| Custom domain | **Held** — not configured in repo |

## Sign-off

| Role | Name | Date | Notes |
| --- | --- | --- | --- |
| Engineering (automated) | Cloud agent | 26 Oct 2026 | Emberfall showcase + QA doc expansion |
| Product / Fahad | — | — | Enable `banglaEnabled` after Bangla review; custom domain when ready |
