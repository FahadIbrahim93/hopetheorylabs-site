# Site assistant

Floating assistant on every page. Answers only from approved site copy, explains forward-deployed engineering, custom software, AI integration, enterprise systems, optional AI Audits and published website packages, and captures enquiries to WhatsApp / email / Supabase. It does not disclose founder or team identities.

Free tiers only. Gemini is the primary answer provider. When unavailable, the same Bangla/English FAQ handles both server fallback and browser network failures. Use only approved public facts.

## Code map

| Path | Role |
| --- | --- |
| `components/assistant/AssistantLauncher.tsx` | Gold bubble; only first-load JS for the feature |
| `components/assistant/AssistantPanel.tsx` | Panel chunk (lazy) |
| `components/assistant/assistant.css` | Bubble + panel styles (site tokens) |
| `lib/assistant/kb.ts` | Facts from `content/en.ts`, FAQ matcher, price guard |
| `lib/assistant/server.ts` | Rate limit, Supabase, Resend via `fetch` |
| `app/api/chat/route.ts` | Bundled Next.js GET health and POST chat; Gemini → bilingual FAQ |
| `app/api/lead/route.ts` | Bundled Next.js GET health and POST lead persistence/email |
| `supabase/migrations/20261030_assistant_leads.sql` | `leads` + `rate_limit_hits` |

## Behaviour

- Prices only from `pricing.tiers` and payment in `content/en.ts`; never invent bespoke fees or require an AI Audit before another service
- Unknown ৳ figures replaced with WhatsApp handoff
- Bangla script and common Banglish phrases select Bangla chat replies. Lead-form handling is unchanged.
- Contact step validates email or phone before advancing
- Rate limit: 20 chats / 5 leads per 10 minutes per hashed IP (soft shared counter when Supabase is set)

## Gemini setup and verification

- Google Gemini Developer API model: `gemini-3.1-flash-lite` by default. Verify free-tier access on the company-owned key. Use optional server-only `GEMINI_MODEL` for a deliberate model change.
- Store `GEMINI_API_KEY` as a sensitive **Preview** variable on the approved project. Never use a public prefix, enable billing, or paste the value into a chat, issue, or test fixture. The server sends the key in the provider header, not in a URL.
- The chat notice directs users not to paste sensitive information. The server additionally removes common email and Bangladeshi mobile-number patterns before calling the provider; that is not a full data-loss-prevention filter. Never include enquiry records, private documents, credentials, or customer data. The separate enquiry flow does not go to Gemini.
- On protected preview, test the approved company facts and fallback behaviour with synthetic questions. A healthy GET does not prove inference. A successful model test must show POST `source: "gemini"` and a correct, localized answer. Incorrect or unsupported prices, team details, or product promises are blockers. Run an outage/no-key check separately; the offline suite stubs these conditions.
- After approval and a verified preview, configure the corresponding Production variable, deploy the reviewed revision, and repeat a small synthetic chat check. Keep production lead submissions outside this test.

## Deployment note

Next.js now runs as a hybrid App Router deployment (not `output: "export"`). Static marketing pages are prerendered and `app/api/*/route.ts` handlers run as Vercel Functions with Node.js. This fixes the confirmed legacy root `api/*.ts` ESM-vs-CommonJS runtime error.

Run `npm run build && npm run start -- -p 3100` locally, then GET both `/api/chat` and `/api/lead` to validate their JSON health responses. CI Playwright tests those endpoints without external API keys. Production must still be checked independently after an approved merge.

No secret values belong in this document. Missing storage/email configuration must produce honest failure states and a usable WhatsApp fallback.

## Checks

```bash
npm run lint && npm run typecheck && npm run build && npm test
```

JS first-load: report measured weight honestly (~launcher only until bubble is used). Do not claim under 120 KB if measured higher.
