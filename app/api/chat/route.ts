// Next.js App Router handler: Vercel bundles these imports and serves GET/POST.
// Do not restore legacy root api/*.ts functions; they failed at runtime.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/*
 * POST /api/chat — the assistant's model endpoint.
 *
 * Provider chain: Google Gemini → the bilingual scripted FAQ
 * matcher in `lib/assistant/kb.ts`. The last step needs no key at all, so the
 * chat keeps answering with nothing configured.
 *
 * Handlers never throw: cold-start and provider errors fall back to FAQ/handoff.
 */
import { en } from "@/content/en";
import {
  handoffReply,
  buildSystemPrompt,
  detectChatLanguage,
  hasBangla,
  isIdentityQuestion,
  IDENTITY_REPLY,
  IDENTITY_REPLY_BN,
  matchFaq,
  unknownPrice,
} from "@/lib/assistant/kb";
import { clientKey, jsonResponse, logEvent, overLimit, readJson } from "@/lib/assistant/server";

export const maxDuration = 30;

const MAX_CHARS = 1000;
const MAX_TURNS = 12;
const WINDOW_MS = 10 * 60 * 1000;
const MESSAGE_LIMIT = 20;

interface Turn {
  role: "user" | "assistant";
  content: string;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function sanitize(reply: string): string {
  return reply
    .replace(/\*\*|__|`/g, "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/^\s*[-*•]\s+/gm, "")
    .replace(/\s{3,}/g, " ")
    .trim()
    .slice(0, 1200);
}

async function askGemini(turns: Turn[], system: string): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";
  if (!/^gemini-[a-z0-9.-]{1,80}$/.test(model)) return null;
  const redact = (value: string) => value
    .replace(/\b[^\s@]+@[^\s@]+\.[^\s@]+\b/g, "[email removed]")
    .replace(/(?:\+?88[ -]?)?01[3-9](?:[ -]?\d){8}\b/g, "[phone removed]");
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: turns.map((turn) => ({
            role: turn.role === "assistant" ? "model" : "user",
            parts: [{ text: redact(turn.content) }],
          })),
          generationConfig: { temperature: 0.2, maxOutputTokens: 384, thinkingConfig: { thinkingLevel: "MINIMAL" } },
        }),
        signal: AbortSignal.timeout(12000),
      },
    );
    if (!response.ok) {
      logEvent("chat.provider", { provider: "gemini", status: response.status });
      return null;
    }
    const data = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
    };
    const reply = text(data.candidates?.[0]?.content?.parts?.filter((part) => !part.thought).map((part) => part.text ?? "").join(""));
    return reply || null;
  } catch {
    logEvent("chat.provider", { provider: "gemini", status: 0 });
    return null;
  }
}

export function GET(): Response {
  return jsonResponse({ ok: true, service: "chat" }, 200);
}

export async function POST(request: Request): Promise<Response> {
  let question = "";
  try {
    const body = await readJson(request);
    if (!body || !Array.isArray(body.messages)) {
      return jsonResponse({ error: "bad_request" }, 400);
    }

    const turns: Turn[] = [];
    for (const item of body.messages.slice(-MAX_TURNS)) {
      if (!item || typeof item !== "object") continue;
      const role = (item as { role?: unknown }).role;
      const content = text((item as { content?: unknown }).content);
      if (role !== "user" && role !== "assistant") continue;
      if (!content) continue;
      if (content.length > MAX_CHARS) {
        return jsonResponse({ error: "too_long", message: en.assistant.tooLong }, 400);
      }
      turns.push({ role, content });
    }

    const last = turns[turns.length - 1];
    if (!last || last.role !== "user") {
      return jsonResponse({ error: "bad_request" }, 400);
    }

    question = last.content;
    let limited = false;
    try {
      limited = await overLimit(`chat:${clientKey(request)}`, MESSAGE_LIMIT, WINDOW_MS);
    } catch {
      limited = false;
    }
    if (limited) {
      logEvent("chat.limited", { turns: turns.length });
      return jsonResponse(
        { error: "rate_limited", message: en.assistant.rateLimited, reply: en.assistant.rateLimited },
        429,
      );
    }

    const lang = detectChatLanguage(last.content);
    // Enforce unpublished identity policy before any external model call.
    // This prevents a model from guessing names despite a system instruction.
    if (isIdentityQuestion(last.content)) {
      logEvent("chat.identity_guard", { lang });
      return jsonResponse({ reply: lang === "bn" ? IDENTITY_REPLY_BN : IDENTITY_REPLY, source: "policy:identity", lang }, 200);
    }
    const system = buildSystemPrompt(lang);

    let reply = await askGemini(turns, system);
    let source = "gemini";
    if (!reply || (lang === "bn" && !hasBangla(reply))) {
      const fallback = matchFaq(last.content);
      reply = fallback.reply;
      source = `faq:${fallback.id}`;
    }

    const invented = unknownPrice(reply);
    if (invented) {
      logEvent("chat.price_guard", { source });
      reply = handoffReply(lang);
      source = "guard";
    }

    const clean = sanitize(reply);
    if (!clean) {
      return jsonResponse({ reply: handoffReply(lang), source: "handoff", lang }, 200);
    }

    logEvent("chat.ok", { source, lang, turns: turns.length });
    return jsonResponse({ reply: clean, source, lang }, 200);
  } catch {
    logEvent("chat.crash", { status: 1 });
    const fallback = matchFaq(question);
    return jsonResponse({ reply: fallback.reply, source: `faq:${fallback.id}`, lang: detectChatLanguage(question) }, 200);
  }
}
