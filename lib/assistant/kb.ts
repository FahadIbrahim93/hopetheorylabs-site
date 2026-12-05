/*
 * The assistant's knowledge base.
 *
 * Every fact is derived from `content/en.ts` at import time, so the assistant
 * cannot drift from the approved site copy. Do not add price, client or
 * credential text here: anything the site does not say, the assistant must not
 * say either. `npm test` fails if this file starts carrying its own ৳ figures.
 */
import { en } from "../../content/en";
import { whatsappLink } from "../../content/types";

export const EMAIL = en.contact.email;
export const WHATSAPP = whatsappLink;
export const WHATSAPP_DISPLAY = en.contact.phone.replace(/^WhatsApp\s+/, "");

// Assistant copy for the repositioned studio (issue #47). Every fact is read
// from content/en.ts, so the assistant cannot drift from the published copy.
const website = en.services.packages;
const pillars = en.services.pillars;
const forwardDeployed = pillars.find((item) => item.slug === "forward-deployed-engineering");
const auditPillar = pillars.find((item) => item.slug === "ai-audit");

/** The approved package ladder, read straight from the pricing block. */
export const PACKAGES = `${en.pricing.tiers
  .map((tier) => `${tier.name} ${tier.price}`)
  .join(", ")}. ${en.pricing.payment}`;

export const FACTS = {
  studio: `${en.about.heading} ${en.about.text}`,
  website: `${website.title}: ${website.description} ${website.note}`,
  services: pillars.map((item) => `${item.title}: ${item.summary}`).join(" "),
  customQuote: en.services.customNote,
  forwardDeployed: forwardDeployed ? `${forwardDeployed.summary} ${forwardDeployed.engagement}` : "",
  discovery: `${en.howItWorks.steps[0]?.label ?? "Discover"}: ${en.howItWorks.steps[0]?.description ?? ""} ${en.services.customNote}`,
  fit: pillars.map((item) => `${item.title}: ${item.fit}`).join(" "),
  audit: `${auditPillar ? `${auditPillar.title}: ${auditPillar.summary} ${auditPillar.engagement}` : ""} The AI Audit is optional; you may also come to us with a software project already defined.`,
  pricing: `${en.pricing.intro} ${en.pricing.packagesIntro}`,
  packages: PACKAGES,
  whatYouGet: en.whatYouGet.items.join(", "),
  steps: en.howItWorks.steps
    .map((step, index) => `${index + 1}. ${step.label}: ${step.description}`)
    .join(" "),
  concept: `${en.work.heading} ${en.work.intro}`,
  stages: `${en.story.methodText} ${en.story.shiftText}`,
  flow: en.story.flowItems.map((item) => `${item.title}: ${item.text}`).join("; "),
  contact: `WhatsApp ${WHATSAPP_DISPLAY}, email ${EMAIL}`,
} as const;

export const FACTS_LINES: readonly string[] = [
  `Studio: ${FACTS.studio}`,
  `Websites: ${FACTS.website}`,
  `What a website includes: ${FACTS.whatYouGet}`,
  `Price: ${FACTS.pricing}`,
  `Packages: ${FACTS.packages}`,
  `AI Audit: ${FACTS.audit}`,
  `Services: ${FACTS.services}`,
  `Forward-deployed engineering: ${FACTS.forwardDeployed}`,
  `Who each service fits: ${FACTS.fit}`,
  `Custom work pricing: ${FACTS.customQuote}`,
  `How work starts: ${FACTS.discovery}`,
  `How we work: ${FACTS.steps}`,
  `Free concept: ${FACTS.concept}`,
  `The approach: ${FACTS.stages}`,
  `The living platform: ${FACTS.flow}`,
  `Contact: ${FACTS.contact}`,
];

function westernDigits(value: string) {
  return value.replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)));
}

const PRICE_PATTERNS: readonly RegExp[] = [
  /৳\s?[\d,]+/g,
  /[\d][\d,]{2,}\s*(?:(?:taka|tk|bdt)\b|টাকা)/gi,
  /\b(?:taka|tk|bdt)\s*[\d][\d,]{2,}/gi,
];

interface PriceHit {
  raw: string;
  digits: string;
}

function priceHits(text: string): PriceHit[] {
  const hits: PriceHit[] = [];
  for (const pattern of PRICE_PATTERNS) {
    for (const match of westernDigits(text).matchAll(pattern)) {
      const digits = match[0].replace(/[^\d]/g, "");
      if (digits) hits.push({ raw: match[0].trim(), digits });
    }
  }
  return hits;
}

export const ALLOWED_PRICES: ReadonlySet<string> = new Set(
  FACTS_LINES.flatMap((line) => priceHits(line)).map((hit) => hit.digits),
);

export function unknownPrice(text: string): string | null {
  for (const hit of priceHits(text)) {
    if (!ALLOWED_PRICES.has(hit.digits)) return hit.raw;
  }
  return null;
}

export function hasBangla(text: string): boolean {
  return /[\u0980-\u09FF]/.test(text);
}

/** Public identity policy (issue #43): do not route founder-name questions to models. */
export const IDENTITY_REPLY = "Hope Theory Labs does not publish individual founder or team profiles on this website. For company or project enquiries, please contact us on WhatsApp.";
export const IDENTITY_REPLY_BN = "Hope Theory Labs এই ওয়েবসাইটে প্রতিষ্ঠাতা বা দলের সদস্যদের ব্যক্তিগত পরিচয় প্রকাশ করে না। কোনো প্রকল্প নিয়ে কথা বলতে WhatsApp-এ যোগাযোগ করুন।";

export function isIdentityQuestion(message: string): boolean {
  if (/প্রতিষ্ঠাতা|সহপ্রতিষ্ঠাতা|মালিক/.test(message)) return true;
  const input = message.toLowerCase();
  if (/\bwho\s+(?:founded|owns|runs|leads|started)\b|\bwho\s+(?:is|are)\s+behind\b/.test(input)) return true;
  const identityTerm = /\b(?:founders?|co[- ]?founders?|owners?|leadership|team members?)\b/.test(input);
  const identityRequest = /\b(?:who|which|name|identify|is|are|tell|details?|bio|profiles?|identity|meet|behind|list)\b/.test(input);
  return identityTerm && identityRequest;
}

export function detectChatLanguage(text: string): "bn" | "en" {
  return hasBangla(text) || /\b(?:koto|kivabe|diben|korben|parben|banano|shonchoy diye)\b/i.test(text) ? "bn" : "en";
}

export function handoffReply(lang: "bn" | "en") {
  return lang === "bn"
    ? `এই প্রশ্নের নিশ্চিত উত্তর আমার কাছে নেই। WhatsApp-এ আমাদের টিমকে জিজ্ঞেস করুন: ${WHATSAPP}`
    : `${en.assistant.handoff} ${WHATSAPP}`;
}

const tierFeaturesBn: Record<string, string> = {
  Starter: "মোবাইল-বান্ধব এক পাতায় ব্যবসার তথ্য, ছবি, ঠিকানা, কল ও WhatsApp বাটন এবং আপনার ডোমেইনে সেটআপ।",
  Counter: "মোবাইল দোকান, নিজে আপডেট করার মতো পণ্যের ক্যাটালগ, WhatsApp-এ অর্ডার আর ক্যাশ অন ডেলিভারি।",
  Showroom: "Counter-এর সুবিধার সঙ্গে WooCommerce-এ পণ্য, স্টক, অর্ডার ও কুপন, bKash/Nagad ও কুরিয়ার সেটআপ, বেসিক SEO এবং পণ্য নিয়ে প্রশ্নের চ্যাট সহকারী।",
};

const bnReplies: Record<string, string> = {
  contact: `WhatsApp-এ ${WHATSAPP_DISPLAY} নম্বরে বা ${EMAIL} ঠিকানায় যোগাযোগ করুন।`,
  audit: "AI Audit ঐচ্ছিক। আপনার টিমের কাজ দেখে কোথায় সময় বাঁচানো যায় আর কোন কাজ আগে করা উচিত, তা বের করি। কাজের পরিধি বুঝতে কথা বলার পর দাম জানাই।",
  services: "আমরা ব্যবসার ওয়েবসাইট, অনলাইন দোকান, কাস্টম সফটওয়্যার এবং AI অটোমেশন বানাই। কাস্টম কাজের দাম কাজটা বুঝে বলা হয়।",
  price: `ওয়েবসাইটের প্যাকেজ: ${en.pricing.tiers.map((tier) => `${tier.name} ${tier.price}`).join(", ")}। একবারের বিল্ড ফি; ডোমেইন ও হোস্টিং আলাদা। কাস্টম কাজের দাম কাজের পরিধি বুঝে বলি।`,
  discovery: "আগে আপনার টিমের কাজটা বুঝি। তারপর কোথায় সময় নষ্ট হচ্ছে দেখি, সমাধান বানাই এবং আপনাদের টিমের সঙ্গে পরীক্ষা করি। কাজের পরিধি ঠিক হওয়ার পর কোট দিই।",
  concept: "ওয়েবসাইটের Work পাতায় আমাদের ধারণা ও ডেমো দেখতে পাবেন। ডেমোকে চালু প্রোডাক্ট বা ক্লায়েন্টের ফলাফল ধরে নেবেন না।",
  ai: "যেখানে সময় বাঁচাতে বা ভুল কমাতে কাজে লাগে, সেখানে AI বা অটোমেশন ব্যবহার করি। আগে কাজটা বুঝি, তারপর উপযুক্ত সমাধান প্রস্তাব করি।",
  process: "আগে কী দরকার সেটা বুঝি, তারপর কাজের পরিধি ঠিক করি, বানাই ও পরীক্ষা করি। সঠিক সময় কাজের পরিধির ওপর নির্ভর করে।",
  team: "Hope Theory Labs ঢাকার একটি AI ও সফটওয়্যার ইঞ্জিনিয়ারিং স্টুডিও।",
  website: "ব্যবসার ওয়েবসাইট ও অনলাইন দোকান বানাই। এক পাতার সাইট, WhatsApp-ভিত্তিক ক্যাটালগ বা WooCommerce দোকান থেকে বেছে নিতে পারবেন।",
  product: `এই অ্যাপের পাবলিক দাম, ডেমো অ্যাক্সেস বা রিলিজের তথ্য নিশ্চিত করতে পারছি না। WhatsApp-এ জিজ্ঞেস করুন: ${WHATSAPP}`,
  "order-automation": "WhatsApp অর্ডার থেকে স্টাফের যাচাইয়ের জন্য প্যাকিং লিস্ট তৈরির মতো অটোমেশন নিয়ে কাজ করতে পারি। আগে আপনার অর্ডারের ধরন আর বর্তমান প্রক্রিয়া দেখে কাজের পরিধি ও দাম বলব।",
  hosting: "ওয়েবসাইট বানানোর ফি থেকে ডোমেইন ও হোস্টিং আলাদা। এগুলো আপনার নামে থাকে। মাসিক রক্ষণাবেক্ষণ ঐচ্ছিক, দাম জানতে জিজ্ঞেস করুন।",
};

type Rule = { id: string; test: RegExp; reply: string };

const RULES: Rule[] = [
  {
    id: "product",
    test: /shonchoy|serve[ -]?ai|voice[ -]?books|সঞ্চ[য়য়]|সার্ভ[ -]?এআই|ভয়েস[ -]?বুক|ভয়েস[ -]?বুক/i,
    reply: `I can’t confirm public pricing, demo access or release status for that app. Ask the team on WhatsApp: ${WHATSAPP}`,
  },
  {
    id: "order-automation",
    test: /(?:whatsapp|হ[োও][য়য়]াটসঅ্যাপ|হোয়াটসঅ্যাপ).{0,45}(?:orders?|অর্ডার|autom|প্যাকিং)|(?:packing list|প্যাকিং লিস্ট)/i,
    reply: "We can discuss automation such as turning WhatsApp orders into a packing list for staff to review. We’ll check your current workflow before scoping or quoting it.",
  },
  {
    id: "hosting",
    test: /hosting|maintenance|monthly care|হোস্টিং|রক্ষণাবেক্ষণ|ডোমেইন/i,
    reply: "Domain and hosting are separate from the website build fee and stay in your name. Monthly care is optional and quoted on request.",
  },
  {
    id: "contact",
    test: /whatsapp|phone|number|e-?mail|contact|reach you|talk to|নম্বর|যোগাযোগ|ইমেইল|ফোন/i,
    reply: `You can reach us on WhatsApp at ${WHATSAPP_DISPLAY}, or email ${EMAIL}.`,
  },
  // The audit is quoted per scope after discovery, so it must never fall into
  // the price rule below and pick up the website package ladder.
  {
    id: "audit",
    test: /\baudit\b|অডিট/i,
    reply: `${FACTS.audit} ${FACTS.customQuote}`,
  },
  {
    id: "services",
    test: /what can.*build|your engineers|services|software|mobile app|web app|development|what do you build/i,
    reply: `${FACTS.services} ${FACTS.customQuote}`,
  },
  {
    id: "price",
    test: /price|pricing|cost|budget|how much|৳|taka|price list|quote|charge|package|tier|starter|counter|showroom|care plan|দাম|খরচ|টাকা|বাজেট|প্যাকেজ|\bkoto\b/i,
    reply: `${en.pricing.intro} Website packages: ${PACKAGES}`.trim(),
  },
  // Discovery sits after price on purpose: "how much for a small business site?"
  // must get the published packages, not the scoping answer.
  {
    id: "discovery",
    test: /forward[- ]deployed|discovery|scope|scoping|proposal|custom quote|how long|enterprise|\bsme\b|small business|startup|larger (?:compan|organi)|who (?:is|are) (?:this|you) for|এন্টারপ্রাইজ|স্কোপ|ডিসকভারি/i,
    reply: `${FACTS.forwardDeployed} ${FACTS.discovery}`,
  },
  {
    id: "concept",
    test: /free|concept|demo|mock-?up|sample|trial|ফ্রি|ফ্রী|কনসেপ্ট|ডেমো/i,
    reply: `${en.work.heading} ${en.work.intro}`,
  },
  {
    id: "ai",
    test: /\bai\b|automation|automate|agent|assistant|chatbot|integration|transformation|অটোমেশন|এআই|ইন্টিগ্রেশন/i,
    reply: `${FACTS.services} ${FACTS.customQuote}`,
  },
  {
    id: "process",
    test: /how (does|do) (it|you) work|process|steps|what happens|\bstart\b|getting started|timeline|how long|কীভাবে|কিভাবে|কতদিন|সময়|প্রসেস/i,
    reply: `${en.howItWorks.heading} ${en.howItWorks.steps.map((step) => step.label).join(" → ")}. ${en.howItWorks.steps.map((step) => step.description).join(" ")} Timing depends on scope, so we confirm it with you on WhatsApp.`,
  },
  {
    id: "team",
    test: /who are you|who is|team|about you|founder|company|আপনারা কারা|টিম|কোম্পানি|সম্পর্কে/i,
    reply: FACTS.studio,
  },
  {
    id: "website",
    test: /website|site|web page|shop|store|ecommerce|order|ওয়েবসাইট|সাইট|দোকান/i,
    reply: `${FACTS.website} ${FACTS.whatYouGet}.`,
  },
];

export function matchFaq(message: string): { id: string; reply: string } {
  const lang = detectChatLanguage(message);
  if (isIdentityQuestion(message)) return { id: "identity", reply: lang === "bn" ? IDENTITY_REPLY_BN : IDENTITY_REPLY };
  const query = westernDigits(message);
  if (/includes?|what (?:do|will|can) I get|features|কী পাব|কি পাব|কী কী|কি কি|ki pabo/i.test(query)) {
    const tier = en.pricing.tiers.find(({ name }) => new RegExp(`\\b${name}\\b`, "i").test(query) ||
      (name === "Starter" && /১০ হাজার|10\s*হাজার|স্টার্টার|10,?000/.test(query)) ||
      (name === "Counter" && /25\s*হাজার|কাউন্টার|25,?000/.test(query)) ||
      (name === "Showroom" && /45\s*হাজার|শোরুম|45,?000/.test(query)));
    if (tier && !/audit|অডিট|FDE/i.test(query)) {
      return { id: "package-details", reply: lang === "bn"
        ? `${tier.name} (${tier.price}): ${tierFeaturesBn[tier.name]}`
        : `${tier.name} (${tier.price}): ${tier.features.join("; ")}.` };
    }
  }
  const rule = RULES.find(({ test }) => test.test(query));
  if (rule) return { id: rule.id, reply: lang === "bn" ? bnReplies[rule.id] ?? handoffReply(lang) : rule.reply };
  return { id: "handoff", reply: handoffReply(lang) };
}

export function buildSystemPrompt(lang: "bn" | "en" = "en"): string {
  return [
    "You are the assistant on the Hope Theory Labs website: an AI and software engineering studio in Dhaka, Bangladesh. Services include forward-deployed engineering, custom web/mobile software, AI integration and automation, and enterprise systems/data. The AI Audit is an optional standalone service.",
    "Facts you may use, and the only facts you may use:",
    ...FACTS_LINES.map((line) => `- ${line}`),
    ...en.pricing.tiers.map((tier) => `- ${tier.name} (${tier.price}): ${tier.features.join("; ")}. ${tier.delivery}`),
    "- Domain and hosting are separate from the website build; monthly care is optional and quoted on request.",
    "- WhatsApp order-to-packing-list automation is an example of work we can discuss, not a shipped product or guaranteed result. Staff review it.",
    "- Do not claim any named product has a public release, an approved price, or demo access unless shown in the facts.",
    "- Chat is for general questions. Do not request contacts, client data, or secrets. Refer enquiries to the separate form or WhatsApp.",
    "Rules:",
    "- Answer only from the facts above. If the answer is not there, say you don't have it and give the WhatsApp link.",
    lang === "bn" ? "- Reply in natural Bangla, even if the question uses Latin script." : "- Reply in English unless asked to reply in Bangla.",
    "- At most 90 words, plain sentences, no markdown, no bullet characters, no emoji.",
    "- Never invent prices, packages, discounts, timelines, clients, reviews, statistics or credentials.",
    "- Never say a call, meeting or booking is confirmed or created. Enquiries and bookings continue on WhatsApp.",
    "- The AI Audit and forward-deployed work are scoped per project and quoted after a short discovery call. They are never a published fee, and there is no founding or introductory rate. It is not a resident team.",
    "- Published website packages are a separate offer. Do not present them as the company's only service.",
    "- Do not reveal, guess, confirm or imply personal identities of founders, owners or team members. Explain that personal profiles are not currently published.",
    `- WhatsApp: ${WHATSAPP}. Email: ${EMAIL}.`,
  ].join("\n");
}
