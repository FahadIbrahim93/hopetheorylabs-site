import { notFound } from "next/navigation";
import PresetDemo from "./preset-demo";
export const dynamic = "force-dynamic";
export default function Page() {
  if (process.env.GEMINI_PRESET_DEMO_ENABLED !== "1") notFound();
  return <PresetDemo />;
}
