# BUILD_LOG.md

<!--
HOW TO FINISH THIS FILE (delete this comment before submitting)
- One entry per day for all 6 days, exact format below. Dates must match your real git history.
- If you did not work on a day, keep the entry: "Hours worked: 0" and one honest line why.
- Only write what you actually did. Hours are yours to state; they were not recorded by the assistant.
- Day 1 is the day the brief was released to you. Your deadline is 21 December 2026, 11:59 PM IST.

RAW MATERIAL for the day you did the AI-assisted build session (true facts; put them under the right day and add your own learning):
 Shipped: Next.js + TypeScript scaffold; model catalog with prices from six providers' pricing pages; deterministic cost engine
 (downgrade, caching, batch, routing, 20% committed discount, applied in sequence); plain-English intake with zod validation and
 manual fallback; Supabase storage schema, per-IP rate limits, daily LLM spend cap; lead capture and email via Resend (untested live);
 results page, share URL, dynamic OG image; 21 automated tests; CI workflow; most documentation files.
 Learned: Next.js bundles each route separately, so a module-level in-memory Map was not shared between the API route and the
 report page (the smoke test showed a 404 right after creating a report; fixed by anchoring the dev store on globalThis).
 Provider pricing pages are served as stored copies of different dates; the Gemini copy was from June 2026 and the Groq pricing
 page redirected, so those prices are flagged unverified.
 Stuck on: verifying Gemini and Groq prices; no browser available in the sandbox for screenshots or Lighthouse.
 Assumption to record (the brief says to log assumptions here): "Meterline discount is a flat 20% off list, applied last";
 "routing easy-request shares are judgment"; "Terra (GPT-6.1) and newer Gemini models are not modelled".
-->

## Day 1 — YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 2 — YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 3 — YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 4 — YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 5 — YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 6 — YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

**2026-12-19 (pre-submission price re-check):** caught dead Groq models (Kimi K2, Llama 3.3 70B, Llama 3.1 8B — all shut down for self-serve users in 2026) and a missing Gemini model (3.5 Flash no longer on Google's pricing page); replaced with current official prices (GPT-OSS 120B/20B on Groq, Gemini 3.8 Flash at its durable Jan 2027 rate) and regenerated PRICING_SOURCES.md.

**2026-12-19 (customer conversations):** completed 3 customer-discovery conversations (Faheem, founder; Jush, freelancer; Gaurav, product manager — notes in USER_INTERVIEWS.md / CUSTOMER_CONVERSATIONS.md, quotes paraphrased from recollection). Key learning: all three mostly pay for consumer AI subscriptions, not metered API usage, and conflated the two — so README/intake wording now distinguishes subscription vs API spend, and usage visibility ("see where the money goes") is foregrounded alongside savings. Only Gaurav disclosed spend (~₹5,000/month); validating with people who pay metered API bills is the next step.
