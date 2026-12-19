// Generates PRICING_SOURCES.md and the prompt section of PROMPTS.md from the code, so docs cannot drift from the engine.
// Run: npm run docs
import { writeFileSync, readFileSync } from "node:fs";
import { MODELS } from "../src/data/models.ts";

const names: Record<string, string> = { anthropic: "Anthropic", openai: "OpenAI", google: "Google (Gemini)", mistral: "Mistral", deepseek: "DeepSeek", groq: "Groq (hosted open-weight models)" };
let md = `# PRICING_SOURCES.md\n\nGenerated from \`src/data/models.ts\` by \`npm run docs\`. All prices are USD per 1M tokens, standard (non-batch) list price unless stated.\n\n**Read this first.** Entries marked **NOT RE-VERIFIED** could not be confirmed against a current official page when this file was generated (see the note on each). Re-check them against the live page and update \`models.ts\` before submitting.\n`;
for (const p of Object.keys(names)) {
  md += `\n## ${names[p]}\n`;
  for (const m of MODELS.filter((x) => x.provider === p)) {
    const cache = m.cacheRead === null ? "no prompt caching modelled" : `cached input read $${m.cacheRead}${m.cacheWriteMult !== 1 ? `, cache write ${m.cacheWriteMult}x input` : ", no write fee"}${m.cacheStoragePerMTokHour ? `, storage $${m.cacheStoragePerMTokHour}/1M tokens/hour` : ""}`;
    const batch = m.batchMult === null ? "no batch API" : `batch ${Math.round((1 - m.batchMult) * 100)}% off${m.batchCacheStacks ? " (stacks with caching)" : " (cache read price not discounted further)"}`;
    md += `- ${m.name} (\`${m.id}\`): input $${m.input} / output $${m.output} per 1M tokens; ${cache}; ${batch} — ${m.sourceUrl} — checked ${m.checkedAt}${m.verified ? "" : " — **NOT RE-VERIFIED**"}\n`;
    if (m.note) md += `  - Note: ${m.note}\n`;
  }
}
md += `\n## Cross-cutting assumptions (not provider prices)\n- Meterline committed-use discount: a flat 20% off list price, applied last. This is an assumption stated in the assignment brief, not a published price.\n- Prices exclude taxes, data-residency uplifts (e.g. +10% regional processing at OpenAI/Mistral, 1.1x US-only inference at Anthropic), fast/priority tiers and long-context surcharges.\n- DeepSeek uses peak-hour rates as list price; off-peak is half.\n`;
writeFileSync("PRICING_SOURCES.md", md);

const src = readFileSync("src/lib/prompt.ts", "utf8");
const prompt = src.slice(src.indexOf("// PROMPT-START") + 15, src.indexOf("// PROMPT-END")).trim();
const tail = readFileSync("docs/prompts-body.md", "utf8");
writeFileSync("PROMPTS.md", tail.replace("{{PROMPT_SOURCE}}", "```ts\n" + prompt + "\n```"));
console.log("wrote PRICING_SOURCES.md and PROMPTS.md");
