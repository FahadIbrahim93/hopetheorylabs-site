/**
 * Offline knowledge-base checks. Fails if the assistant can state a ৳ figure
 * that is not present in content/en.ts, or if packages diverge from pricing.tiers.
 */
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const tscPath = require.resolve("typescript/bin/tsc");

function fail(msg) {
  console.error("FAIL:", msg);
  process.exit(1);
}

function ok(msg) {
  console.log("ok:", msg);
}

const dir = mkdtempSync(join(tmpdir(), "htl-kb-"));
try {
  const files = [
    "content/en.ts",
    "content/types.ts",
    "lib/assistant/kb.ts",
  ];
  // Compile the knowledge base (and the content it reads) to CommonJS so the
  // routing rules can be exercised for real, not just grepped.
  const build = spawnSync(
    process.execPath,
    [tscPath, ...files, "--outDir", dir, "--rootDir", root, "--module", "commonjs", "--esModuleInterop", "--skipLibCheck", "--target", "ES2020", "--moduleResolution", "node"],
    { cwd: root, encoding: "utf8" },
  );
  if (build.status !== 0) {
    console.error(build.stdout || "");
    console.error(build.stderr || "");
    fail("could not compile lib/assistant/kb.ts for the routing checks");
  }
  // Prefer esbuild-like: use tsx/ts-node free path via next's tsc project
  const compile = spawnSync(
    process.execPath,
    [tscPath, "--noEmit", "-p", "tsconfig.json"],
    { cwd: root, encoding: "utf8" },
  );
  if (compile.status !== 0) {
    console.error(compile.stdout || "");
    console.error(compile.stderr || "");
    fail("TypeScript project does not compile");
  }
  ok("project typechecks");

  // Runtime via dynamic import after building kb through node --experimental
  // Fall back: read en.ts text for price figures and assert they appear in kb source.
  const en = require("fs").readFileSync(join(root, "content/en.ts"), "utf8");
  const kb = require("fs").readFileSync(join(root, "lib/assistant/kb.ts"), "utf8");
  const figures = [...en.matchAll(/৳[\d,]+/g)].map((m) => m[0]);
  if (figures.length < 3) fail("expected package prices in en.ts");
  ok(`found ${figures.length} ৳ figures in en.ts`);

  for (const name of ["Starter", "Counter", "Showroom"]) {
    if (!en.includes(name)) fail(`missing tier ${name}`);
  }
  ok("three packages named in en.ts");

  if (!kb.includes("pricing.tiers")) fail("kb must read pricing.tiers");
  if (!kb.includes("unknownPrice")) fail("kb must export unknownPrice");
  if (!kb.includes("matchFaq")) fail("kb must export matchFaq");
  ok("kb wires pricing.tiers and guards");

  // Offline fallback routing: price questions must get the published packages
  // (English and Bangla), even when they also mention a business type or scope.
  const kbModule = require(join(dir, "lib/assistant/kb.js"));
  const route = (q) => kbModule.matchFaq(q);
  const priceQuestions = [
    "How much for a small business website?",
    "What do you charge for a startup landing page?",
    "price for enterprise website",
    "How much does the Counter package cost?",
    "দাম কত?",
    "ওয়েবসাইট বানাতে কত টাকা লাগবে?",
    "এন্টারপ্রাইজ ওয়েবসাইটের খরচ কত?",
  ];
  for (const q of priceQuestions) {
    const { id, reply } = route(q);
    if (id !== "price") fail(`"${q}" routed to ${id}, expected price`);
    for (const figure of ["৳10,000", "৳25,000", "৳45,000"]) {
      if (!reply.includes(figure)) fail(`price reply for "${q}" is missing ${figure}`);
    }
  }
  ok(`${priceQuestions.length} price questions (English and Bangla) get the published packages`);

  const discoveryQuestions = [
    "What does forward-deployed mean?",
    "How does discovery work?",
    "Is this for enterprise teams?",
    "স্কোপ কীভাবে ঠিক হয়?",
    "ডিসকভারি কী?",
  ];
  for (const q of discoveryQuestions) {
    const { id } = route(q);
    if (id !== "discovery") fail(`"${q}" routed to ${id}, expected discovery`);
  }
  ok(`${discoveryQuestions.length} scoping questions get the discovery answer`);

  // The AI Audit is quoted per scope: its answers carry no ৳ figure, no
  // package ladder and no founding or introductory rate.
  const auditQuestions = ["What is the AI Audit?", "How much does the audit cost?", "অডিট কী?", "Do you offer an AI audit?"];
  for (const q of auditQuestions) {
    const { id, reply } = route(q);
    if (id !== "audit") fail(`"${q}" routed to ${id}, expected audit`);
    if (/৳|taka|\btk\b|bdt/i.test(reply)) fail(`audit reply for "${q}" carries a price`);
    if (/founding|introductory|special rate|discount/i.test(reply)) fail(`audit reply for "${q}" mentions a special rate`);
    if (!/discovery call|per scope|after discovery|কথা বলার পর/i.test(reply)) fail(`audit reply for "${q}" does not say it is quoted per scope`);
  }
  ok(`${auditQuestions.length} audit questions get the quoted-per-scope answer with no price`);

  const aiBlock = en.slice(en.indexOf("aiCards: ["), en.indexOf("  work: {"));
  if (!aiBlock || /৳/.test(aiBlock)) fail("the AI cards on the pricing page must carry no ৳ figure");
  ok("AI cards carry no price");

  if (/founding/i.test(en)) fail("content/en.ts still mentions a founding offer");
  if (/clients worldwide|worldwide/i.test(en)) fail("content/en.ts still says clients worldwide");
  ok("no founding offer and no worldwide claim in the site copy");

  // Issue #43: approved public identity is company-only. No personal founder
  // profile or audit-first gate may re-enter site copy or the assistant.
  for (const [label, value] of [
    ["site content", en],
    ["assistant response facts", kbModule.FACTS_LINES.join(" ")],
    ["assistant system prompt", kbModule.buildSystemPrompt()],
  ]) {
    if (/founded (?:by|and run by)|solo founder|founder-led|founder\\.name|about\\.founder/i.test(value)) {
      fail(`${label}: outdated personal founder or solo-founder claim`);
    }
  }
  ok("public copy and assistant avoid personal founder profiles");
  const servicesQuestion = route("What can your engineers build?");
  if (servicesQuestion.id !== "services" || !servicesQuestion.reply.includes("Custom software")) {
    fail("general engineering question must describe the software engineering offer");
  }
  const optionalAudit = route("Do I need an AI Audit?");
  if (optionalAudit.id !== "audit" || !/optional/i.test(optionalAudit.reply)) {
    fail("AI Audit must be described as optional");
  }
  const cards = en.slice(en.indexOf("aiCards: ["), en.indexOf("  work: {"));
  for (const name of ["Forward-deployed engineering", "Custom software", "AI integration", "Enterprise systems", "AI Audit"]) {
    if (!cards.includes(name)) fail(`missing engineering engagement card: ${name}`);
  }
  ok("engineering offers, optional audit and pricing cards are covered");

  const cases = [
    ["আমার WhatsApp অর্ডারগুলো গুছিয়ে দিতে পারবেন?", "order-automation", /প্যাকিং লিস্ট/],
    ["Can you turn WhatsApp orders into a packing list?", "order-automation", /packing list/],
    ["সঞ্চয় অ্যাপটা কী করে?", "product", /নিশ্চিত করতে পারছি না/],
    ["Is ServeAI available now?", "product", /can’t confirm/],
    ["Can I use VoiceBooks on Android?", "product", /can’t confirm/],
    ["২৫ হাজারের প্যাকেজে কী পাব?", "package-details", /ক্যাটালগ/],
    ["What does Counter include?", "package-details", /Cash on delivery/],
    ["What will I get with Showroom?", "package-details", /WooCommerce/],
    ["স্টার্টার প্যাকেজে কী কী পাব?", "package-details", /এক পাতায়/],
    ["ডোমেইন আর হোস্টিং আলাদা?", "hosting", /আলাদা/],
    ["Do you include hosting?", "hosting", /separate/],
    ["কীভাবে শুরু করব?", "process", /কাজের পরিধি/],
    ["ওয়েবসাইট বানাতে কতদিন লাগবে?", "process", /সময়/],
    ["Phone number please", "contact", /WhatsApp/],
    ["কোম্পানির মালিক কে?", "identity", /পরিচয় প্রকাশ করে না/],
    ["একেবারে অচেনা জিনিস", "handoff", /নিশ্চিত উত্তর/],
  ];
  for (const [question, expected, answer] of cases) {
    const result = route(question);
    if (result.id !== expected || !answer.test(result.reply)) fail(`${question}: not a useful ${expected} answer (got ${result.id})`);
  }
  if (!kbModule.unknownPrice("খরচ ৳১৫,০০০") || kbModule.unknownPrice("২৫,০০০ টাকা")) fail("Bangla-digit price guard");
  ok(`${cases.length} added realistic buyer prompts and Bangla-digit price guard`);

  console.log("check-assistant-kb: all passed");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
