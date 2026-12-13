# Isolated preset-only Gemini demo

- Default is off: both `/preset-demo` and `POST /api/preset-demo` are unavailable without `GEMINI_PRESET_DEMO_ENABLED=1`.
- Protected local or test uses may optionally set a separate server-only `GEMINI_PRESET_DEMO_API_KEY`. No key is needed for the prepared bilingual answers. Do not copy keys from other environments.
- Only an exact pair of pre-approved preset ID and language is accepted. Questions and approved facts are constructed from the server catalog. The page has no text box, no lead submission, no personal information, and no connection to the current assistant.
- Run `node scripts/check-preset-demo.mjs` with no credentials. The provider is mocked and nothing is sent.
- This is not a public release. Before enabling anywhere public, confirm commercial hosting permission, allowed Gemini regions, translation/answer QA, and shared rate/quota limits. The short per-process cache is not a distributed or regional quota control. The exact draft branch is excluded from Vercel Git deployments.
