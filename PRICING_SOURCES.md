# PRICING_SOURCES.md

Generated from `src/data/models.ts` by `npm run docs`. All prices are USD per 1M tokens, standard (non-batch) list price unless stated.

**Read this first.** Entries marked **NOT RE-VERIFIED** could not be confirmed against a current official page when this file was generated (see the note on each). Re-check them against the live page and update `models.ts` before submitting.

## Anthropic
- Claude Fable 5.2 (`claude-fable-5-2`): input $8 / output $40 per 1M tokens; cached input read $0.2, cache write 1.25x input; batch 50% off (stacks with caching) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- Claude Opus 5.5 (`claude-opus-5-5`): input $4 / output $20 per 1M tokens; cached input read $0.2, cache write 1.25x input; batch 50% off (stacks with caching) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- Claude Sonnet 5.5 (`claude-sonnet-5-5`): input $2 / output $10 per 1M tokens; cached input read $0.1, cache write 1.25x input; batch 50% off (stacks with caching) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- Claude Haiku 5.5 (`claude-haiku-5-5`): input $0.1 / output $0.5 per 1M tokens; cached input read $0.01, cache write 1.25x input; batch 50% off (stacks with caching) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
  - Note: Price shown is for prompts up to 100k tokens; longer prompts are priced higher.

## OpenAI
- GPT-6.3 Astra (`gpt-6-3-astra`): input $8 / output $40 per 1M tokens; cached input read $0.4, no write fee; batch 50% off (stacks with caching) — https://developers.openai.com/api/docs/pricing — checked 2026-12-19
  - Note: Implicit caching assumed (no write fee). Explicit 30-minute cache writes cost 1.25x input. Short-context rate (up to 272k tokens).
- GPT-6.2 Sol (`gpt-6-2-sol`): input $2 / output $10 per 1M tokens; cached input read $0.1, no write fee; batch 50% off (stacks with caching) — https://developers.openai.com/api/docs/pricing — checked 2026-12-19
  - Note: GPT-6.1 Terra ($1/$5) sits between Sol and Luna and is not modelled.
- GPT-6 Luna (`gpt-6-luna`): input $0.1 / output $0.5 per 1M tokens; cached input read $0.01, no write fee; batch 50% off (stacks with caching) — https://developers.openai.com/api/docs/pricing — checked 2026-12-19

## Google (Gemini)
- Gemini 3.1 Pro (preview) (`gemini-3-1-pro`): input $2 / output $12 per 1M tokens; cached input read $0.2, no write fee, storage $4.5/1M tokens/hour; batch 50% off (cache read price not discounted further) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-19 — **NOT RE-VERIFIED**
  - Note: Fetched copy says 'Last updated 2026-06-02'. Search snippets mention newer Gemini models (3.6/3.7/3.8 Flash, Gemini 4) whose prices could not be retrieved. Re-check before submitting. Prompts up to 200k tokens.
- Gemini 3.5 Flash (`gemini-3-5-flash`): input $1.5 / output $9 per 1M tokens; cached input read $0.15, no write fee, storage $1/1M tokens/hour; batch 50% off (cache read price not discounted further) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-19 — **NOT RE-VERIFIED**
  - Note: Same staleness caveat as Gemini 3.1 Pro.
- Gemini 3.1 Flash-Lite (`gemini-3-1-flash-lite`): input $0.25 / output $1.5 per 1M tokens; cached input read $0.025, no write fee, storage $1/1M tokens/hour; batch 50% off (cache read price not discounted further) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-19 — **NOT RE-VERIFIED**
  - Note: Same staleness caveat as Gemini 3.1 Pro.

## Mistral
- Mistral Large 4 (`mistral-large-4`): input $0.7 / output $2.1 per 1M tokens; cached input read $0.07, no write fee; batch 50% off (cache read price not discounted further) — https://docs.mistral.ai/inference/pricing — checked 2026-12-19
  - Note: A third-party article describes $0.68/$2.09 as a launch promotion and $1.36/$4.18 as regular rates; the official page showed $0.70/$2.10 with no promo label. Batch discount of 50% is from an older Mistral pricing snapshot; the Batch tab was not read.
- Mistral 5 Flash (`mistral-5-flash`): input $0.21 / output $0.6 per 1M tokens; cached input read $0.025, no write fee; batch 50% off (cache read price not discounted further) — https://docs.mistral.ai/inference/pricing — checked 2026-12-19
  - Note: Tier placement is a judgment call (see MODEL_TIERS.md).
- Mistral Small 4 (`mistral-small-4`): input $0.15 / output $0.6 per 1M tokens; no prompt caching modelled; batch 50% off (cache read price not discounted further) — https://docs.mistral.ai/inference/pricing — checked 2026-12-19
- Mistral 5 Nano (`mistral-5-nano`): input $0.105 / output $0.3 per 1M tokens; cached input read $0.0125, no write fee; batch 50% off (cache read price not discounted further) — https://docs.mistral.ai/inference/pricing — checked 2026-12-19

## DeepSeek
- DeepSeek V4 Pro (`deepseek-v4-pro`): input $1.32 / output $3.96 per 1M tokens; cached input read $0.044, no write fee; no batch API — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-19
  - Note: Peak rate (weekdays 01-04 and 06-10 UTC). Off-peak is half. DeepSeek offers only two current models, so there is no separate mid tier.
- DeepSeek Flash (V4.1) (`deepseek-flash`): input $0.3 / output $1.2 per 1M tokens; cached input read $0.006, no write fee; no batch API — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-19
  - Note: Peak rate; off-peak is half. Tier is deliberately conservative.

## Groq (hosted open-weight models)
- Kimi K2 (Groq) (`groq-kimi-k2`): input $1 / output $3 per 1M tokens; cached input read $0.5, no write fee; batch 50% off (cache read price not discounted further) — https://groq.com/pricing — checked 2026-12-19 — **NOT RE-VERIFIED**
  - Note: From a search snippet of groq.com/pricing; the live page could not be fetched.
- Llama 3.3 70B (Groq) (`groq-llama-3-3-70b`): input $0.59 / output $0.79 per 1M tokens; no prompt caching modelled; batch 50% off (cache read price not discounted further) — https://groq.com/pricing — checked 2026-12-19 — **NOT RE-VERIFIED**
  - Note: From third-party tables dated April 2026; confirm on groq.com/pricing.
- Llama 3.1 8B Instant (Groq) (`groq-llama-3-1-8b`): input $0.05 / output $0.08 per 1M tokens; no prompt caching modelled; batch 50% off (cache read price not discounted further) — https://groq.com/pricing — checked 2026-12-19 — **NOT RE-VERIFIED**
  - Note: From third-party tables dated April 2026; confirm on groq.com/pricing.

## Cross-cutting assumptions (not provider prices)
- Meterline committed-use discount: a flat 20% off list price, applied last. This is an assumption stated in the assignment brief, not a published price.
- Prices exclude taxes, data-residency uplifts (e.g. +10% regional processing at OpenAI/Mistral, 1.1x US-only inference at Anthropic), fast/priority tiers and long-context surcharges.
- DeepSeek uses peak-hour rates as list price; off-peak is half.
