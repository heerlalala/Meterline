# RETRO.md

<!--
This file must be in YOUR words and describe YOUR week. Each answer must be 150-400 words. The notes below are true raw material from the
AI-assisted build session; use what applies and add what you actually experienced. Delete this comment when done.

Q1 raw material (hardest bug): After building, a smoke test showed /r/<id> returning 404 right after the report was created, while the
 lead API found the same report. The OG image also silently showed the generic card. Suspected: id generation, then the dynamic route.
 Cause: the dev in-memory store was a module-level Map, and Next.js bundles each route separately, so each route had its own Map.
 Fix: store it on globalThis. Production (Supabase) was never affected. Add how YOU would have found it.
Q2 raw material (reversed decision): The first engine version picked the cheapest tier-eligible model and produced a ~99% saving on a
 chat workload, which is not credible. Added: a 10% minimum gain to switch, a same-provider option always shown in the top three, and
 warnings when a recommendation depends on an unverified price. Say what changed YOUR mind, or use a reversal you really made.
Q3 raw material (intake prompt): The prompt has NOT been run against the live API yet (no key in the build session). You must run the
 five inputs listed in PROMPTS.md, record a real input that broke the first version, and describe the fix. Do not invent one.
Q4 raw material (AI coding tools): An AI assistant wrote most of the first draft of the code and docs. Things it got wrong and a human
 check caught: the module-level Map bug above; fetched pricing pages that were stale copies (Gemini dated June 2026); an
 over-aggressive savings claim. Not trusted with: pricing numbers (must be checked against live pages), tier placements (need
 benchmark evidence), customer conversations (must be real), and the build log. State which tools YOU used and for what.
Q5: your own ratings and one sentence each.
-->

## 1. The hardest bug I hit, and how I found it
TODO (150-400 words)

## 2. A decision I reversed during the week, and what changed my mind
TODO (150-400 words)

## 3. How my intake prompt evolved: one input that broke an early version and how I fixed it
TODO (150-400 words)

## 4. How I used AI coding tools
TODO (150-400 words: which tools, for what, what you did not trust them with, and one time they were wrong and you caught it)

## 5. Self-rating (1 to 10, one sentence of reasoning each)
- Discipline: TODO
- Code quality: TODO
- Design sense: TODO
- Problem-solving: TODO
- Product thinking: TODO
