import type { Model, Provider, TaskType, TierPreset } from "@/lib/types";

/**
 * Every number here must appear in PRICING_SOURCES.md with the same URL and date.
 * Quality tiers: 1 = frontier, 2 = strong, 3 = adequate for simple/medium work, 4 = not recommended.
 * See MODEL_TIERS.md for the reasoning and the places where judgment was used.
 */
export const PRESET_TIERS: Record<TierPreset, Record<TaskType, number>> = {
  frontier: { chat: 1, classification_extraction: 1, summarisation: 1, code_generation: 1, rag_qa: 1, agentic: 1 },
  strong: { chat: 2, classification_extraction: 1, summarisation: 2, code_generation: 2, rag_qa: 2, agentic: 2 },
  "open-large": { chat: 2, classification_extraction: 1, summarisation: 2, code_generation: 3, rag_qa: 2, agentic: 3 },
  efficient: { chat: 3, classification_extraction: 2, summarisation: 3, code_generation: 4, rag_qa: 3, agentic: 4 },
};

const ANTHROPIC_URL = "https://platform.claude.com/docs/en/about-claude/pricing";
const OPENAI_URL = "https://developers.openai.com/api/docs/pricing";
const GOOGLE_URL = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL_URL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK_URL = "https://api-docs.deepseek.com/quick_start/pricing";
const GROQ_URL = "https://groq.com/pricing";

export const MODELS: Model[] = [
  // ---- Anthropic (official page, fetched 2026-12-19) ----
  { id: "claude-fable-5-2", provider: "anthropic", name: "Claude Fable 5.2", sizeClass: "flagship", preset: "frontier",
    input: 8, output: 40, cacheRead: 0.2, cacheWriteMult: 1.25, batchMult: 0.5, batchCacheStacks: true,
    sourceUrl: ANTHROPIC_URL, checkedAt: "2026-12-19", verified: true },
  { id: "claude-opus-5-5", provider: "anthropic", name: "Claude Opus 5.5", sizeClass: "flagship", preset: "frontier",
    input: 4, output: 20, cacheRead: 0.2, cacheWriteMult: 1.25, batchMult: 0.5, batchCacheStacks: true,
    sourceUrl: ANTHROPIC_URL, checkedAt: "2026-12-19", verified: true },
  { id: "claude-sonnet-5-5", provider: "anthropic", name: "Claude Sonnet 5.5", sizeClass: "mid", preset: "strong",
    input: 2, output: 10, cacheRead: 0.1, cacheWriteMult: 1.25, batchMult: 0.5, batchCacheStacks: true,
    sourceUrl: ANTHROPIC_URL, checkedAt: "2026-12-19", verified: true },
  { id: "claude-haiku-5-5", provider: "anthropic", name: "Claude Haiku 5.5", sizeClass: "small", preset: "efficient",
    input: 0.1, output: 0.5, cacheRead: 0.01, cacheWriteMult: 1.25, batchMult: 0.5, batchCacheStacks: true,
    sourceUrl: ANTHROPIC_URL, checkedAt: "2026-12-19", verified: true,
    note: "Price shown is for prompts up to 100k tokens; longer prompts are priced higher." },

  // ---- OpenAI (official page, stored copy dated 2026-12-17, fetched 2026-12-19) ----
  { id: "gpt-6-3-astra", provider: "openai", name: "GPT-6.3 Astra", sizeClass: "flagship", preset: "frontier",
    input: 8, output: 40, cacheRead: 0.4, cacheWriteMult: 1, batchMult: 0.5, batchCacheStacks: true,
    sourceUrl: OPENAI_URL, checkedAt: "2026-12-19", verified: true,
    note: "Implicit caching assumed (no write fee). Explicit 30-minute cache writes cost 1.25x input. Short-context rate (up to 272k tokens)." },
  { id: "gpt-6-2-sol", provider: "openai", name: "GPT-6.2 Sol", sizeClass: "mid", preset: "strong",
    input: 2, output: 10, cacheRead: 0.1, cacheWriteMult: 1, batchMult: 0.5, batchCacheStacks: true,
    sourceUrl: OPENAI_URL, checkedAt: "2026-12-19", verified: true,
    note: "GPT-6.1 Terra ($1/$5) sits between Sol and Luna and is not modelled." },
  { id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", sizeClass: "small", preset: "efficient",
    input: 0.1, output: 0.5, cacheRead: 0.01, cacheWriteMult: 1, batchMult: 0.5, batchCacheStacks: true,
    sourceUrl: OPENAI_URL, checkedAt: "2026-12-19", verified: true },

  // ---- Google (STALE: only a copy last updated 2026-06-02 could be fetched; newer Gemini models exist) ----
  { id: "gemini-3-1-pro", provider: "google", name: "Gemini 3.1 Pro (preview)", sizeClass: "flagship", preset: "frontier",
    input: 2, output: 12, cacheRead: 0.2, cacheWriteMult: 1, cacheStoragePerMTokHour: 4.5, batchMult: 0.5, batchCacheStacks: false,
    sourceUrl: GOOGLE_URL, checkedAt: "2026-12-19", verified: false,
    note: "Fetched copy says 'Last updated 2026-06-02'. Search snippets mention newer Gemini models (3.6/3.7/3.8 Flash, Gemini 4) whose prices could not be retrieved. Re-check before submitting. Prompts up to 200k tokens." },
  { id: "gemini-3-5-flash", provider: "google", name: "Gemini 3.5 Flash", sizeClass: "mid", preset: "strong",
    input: 1.5, output: 9, cacheRead: 0.15, cacheWriteMult: 1, cacheStoragePerMTokHour: 1, batchMult: 0.5, batchCacheStacks: false,
    sourceUrl: GOOGLE_URL, checkedAt: "2026-12-19", verified: false, note: "Same staleness caveat as Gemini 3.1 Pro." },
  { id: "gemini-3-1-flash-lite", provider: "google", name: "Gemini 3.1 Flash-Lite", sizeClass: "small", preset: "efficient",
    input: 0.25, output: 1.5, cacheRead: 0.025, cacheWriteMult: 1, cacheStoragePerMTokHour: 1, batchMult: 0.5, batchCacheStacks: false,
    sourceUrl: GOOGLE_URL, checkedAt: "2026-12-19", verified: false, note: "Same staleness caveat as Gemini 3.1 Pro." },

  // ---- Mistral (official docs, copy dated 2026-12-18, fetched 2026-12-19) ----
  { id: "mistral-large-4", provider: "mistral", name: "Mistral Large 4", sizeClass: "flagship", preset: "strong",
    input: 0.7, output: 2.1, cacheRead: 0.07, cacheWriteMult: 1, batchMult: 0.5, batchCacheStacks: false,
    sourceUrl: MISTRAL_URL, checkedAt: "2026-12-19", verified: true,
    note: "A third-party article describes $0.68/$2.09 as a launch promotion and $1.36/$4.18 as regular rates; the official page showed $0.70/$2.10 with no promo label. Batch discount of 50% is from an older Mistral pricing snapshot; the Batch tab was not read." },
  { id: "mistral-5-flash", provider: "mistral", name: "Mistral 5 Flash", sizeClass: "mid", preset: "efficient",
    input: 0.21, output: 0.6, cacheRead: 0.025, cacheWriteMult: 1, batchMult: 0.5, batchCacheStacks: false,
    sourceUrl: MISTRAL_URL, checkedAt: "2026-12-19", verified: true, note: "Tier placement is a judgment call (see MODEL_TIERS.md)." },
  { id: "mistral-small-4", provider: "mistral", name: "Mistral Small 4", sizeClass: "mid", preset: "efficient",
    input: 0.15, output: 0.6, cacheRead: null, cacheWriteMult: 1, batchMult: 0.5, batchCacheStacks: false,
    sourceUrl: MISTRAL_URL, checkedAt: "2026-12-19", verified: true },
  { id: "mistral-5-nano", provider: "mistral", name: "Mistral 5 Nano", sizeClass: "small", preset: "efficient",
    input: 0.105, output: 0.3, cacheRead: 0.0125, cacheWriteMult: 1, batchMult: 0.5, batchCacheStacks: false,
    sourceUrl: MISTRAL_URL, checkedAt: "2026-12-19", verified: true },

  // ---- DeepSeek (official page, fetched 2026-12-19). Peak-hour rates used as list price; off-peak is half. ----
  { id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", sizeClass: "flagship", preset: "strong",
    input: 1.32, output: 3.96, cacheRead: 0.044, cacheWriteMult: 1, batchMult: null, batchCacheStacks: false,
    sourceUrl: DEEPSEEK_URL, checkedAt: "2026-12-19", verified: true,
    note: "Peak rate (weekdays 01-04 and 06-10 UTC). Off-peak is half. DeepSeek offers only two current models, so there is no separate mid tier." },
  { id: "deepseek-flash", provider: "deepseek", name: "DeepSeek Flash (V4.1)", sizeClass: "small", preset: "efficient",
    input: 0.3, output: 1.2, cacheRead: 0.006, cacheWriteMult: 1, batchMult: null, batchCacheStacks: false,
    sourceUrl: DEEPSEEK_URL, checkedAt: "2026-12-19", verified: true,
    note: "Peak rate; off-peak is half. Tier is deliberately conservative." },

  // ---- Open-weight models on Groq (UNVERIFIED: groq.com/pricing redirected to the home page when fetched) ----
  { id: "groq-kimi-k2", provider: "groq", name: "Kimi K2 (Groq)", sizeClass: "flagship", preset: "open-large",
    input: 1, output: 3, cacheRead: 0.5, cacheWriteMult: 1, batchMult: 0.5, batchCacheStacks: false,
    sourceUrl: GROQ_URL, checkedAt: "2026-12-19", verified: false,
    note: "From a search snippet of groq.com/pricing; the live page could not be fetched." },
  { id: "groq-llama-3-3-70b", provider: "groq", name: "Llama 3.3 70B (Groq)", sizeClass: "mid", preset: "open-large",
    input: 0.59, output: 0.79, cacheRead: null, cacheWriteMult: 1, batchMult: 0.5, batchCacheStacks: false,
    sourceUrl: GROQ_URL, checkedAt: "2026-12-19", verified: false,
    note: "From third-party tables dated April 2026; confirm on groq.com/pricing." },
  { id: "groq-llama-3-1-8b", provider: "groq", name: "Llama 3.1 8B Instant (Groq)", sizeClass: "small", preset: "efficient",
    input: 0.05, output: 0.08, cacheRead: null, cacheWriteMult: 1, batchMult: 0.5, batchCacheStacks: false,
    sourceUrl: GROQ_URL, checkedAt: "2026-12-19", verified: false,
    note: "From third-party tables dated April 2026; confirm on groq.com/pricing." },
];

const BY_ID = new Map(MODELS.map((m) => [m.id, m]));
export const getModel = (id: string): Model | undefined => BY_ID.get(id);
export const tierFor = (m: Model, task: TaskType): number => PRESET_TIERS[m.preset][task];
export const providerModels = (p: Provider): Model[] => MODELS.filter((m) => m.provider === p);
export const PROVIDER_LABEL: Record<Provider, string> = {
  openai: "OpenAI", anthropic: "Anthropic", google: "Google", mistral: "Mistral", deepseek: "DeepSeek", groq: "Groq (open-weight)",
};
