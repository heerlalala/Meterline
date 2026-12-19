# TESTS.md

Total: 21 automated tests (assignment minimum 8: at least 5 on the cost engine, including the no-double-counting proof, and at least 2 on LLM output validation).

All tests are automated and run with vitest. Run them with:

```bash
npm test            # all tests
npx vitest run tests/engine.test.ts   # one file
```

CI runs lint, type-check, tests and a production build on every push to main (`.github/workflows/ci.yml`).


## `tests/engine.test.ts`: Cost engine (deterministic pricing, levers, quality tiers, honesty) (10 tests)

- computes current monthly cost from published per-token prices

- lever savings plus optimised cost always add back up to current cost

- does not double count: caching savings are measured on the recommended model, not the replaced one

- never recommends a model below the requested quality tier

- never recommends something that costs more than the current setup

- skips caching under 1,024 prefix tokens, under 1,000 requests, or on models without caching

- applies batch pricing only to the batchable share and not on models without a batch API

- charges Google's explicit-cache storage fee, which reduces caching savings

- is honest when the setup is already efficient and flags big savings for Meterline

- covers six providers with a flagship, mid and small model where the provider offers them


## `tests/intake.test.ts`: Validation of LLM output and safe fallback when the LLM call fails (6 tests)

- accepts valid JSON, including when wrapped in markdown fences

- nulls model ids that are not in the catalog and marks them as inferred

- rejects non-JSON, wrong types, out-of-range numbers and unknown enums

- returns lines and metered cost on success

- falls back to the manual form on invalid model output, HTTP errors, network errors, timeouts and missing key

- wraps user text as delimited data and the max input length is bounded


## `tests/store.test.ts`: Abuse protection, spend counter, privacy of public reports, payload validation (5 tests)

- per-IP limiter blocks after the maximum and counts each IP separately

- spend counter supports reserve-then-settle so the daily cap holds under concurrency

- never leaks email or company into the stored (public) report

- rejects malformed report ids before they can reach a database query

- validates lead and report payloads strictly


## Not covered by automated tests (be aware)
- Live calls to Supabase, Resend and the Anthropic API (only mocked or in-memory paths are tested).
- React components and the browser UI, accessibility and Lighthouse scores.
- The Open Graph image and report page (checked manually against a local production server; not automated).
