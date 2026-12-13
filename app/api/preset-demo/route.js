import { createPresetHandler } from "../../../lib/assistant/preset-demo.mjs";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const POST = createPresetHandler(process.env);
