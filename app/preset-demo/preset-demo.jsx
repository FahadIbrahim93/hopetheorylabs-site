"use client";
import { useState } from "react";
const choices = [
  { id: "packages", en: "What do your website packages include?", bn: "ওয়েবসাইট প্যাকেজে কী পাব?" },
  { id: "orders", en: "Can you help with WhatsApp orders?", bn: "WhatsApp অর্ডার গুছিয়ে দিতে পারবেন?" },
];

export default function PresetDemo() {
  const [lang, setLang] = useState("bn");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const bn = lang === "bn";
  async function ask(presetId) {
    setResult(null);
    setLoading(true);
    try {
      const response = await fetch("/api/preset-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ presetId, lang }),
      });
      if (!response.ok) throw new Error("unavailable");
      setResult(await response.json());
    } catch {
      setResult({ reply: bn ? "এখন উত্তর পাওয়া যাচ্ছে না। পরে চেষ্টা করুন।" : "No answer is available right now. Try again shortly." });
    } finally {
      setLoading(false);
    }
  }
  return (
    <main lang={lang} style={{ maxWidth: 650, margin: "3rem auto", padding: "1rem" }}>
      <h1>{bn ? "Hope Theory Labs: প্রশ্নের ডেমো" : "Hope Theory Labs: question demo"}</h1>
      <button type="button" disabled={loading} onClick={() => { setLang(bn ? "en" : "bn"); setResult(null); }}>{bn ? "English" : "বাংলা"}</button>
      <p>{bn ? "নিচের প্রশ্নগুলোর একটি বেছে নিন। এখানে ব্যক্তিগত তথ্য লেখার কোনো ঘর নেই।" : "Choose a question below. There is no place to enter personal information."}</p>
      <fieldset disabled={loading}><legend>{bn ? "প্রশ্ন" : "Questions"}</legend>
        {choices.map((choice) => <p key={choice.id}><button type="button" onClick={() => ask(choice.id)}>{choice[lang]}</button></p>)}
      </fieldset>
      <div aria-live="polite" aria-busy={loading}>
        {loading && <p>{bn ? "উত্তর আসছে…" : "Getting an answer…"}</p>}
        {result && <><p>{result.reply}</p>{result.source && <small>{result.source === "gemini" ? "Gemini" : (bn ? "প্রস্তুত উত্তর" : "Prepared answer")}</small>}</>}
      </div>
    </main>
  );
}
