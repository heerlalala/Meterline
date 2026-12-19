# MODEL_TIERS.md

**Status, stated plainly:** the tier *structure* below is implemented and tested (`PRESET_TIERS` in `src/data/models.ts`). The *evidence* is incomplete. No per-model benchmark scores were retrieved when this file was written, so the "Source to attach" column lists where each placement must be backed up, not a claim that it already is. The brief says "Model X is better" is not a reason; until the links in the last section are filled in from real pages, treat every placement as **judgment**.

## How tiers work
Tier 1 = frontier, 2 = strong, 3 = adequate for simple or medium work, 4 = not recommended for that task. The quality requirement sets the worst tier allowed: "must stay frontier" allows tier 1 only, "good enough is fine" allows 1 to 2, "cheapest that works" allows 1 to 3. Each model uses one of four presets:

| Preset | chat | classification / extraction | summarisation | code generation | RAG / Q&A | agentic |
|---|---|---|---|---|---|---|
| frontier | 1 | 1 | 1 | 1 | 1 | 1 |
| strong | 2 | 1 | 2 | 2 | 2 | 2 |
| open-large | 2 | 1 | 2 | 3 | 2 | 3 |
| efficient | 3 | 2 | 3 | 4 | 3 | 4 |

## Why the presets look like this (judgment, to be defended)
- **Classification and extraction are saturated tasks.** Short, well-specified labelling is where mid-size models typically match flagships, so `strong` and `open-large` models count as tier 1 there and `efficient` models as tier 2. This is the single most consequential assumption in the tool, because it drives the biggest savings. Test it on a labelled sample before acting.
- **Code generation and agentic work separate models most.** Long multi-step tool use compounds small errors, so small models are tier 4 and open-large models tier 3 (usable only when the user says "cheapest that works").
- **Only flagship-class models from OpenAI, Anthropic and Google are tier 1 for every task.** Mistral Large 4 and DeepSeek V4 Pro are placed at `strong` because a conservative placement understates savings rather than overstating them. DeepSeek's own and press claims of frontier parity were not verified.

## Placement table

| Model | Class | Preset | Judgment notes | Source to attach |
|---|---|---|---|---|
| Claude Fable 5.2, Opus 5.5 | flagship | frontier | Anthropic's top two models by price | Anthropic models overview and a coding/agentic leaderboard |
| Claude Sonnet 5.5 | mid | strong | Positioned by Anthropic between flagship and small | Anthropic models overview |
| Claude Haiku 5.5 | small | efficient | Anthropic positions its small model for high-volume work; verify the exact wording | Anthropic models overview |
| GPT-6.3 Astra | flagship | frontier | OpenAI's highest-priced model | OpenAI models page |
| GPT-6.2 Sol | mid | strong | | OpenAI models page |
| GPT-6 Luna | small | efficient | GPT-6.1 Terra is not modelled | OpenAI models page |
| Gemini 3.1 Pro | flagship | frontier | Prices re-verified on Google's pricing page 2026-12-19 | Google models page |
| Gemini 3.8 Flash | mid | strong | Replaces Gemini 3.5 Flash (no longer on Google's pricing page); Google calls it its most intelligent Flash model | Google pricing/models page |
| Gemini 3.1 Flash-Lite | small | efficient | Prices re-verified 2026-12-19 | Google models page |
| Mistral Large 4 | flagship | strong | Deliberately conservative | Mistral models page |
| Mistral 5 Flash, Small 4 | mid | efficient | **Pure judgment from naming and price** | Mistral models page |
| Mistral 5 Nano | small | efficient | | Mistral models page |
| DeepSeek V4 Pro | flagship | strong | Provider has no separate mid model | DeepSeek docs, a public leaderboard |
| DeepSeek Flash | small | efficient | Conservative | DeepSeek docs |
| GPT-OSS 120B (Groq) | flagship | open-large | MMLU 90.0%, SWE-Bench Verified 62.4% (Groq model page, checked 2026-12-19) | https://console.groq.com/docs/models |
| GPT-OSS 20B (Groq) | small | efficient | MMLU 85.3%, SWE-Bench Verified 60.7% (Groq model page). Honest tension: its SWE-Bench score is close to the 120B's, which argues against tier 4 for code; kept at `efficient` as a conservative placement that understates savings | https://console.groq.com/docs/models |

## Where I had to use judgment (all of the above, but especially)
1. The task-specific numbers in the preset table. They come from general experience of how capability differs by task, not from a single benchmark per cell.
2. Mapping providers' marketing names (flagship / mid / small) to tiers.
3. The easy-request share used for routing (chat 40%, summarisation 30%, RAG 35%, code 20%, agentic 10%, none for classification). It is not measured; it is stated on every report.

## TODO before submission: attach real evidence
For each row, open the provider's models page and one public leaderboard and paste the URL and what it shows. Candidate sources (confirm each URL resolves and read the actual scores): the model overview pages in each provider's documentation; LMArena (lmarena.ai); Artificial Analysis (artificialanalysis.ai/models); SWE-bench (swebench.com) for code and agentic; the Berkeley Function Calling Leaderboard (gorilla.cs.berkeley.edu/leaderboard.html) for tool use. If a benchmark does not support a placement, change the preset in `models.ts`, re-run `npm test`, and note the change in BUILD_LOG.md.

Groq note (2026-12-19): Kimi K2 and the Llama 3.x Groq models were shut down for self-serve users in 2026 and replaced above with Groq's recommended GPT-OSS models. Groq's only other text model, Qwen3.8-27B, is preview-only and may be discontinued at short notice, so it is deliberately not modelled.
