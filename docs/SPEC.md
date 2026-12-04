# Hope Theory Labs — Canonical Website Specification

**Design source:** the approved standalone HTML concept (25 October 2026). This document supersedes older layout notes where they conflict. The site is built as **Next.js components + R3F**, not as the original inline HTML page.

## Goal

One responsive, accessible marketing site. Do not iframe the source HTML. Copy, sections and the WebGL behaviour match the reference page.

## Stack and implementation constraints

- Next.js App Router, TypeScript, Tailwind CSS v4, Three.js with React Three Fiber, prerendered marketing pages and Node API routes, Vercel.
- Copy in `content/en.ts`.
- Fonts via `next/font/google`: Instrument Sans and Newsreader (mono labels use the system monospace stack).
- No analytics, cookies, tracking, fake metrics or testimonials.
- **WebGL:** npm `three` + `@react-three/fiber`, shaders ported from the complete inline script in the supplied HTML (particle morph, fresnel core, rings, flow edges/dots, burst, drag-rotate, stars). No CDN scripts.
- One fixed canvas (`components/experience/`). Scroll → damped `pp` → morph and HUD. Copy in single column; scene group offset matches HTML (`gx0` / mobile `gy0`). No scroll hijacking.
- Progressive enhancement: SVG `IntelligenceCore` + `LabsBackground` when WebGL unavailable (`detectWebGL`, shader error, context loss, `?experience=fallback`).
- Reduced motion: `frameloop="demand"`, burst/drag/intro/cursor disabled or static.
- Quality tiers: 18000 / 9000 / 6000 particles; `?experience=low|mid|high` for QA.
- Security headers via `vercel.json` (from main): CSP, HSTS, etc.

## Visual system

- Palette and typography as in `docs/BRAND.md`.
- Hero (FDE-led heading, 23 November 2026; Option A supporting line merged in [#95](https://github.com/FahadIbrahim93/hopetheorylabs-site/pull/95)): eyebrow “Forward-deployed engineering (FDE) · Dhaka, Bangladesh”, H1 “Find where AI pays off. / Then we build it with you.” The supporting line describes designing, building and integrating AI and software for startups, growing businesses and larger organisations; forward-deployed engineers working alongside the client team on real workflows; and an optional AI Audit when the starting point is unclear. The merged copy is the implementation reference; use [QA_RESULTS.md](QA_RESULTS.md) for dated live verification. Primary CTA “Discuss a project” opens a project-prefilled WhatsApp message; secondary CTA “Explore our work” leads to the work section. Keep the original white/brass headline styling and immersive experience. Do not imply every client must buy an audit. No tagline, invented proof or “first in Bangladesh” claim. Copy source: `content/en.ts`.
- Eight flow sources: **Productivity, CRM, Databases, Files, Apps, APIs, Systems, People** with captions in `hero.coreNodeDetails` (kinds of data, not client integrations).
- Intro overlay (brand + line), grain + vignette, custom cursor (mouse only), magnetic hero CTA, header blur on scroll.
- HUD states: **Scattered → Structured → Alive** (not the old per-section IO labels in WebGL mode).

## Page sequence

Header (Services · Approach · Work · About · Contact + “Discuss a project”; root-relative links so they work from every route), hero, Stage I/II as an **optional** maturity path (never a gate before AI or forward-deployed work), living flow (centred heading + three pills), how we work (five steps: Discover, Scope, Prototype, Deploy, Improve + live description), services (six, in order: forward-deployed engineering, custom web/mobile software, AI integration and automation, enterprise systems and data as core services, followed by an optional AI Audit and managed engineering; the published Starter, Counter and Showroom website packages follow as a separate, secondary product, with payment terms and add-ons), work (Rollers Republic **Concept**), about (company engineering approach, without personal founder identities), contact + ticker, footer (Pricing lives here, not in the primary nav), floating WhatsApp.

`/services` explains each pillar as problem → what we deliver → who it fits → how we engage, then lists the published website packages in full. Custom work is “quoted after discovery”; no invented fees or ranges.

`/pricing` presents the four core engineering offers and optional AI Audit, all quoted per scope, and links once to website packages on `/services`.

## Functional behaviour

- Native anchor navigation; smooth scroll when motion allowed.
- How-it-works: step buttons update copy and trigger a centre **burst** in the scene (when motion allowed).
- Flow section: eight `.flow-node` labels (focusable when flow active) show captions; monogram **H** at core.
- Contact form → prefilled WhatsApp URL only.
- Floating WhatsApp hidden when Contact is in view.

## Accessibility

- Flow labels: `tabIndex` 0 only when `uF > 0.6`; captions `aria-live="polite"`.
- Decorative: canvas layer, intro, cursor, HUD (`aria-hidden`).
- Skip link, focus rings, 44px targets.

## Release gates

`npm run lint`, `typecheck`, `build`; preview QA including mobile Lighthouse, keyboard, reduced motion, fallback; merge only after review. Production promotion requires explicit repository-owner approval.
