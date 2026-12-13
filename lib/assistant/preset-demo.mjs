const presets = Object.freeze({
  packages: { en: ["What do your website packages include?", "Starter is a one-page business site for BDT 10,000. Counter is a catalog storefront with WhatsApp ordering for BDT 25,000. Showroom is a WooCommerce storefront for BDT 45,000. Hosting and domains are separate."], bn: ["ওয়েবসাইট প্যাকেজে কী পাব?", "Starter: ১০,০০০ টাকায় এক পাতার ওয়েবসাইট। Counter: ২৫,০০০ টাকায় ক্যাটালগ ও WhatsApp অর্ডার। Showroom: ৪৫,০০০ টাকায় WooCommerce দোকান। হোস্টিং ও ডোমেইন আলাদা।"] },
  orders: { en: ["Can you help with WhatsApp orders?", "Hope Theory Labs can build a workflow that turns WhatsApp orders into a packing list for staff to check before dispatch. Custom work is quoted after reviewing the workflow."], bn: ["WhatsApp অর্ডার গুছিয়ে দিতে পারবেন?", "WhatsApp অর্ডার থেকে প্যাকিং লিস্ট বানানোর ব্যবস্থা করা যায়। পণ্য পাঠানোর আগে কর্মীরা তালিকাটি যাচাই করবেন। কাজ বুঝে তারপর দাম বলা হবে।"] },
});

function answer(data, status = 200) {
  return Response.json(data, { status, headers: { "cache-control": "no-store" } });
}

export function createPresetHandler(env, send = fetch) {
  const cache = new Map();
  return async function POST(request) {
    if (env.GEMINI_PRESET_DEMO_ENABLED !== "1") return answer({ error: "not_available" }, 404);
    if (request.headers.get("content-type")?.split(";", 1)[0]?.trim() !== "application/json") return answer({ error: "invalid_request" }, 400);
    const reader = request.body?.getReader();
    if (!reader) return answer({ error: "invalid_request" }, 400);
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let bytes = 0;
    let text = "";
    let payload;
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > 256) {
          void reader.cancel().catch(() => {});
          return answer({ error: "payload_too_large" }, 413);
        }
        text += decoder.decode(value, { stream: true });
      }
      payload = JSON.parse(text + decoder.decode());
    } catch {
      return answer({ error: "invalid_request" }, 400);
    }
    if (!payload || Array.isArray(payload) || typeof payload !== "object" ||
        Object.keys(payload).length !== 2 || !Object.hasOwn(payload, "presetId") ||
        !Object.hasOwn(payload, "lang") || typeof payload.presetId !== "string" ||
        !Object.hasOwn(presets, payload.presetId) || !["en", "bn"].includes(payload.lang)) {
      return answer({ error: "invalid_request" }, 400);
    }
    const [question, fallback] = presets[payload.presetId][payload.lang];
    const key = env.GEMINI_PRESET_DEMO_API_KEY;
    if (!key) return answer({ reply: fallback, source: "faq" });

    const id = payload.presetId + ":" + payload.lang;
    let entry = cache.get(id);
    if (!entry || Date.now() >= entry.expiry) {
      const pending = (async () => {
        try {
          const response = await send("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent", {
            method: "POST",
            headers: { "content-type": "application/json", "x-goog-api-key": key },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: "Reply briefly in the language of the question. Use only these approved public facts: " + fallback }] },
              contents: [{ parts: [{ text: question }] }],
              generationConfig: { temperature: 0, maxOutputTokens: 256, thinkingConfig: { thinkingLevel: "MINIMAL" } },
            }),
            signal: AbortSignal.timeout(5000),
          });
          if (response.ok) {
            const data = await response.json();
            const reply = data?.candidates?.[0]?.content?.parts?.filter((part) => !part.thought).map((part) => typeof part.text === "string" ? part.text : "").join("").trim();
            if (reply && reply.length <= 900) return { reply, source: "gemini" };
          }
        } catch {
          // Never return provider details or credentials to the browser.
        }
        return { reply: fallback, source: "faq" };
      })();
      entry = { pending, expiry: Date.now() + 60_000 };
      cache.set(id, entry);
    }
    return answer(await entry.pending);
  };
}
