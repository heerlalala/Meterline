# Meterline

Meterline is a free tool that turns a description of your LLM workload into an itemised cost report: what you spend now, which cheaper models would meet your quality bar, which pricing levers (caching, batch, routing) you are missing, and your total monthly and annual savings. It is for engineers and founders who picked one model at launch and never revisited the bill, and it doubles as a lead-generation asset for Meterline (a fictional company created for this assignment). It optimises metered LLM API spend; consumer AI subscriptions (ChatGPT Plus, Claude Max, Cursor etc.) are a different cost and are not covered by the report — a distinction all three customer conversations showed users conflating (see USER_INTERVIEWS.md).

- **Live app:** https://meterline-seven.vercel.app
- **Demo video:** No demo video recorded yet — the live app and screenshots below show the full flow (describe workload → itemised report → shareable link).
- **Lighthouse (mobile, live URL, 19 Dec 2026):** Performance 90, Accessibility 100, Best Practices 96, SEO 100.

## Screenshots

![Meterline home and plain-English intake](docs/screenshots/home.png)

![Meterline itemised cost report](docs/screenshots/report.png)

![Meterline share card with annual savings](docs/screenshots/share-card.png)

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in what you have; every key is optional locally
npm run dev                  # http://localhost:3000
npm run lint && npm run typecheck && npm test && npm run build
```

With no environment variables the app still works end to end: the AI intake falls back to the manual form, storage uses an in-memory dev store, and no email is sent. For production you need Supabase and (for the AI feature and email) the keys below.

### Environment variables

| Variable | Needed for | Notes |
|---|---|---|
| `ANTHROPIC_API_KEY` | Plain-English intake | Server-side only. Without it the form still works. |
| `LLM_MODEL` | Intake model | Default `claude-haiku-5-5`. |
| `LLM_DAILY_CAP_USD` | Spend cap | Default 2, hard-limited in code to 4 (assignment limit is $5/day). |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Reports, leads, rate limits, spend counter | Run `supabase/schema.sql` once. Server-side only. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Report email | Without it, sign-up still saves the lead but no email is sent. |
| `NEXT_PUBLIC_SITE_URL` | Links, OG tags, email links | Your deployed origin, no trailing slash. |

### Deploy (Vercel)
1. Push the repo to GitHub, then "Add New Project" in Vercel and import it (framework: Next.js, no overrides).
2. Create a Supabase project, paste `supabase/schema.sql` into the SQL editor and run it.
3. Add the environment variables above in Vercel (Project → Settings → Environment Variables), then redeploy.
4. Open the live URL, create a report, and check that `/r/<id>` shows a rich preview in a link-preview tester.

### Regenerating docs
`npm run docs` regenerates `PRICING_SOURCES.md` and `PROMPTS.md` from the code so they cannot drift from what the engine uses.

## Decisions (trade-offs and why)

1. **One Next.js app instead of a separate frontend and API.** One repo, one deploy, and the server routes keep the LLM key and database key off the client. The cost is coupling to Next.js conventions; for a six-day build and a shareable-URL product, fewer moving parts won.
2. **AI only at the front door.** The LLM turns text into a structured form that the user reviews; every cost, tier and recommendation is deterministic code. This makes the numbers reproducible and testable, and it means the product works when the LLM is down, capped or wrong.
3. **Rank models by their cost after caching and batch, and only switch for a 10%+ gain.** Ranking by list price alone can pick a model that loses once caching is counted. The threshold stops the tool recommending a migration for a trivial saving, and a same-provider option is always shown because changing provider has a real migration cost.
4. **Reserve-then-settle daily spend cap.** Each intake call reserves its worst-case cost against a daily counter before calling the model, then settles to the real cost. A check-then-spend design would let a burst of parallel requests overshoot the cap.
5. **Supabase over its REST API with `fetch`, no SDK, and counters in Postgres.** Fewer dependencies and one atomic `bump_counter` function serve both rate limits and the spend cap. The trade-off is hand-written queries and a fixed-window limiter (a burst at a window edge can briefly double the allowance).
6. **Plain CSS, system fonts and HTML bars instead of a UI kit and chart library.** Smaller bundle for the Lighthouse target and a chart that screen readers can read, at the cost of more hand-written CSS.

## Known limits
See `ARCHITECTURE.md` (scaling), `PRICING_SOURCES.md` (every price traced to an official page, checked 2026-12-19) and `MODEL_TIERS.md` (tier placements; Groq rows carry benchmark scores, other rows still need benchmark links).
