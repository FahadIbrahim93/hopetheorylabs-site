/**
 * No-cookie, read-only production reachability smoke test.
 * Run with Node.js 20 or later from any network.
 *
 *   npm run smoke:prod
 *   npm run smoke:prod -- https://example.vercel.app
 *   SMOKE_BASE_URL=https://example.vercel.app npm run smoke:prod
 */
import { appendFileSync } from "node:fs";

function resolveOrigin() {
  const fromArg = process.argv.slice(2).find((value) => !value.startsWith("-"));
  const raw = fromArg || process.env.SMOKE_BASE_URL || process.env.BASE_URL || "https://hopetheorylabs.vercel.app";
  return String(raw).trim().replace(/\/$/, "");
}

const origin = resolveOrigin();
const entries = [
  { path: "/", expect: "html" },
  { path: "/about", expect: "html" },
  { path: "/services", expect: "html" },
  { path: "/pricing", expect: "html" },
  { path: "/contact", expect: "html" },
  { path: "/work", expect: "html" },
  { path: "/work/shonchoy", expect: "html" },
  { path: "/work/rollers-republic", expect: "html" },
  { path: "/work/emberfall", expect: "html" },
  { path: "/work/hope-theory-labs-site", expect: "html" },
  { path: "/api/chat", expect: "chat" },
  { path: "/api/lead", expect: "lead" },
  { path: "/robots.txt", expect: "robots" },
  { path: "/sitemap.xml", expect: "sitemap" },
  { path: "/og.png", expect: "image" },
];

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47];
const result = [];

for (const { path, expect } of entries) {
  try {
    const accept =
      expect === "html" ? "text/html" :
      expect === "image" ? "image/png" :
      expect === "sitemap" ? "application/xml,text/xml,application/xml+xml" :
      expect === "robots" ? "text/plain" :
      "application/json";
    const resp = await fetch(origin + path, {
      method: "GET",
      redirect: "manual",
      headers: { "user-agent": "HopeTheoryLabs-readonly-CI-preflight/1.0", accept },
      signal: AbortSignal.timeout(18000),
    });
    const contentType = resp.headers.get("content-type") || "";
    const buffer = Buffer.from(await resp.arrayBuffer());
    const payload = buffer.toString("utf8");
    const isHtml = /text\/html/i.test(contentType) && /<!doctype html|<html/i.test(payload.slice(0, 800));
    const isAuth = /vercel authentication|login to vercel|deployment protection|authenticate to continue/i.test(payload.slice(0, 3000));
    const isServerError = resp.status >= 500;
    let pass = resp.status === 200 && !isAuth && !isServerError;
    let responseType = "unknown";

    if (expect === "html") {
      pass = pass && isHtml && /Hope Theory Labs/i.test(payload);
      responseType = isHtml ? "site HTML" : "not HTML";
    } else if (expect === "robots") {
      const looksLikeRobots = /user-agent:/i.test(payload) && /sitemap:/i.test(payload);
      pass = pass && looksLikeRobots && /text\/plain/i.test(contentType);
      responseType = looksLikeRobots ? "robots.txt" : "not robots.txt";
    } else if (expect === "sitemap") {
      const looksLikeSitemap = /<urlset/i.test(payload) && /<loc>/i.test(payload);
      pass = pass && looksLikeSitemap && /xml/i.test(contentType);
      responseType = looksLikeSitemap ? "sitemap XML" : "not sitemap";
    } else if (expect === "image") {
      const isPng = PNG_MAGIC.every((byte, i) => buffer[i] === byte) && /image\/png/i.test(contentType);
      pass = pass && isPng && buffer.length > 0;
      responseType = isPng ? "PNG" : "not PNG";
    } else {
      let data = null;
      try { data = JSON.parse(payload); } catch {}
      responseType = data && typeof data === "object" ? "JSON" : "not JSON";
      pass = pass && /application\/json/i.test(contentType) && data?.ok === true && data?.service === expect;
    }
    result.push({ path, status: resp.status, type: responseType, authWall: isAuth, pass });
  } catch (err) {
    result.push({ path, status: "ERR", type: err?.name || "unknown", authWall: false, pass: false });
  }
}

const checkedAt = new Date().toISOString();
const table = [
  "### Public production preflight — unsigned, read-only",
  "",
  `Base URL: ${origin}`,
  `Checked at: ${checkedAt} (UTC)`,
  "",
  "| Path | HTTP | Response | Auth wall | Result |",
  "| --- | --- | --- | --- | --- |",
  ...result.map((v) => `| ${v.path} | ${v.status} | ${v.type} | ${v.authWall ? "Yes" : "No"} | ${v.pass ? "PASS" : "FAIL"} |`),
  "",
  "All requests were signed-out GETs. No credentials or user data were sent.",
  "",
];
const summary = table.join("\n");
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
if (result.some((x) => !x.pass)) process.exitCode = 1;
