# ARCHITECTURE.md

## System diagram

```mermaid
flowchart LR
  U[Visitor browser] -->|text, max 1500 chars| I[/api/intake/]
  I -->|per-IP limit, reserve spend| C[(Postgres counters)]
  I -->|prompt + user text as data| L[LLM: Haiku-class]
  L -->|JSON| V{zod schema valid?}
  V -->|yes| U
  V -->|no / timeout / cap hit| F[Manual form fallback message]
  F --> U
  U -->|reviewed lines| R[/api/report/]
  R --> E[Deterministic cost engine]
  E --> S[(Postgres reports)]
  R -->|report id| U
  U --> P[/r/id public page/]
  P --> S
  P --> O[/og/id image/]
  U -->|email + optional fields| G[/api/lead/]
  G --> LD[(Postgres leads)]
  G --> M[Resend email with link]
```

## Data flow: plain English to final report
1. The visitor types a description (max 1,500 characters) or skips this and uses the form. Form state is kept in `localStorage`.
2. `POST /api/intake` checks the per-IP limit (8/hour), reserves worst-case spend against the daily cap, calls the model once with a 12-second timeout, then settles the real cost.
3. The reply is parsed and validated with zod. Unknown model ids become `null` and are flagged. Anything invalid returns `{fallback: true}` and the UI shows a message and the manual form.
4. The visitor reviews and edits the values. Fields the model guessed are marked "guessed" until edited. Nothing is calculated before this.
5. `POST /api/report` re-validates the payload server-side (the client is not trusted), runs `analyse()` in `src/lib/engine.ts`, and stores workload plus result under a random 8-character id. No email or company is in this record.
6. `/r/[id]` renders the report from the stored result. `/og/[id]` renders a 1200x630 share image with the savings figure. The page sets Open Graph and Twitter card tags.
7. `POST /api/lead` stores email and optional fields in a separate `leads` table and sends the link through Resend. A honeypot field and a 5/hour per-IP limit guard it.

## The cost engine (all deterministic)
Per line: current cost → (1) downgrade to the model with the lowest cost after caching and batch among models whose quality tier for that task meets the requirement, only if that is at least 10% cheaper → (2) caching on the recommended model → (3) batch on the share that can wait → (4) routing of an assumed share of easy requests to the cheapest adequate small model (skipped for "must stay frontier") → (5) Meterline 20% flat discount on what remains. Each lever is measured on the model left by the previous one, so a replaced model never earns caching savings. A test asserts the levers sum back to current minus optimised cost.

## Why this stack
Next.js + TypeScript: server routes keep secrets off the client, server rendering gives crawlers real HTML and OG tags for the share loop, and one deploy target keeps the week manageable. zod is the single schema library shared by client and server. Postgres (Supabase) because reports, leads and counters are relational and a hosted free tier exists. No UI kit or chart library, to protect bundle size and accessibility. vitest for fast typed tests.

## How LLM cost and latency are bounded
- Input capped at 1,500 characters; output capped at 1,200 tokens; one call, no retries.
- Cheapest current Anthropic model by default; worst-case call is well under $0.001 (about $0.0004 typical).
- Per-IP limit of 8 intake calls per hour; the counter fails closed (if the counter store is down, the AI is refused, not allowed).
- Hard daily cap `LLM_DAILY_CAP_USD` (default $2, clamped to $4 in code). A call reserves its worst-case cost before running. When the cap is reached the endpoint returns the manual-form fallback and everything else keeps working. The cap resets by UTC date.
- 12-second timeout; on timeout the user sees a message and the form.
- The model has no tools and sees no secrets, so prompt injection can at most produce a different, reviewable workload.

## What I would change for 10,000 reports a day
That is about 7 reports a minute on average with bursts after a launch, so the engine itself is trivial (pure functions, microseconds). The pressure points are elsewhere:
- **Counters:** a single hot `counters` row per window serialises writes. Move rate limiting and the spend counter to Redis (e.g. Upstash) with atomic increments, or to the platform firewall for IP limits.
- **IP identity:** use the platform's trusted client-IP header rather than the first `x-forwarded-for` value, and add a CAPTCHA or proof-of-work on the lead form if abuse appears.
- **OG images:** cache at the CDN and pre-generate on report creation so a viral link does not render thousands of images.
- **Email:** send through a queue with retries instead of inside the request, and add bounce handling.
- **Prices:** move the catalog to a versioned table with `effective_from`, so old reports keep the prices they were computed with and price-change alerts can re-run reports.
- **LLM spend:** 10,000 intake calls a day is roughly $4 at the typical cost, so the cap becomes a product decision rather than a safety limit; use a budget alert per key and a provider-side spend limit as a second fence.
- **Storage:** add a retention policy for old reports and an index on `created_at`; keep leads in a separate schema with stricter access.

## Known weaknesses
The in-memory dev store is not for production. The fixed-window limiter allows brief bursts at window edges. Live Supabase, Resend and Anthropic calls have not been exercised from this codebase yet (only mocked or in-memory paths were tested).
