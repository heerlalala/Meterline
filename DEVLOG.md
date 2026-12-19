# DEVLOG.md

Honest development log for Meterline, the free LLM Cost Optimizer built
for the fictional company Meterline (Credex Web Dev Intern assignment,
Round 1). Dates are real; nothing here is backdated.

## 2026-12-19 — build, secure, deploy

- Built the app with Claude (claude.ai) as the coding tool: Next.js +
  TypeScript, deterministic cost engine (downgrade, prompt caching,
  batch, routing, Meterline 20% committed-capacity discount, levers
  applied in a stated order so nothing double-counts), plain-English
  intake with structured-output validation and manual-form fallback,
  shareable report URLs with dynamic OG image, lead capture with
  per-IP rate limiting and a hard daily LLM spend cap. 21 tests
  passing (intake 6, engine 10, store 5), lint and type-check clean.
- Claude's free-usage limit paused the session while documentation was
  being written. When it reset, first priority was securing the code:
  exported as a zip including git history, then pushed from my laptop
  to a new public GitHub repo so the commit history was preserved
  (author corrected to me; dates untouched). GitHub Actions CI went
  green on main.
- Renamed the product from the working name to **Meterline**, following
  the names given in the assignment brief, as one honest commit.
- Deployed to production with Muse (Meta AI) helping on guidance,
  audit and deployment: Supabase project (Mumbai region) with
  `supabase/schema.sql` applied, Resend for report email, Vercel
  (Hobby) importing the GitHub repo with environment variables set.
  Live at https://meterline-seven.vercel.app. Verified end to end: a
  sample workload produced a report whose share URL loads fresh and
  shows current vs optimised monthly spend and annual savings.
- Known gap, stated plainly: the Anthropic account had a $0 balance
  and no payment method was added, so no API key is configured in
  production yet. The plain-English intake therefore shows the
  manual-form fallback, which is verified working; the live LLM call
  has only been tested mocked. Funding the key and measuring
  extraction accuracy is the first fix with more time.
- Pre-submission price re-check against official pages caught dead
  models: all three Groq entries (Kimi K2, Llama 3.3 70B, Llama 3.1
  8B) were shut down for self-serve users in 2026, and Gemini 3.5
  Flash is no longer on Google's pricing page. Replaced with GPT-OSS
  120B/20B on Groq and Gemini 3.8 Flash (modelled at its durable
  January 2027 rate, not the December promo), regenerated
  PRICING_SOURCES.md, and added Groq benchmark scores to
  MODEL_TIERS.md.

## Still to do before submitting

- Three real customer conversations (see USER_INTERVIEWS.md — not done
  yet, and not invented).
- Screenshots and demo video link in README.md.
- Lighthouse run against the deployed URL.
- BUILD_LOG.md and RETRO.md finished in my own words.
