import assert from "node:assert/strict";
import { createPresetHandler } from "../lib/assistant/preset-demo.mjs";
const payloads = [
  [{ presetId:"orders", lang:"en", message:"private@example.test" }, 400],
  [{ presetId:"orders", lang:"en", messages:[] }, 400],
  [{ presetId:"orders", lang:"en", name:"person" }, 400],
  [{ presetId:"constructor", lang:"en" }, 400], [{ presetId:"__proto__", lang:"en" }, 400],
  [{ presetId:["orders"], lang:"en" }, 400], [{ presetId:"orders", lang:"en_US" }, 400],
  [["orders","bn"], 400], [{ presetId:"orders", lang:"en", text:"x".repeat(300) }, 413],
];
const request = (body, type = "application/json") => new Request("http://localhost/api/preset-demo", { method:"POST", headers:{"content-type":type}, body:JSON.stringify(body) });
let calls = 0;
const send = async (url, init) => {
  calls++;
  assert.match(url, /^https:\/\/generativelanguage.googleapis.com\//);
  assert.equal(init.headers["x-goog-api-key"], "fake-key");
  const json = JSON.parse(init.body);
  assert.equal(json.contents[0].parts[0].text, "Can you help with WhatsApp orders?");
  assert.doesNotMatch(init.body, /private@example|messages|person/);
  return Response.json({candidates:[{content:{parts:[{text:"Approved sample reply"}]}}]});
};
const handler = createPresetHandler({GEMINI_PRESET_DEMO_ENABLED:"1", GEMINI_PRESET_DEMO_API_KEY:"fake-key"}, send);
for (const [input, expected] of payloads) assert.equal((await handler(request(input))).status, expected);
assert.equal((await handler(request({ presetId:"orders", lang:"en" }, "text/plain"))).status, 400);
assert.equal((await handler(new Request("http://localhost",{method:"POST",headers:{"content-type":"application/json"},body:"{"}))).status, 400);
assert.equal((await createPresetHandler({}, send)(request({ presetId:"orders", lang:"en" }))).status, 404);
assert.equal(calls, 0);
const made = await Promise.all([handler(request({ presetId:"orders", lang:"en" })), handler(request({ presetId:"orders", lang:"en" }))]);
for (const result of made) assert.deepEqual(await result.json(), {reply:"Approved sample reply",source:"gemini"});
assert.equal(calls, 1);
const failed = await createPresetHandler({GEMINI_PRESET_DEMO_ENABLED:"1",GEMINI_PRESET_DEMO_API_KEY:"fake"}, async () => new Response(null,{status:429}))(request({presetId:"packages",lang:"bn"}));
assert.equal((await failed.json()).source,"faq");
assert.equal((await (await createPresetHandler({GEMINI_PRESET_DEMO_ENABLED:"1"})(request({presetId:"packages",lang:"bn"}))).json()).source,"faq");
console.log("Preset demo checks passed: rejected inputs never reached provider; cached allowed call and bilingual fallback verified.");
