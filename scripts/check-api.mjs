/**
 * Offline API handler smoke tests (no network, no keys).
 * Compiles handlers with the project and exercises scripted FAQ + validation.
 */
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import assert from "node:assert/strict";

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

const compile = spawnSync(process.execPath, [tscPath, "--noEmit", "-p", "tsconfig.json"], {
  cwd: root,
  encoding: "utf8",
});
if (compile.status !== 0) {
  console.error(compile.stdout || "");
  console.error(compile.stderr || "");
  fail("TypeScript project does not compile");
}
ok("project typechecks");

for (const path of ["app/api/chat/route.ts", "app/api/lead/route.ts", "lib/assistant/server.ts", "lib/assistant/kb.ts"]) {
  const src = readFileSync(join(root, path), "utf8");
  if (!src.includes("export")) fail(`${path} has no exports`);
  ok(`present ${path}`);
}

// Compile the real route and only its repository-owned imports in memory.
const loaded = new Map();
function loadSource(file) {
  if (loaded.has(file)) return loaded.get(file).exports;
  const compiled = { exports: {} };
  loaded.set(file, compiled);
  const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const localRequire = (specifier) => {
    const path = specifier.startsWith("@/") ? join(root, specifier.slice(2))
      : specifier.startsWith(".") ? join(dirname(file), specifier) : null;
    if (!path) throw new Error(`Unexpected import: ${specifier}`);
    return loadSource(path.endsWith(".ts") ? path : `${path}.ts`);
  };
  new Function("require", "module", "exports", outputText)(localRequire, compiled, compiled.exports);
  return compiled.exports;
}

const oldFetch = globalThis.fetch;
const oldEnv = process.env;
process.env = { GEMINI_API_KEY: "synthetic-test-key" };
const { POST } = loadSource(join(root, "app/api/chat/route.ts"));
let calls = 0;
let upstreamMode = "ok";
globalThis.fetch = async (url, init) => {
  calls++;
  assert.equal(url, "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent");
  assert.equal(init.headers["x-goog-api-key"], "synthetic-test-key");
  const body = JSON.parse(init.body);
  assert.ok(body.systemInstruction.parts[0].text.includes("Counter"));
  assert.ok(!JSON.stringify(body.contents).includes("sample@example.invalid"));
  assert.ok(!JSON.stringify(body.contents).includes("01700000000"));
  if (upstreamMode === "down") return new Response(null, { status: 429 });
  if (upstreamMode === "invented") return Response.json({ candidates: [{ content: { parts: [{ text: "প্যাকেজের দাম ৳১৫,০০০।" }] } }] });
  return Response.json({ candidates: [{ content: { parts: [{ thought: true, text: "never show this" }, { text: "হ্যাঁ, কাজটি নিয়ে কথা বলতে পারি।" }] } }] });
};
const ask = async (content) => {
  const response = await POST(new Request("http://localhost/api/chat", {
    method: "POST", body: JSON.stringify({ messages: [{ role: "user", content }] }),
  }));
  assert.equal(response.status, 200);
  return response.json();
};
try {
  const answer = await ask("বাংলায় বলো; sample@example.invalid ও 01700000000");
  assert.equal(answer.source, "gemini");
  assert.equal(answer.reply, "হ্যাঁ, কাজটি নিয়ে কথা বলতে পারি।");
  assert.equal(calls, 1);
  assert.equal((await ask("কোম্পানির প্রতিষ্ঠাতা কে?")).source, "policy:identity");
  assert.equal(calls, 1);
  upstreamMode = "down";
  const fallback = await ask("২৫ হাজারের প্যাকেজে কী পাব?");
  assert.equal(fallback.source, "faq:package-details");
  assert.match(fallback.reply, /ক্যাটালগ/);
  upstreamMode = "invented";
  assert.equal((await ask("প্যাকেজের দাম কত?")).source, "guard");
  delete process.env.GEMINI_API_KEY;
  assert.equal((await ask("WhatsApp অর্ডার গুছানো যাবে?")).source, "faq:order-automation");
  assert.equal(calls, 3);
  ok("actual chat POST: Gemini header, redaction, outage, no key, identity and price guard");
} finally {
  globalThis.fetch = oldFetch;
  process.env = oldEnv;
}

const lead = readFileSync(join(root, "app/api/lead/route.ts"), "utf8");
if (!lead.includes("EMAIL") || !lead.includes("PHONE") || !lead.includes("honeypot")) {
  fail("lead handler missing validation/honeypot");
}
ok("lead validation");

console.log("check-api: all passed");
