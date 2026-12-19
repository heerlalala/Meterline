# USER_INTERVIEWS.md

## Method

Three customer-discovery conversations completed on 19 December 2026
with people who pay for AI tools: Faheem (startup founder), Jush
(freelancer) and Gaurav (product manager). Each was asked which AI
tools/models they pay for, roughly what they spend, why they chose
those tools, their biggest pain point, whether they have tried cheaper
alternatives, what would make them trust a savings tool, and who else
to talk to.

Quotes below are **paraphrased from recollection**, not verbatim
transcripts, and are labelled that way. They are not presented as
exact words.

**Honest limitation up front:** most of what these three people pay
for is consumer AI subscriptions (Claude Max, ChatGPT Plus, Cursor,
ChatGPT Go, Gemini Student Plan, Merlin, Antigravity, Grok), not
metered API usage. Only Gaurav disclosed a spend figure
(approximately ₹5,000/month). Whether they also pay directly for API
usage, and how the subscription-vs-API distinction changes what
Meterline should optimise, is not yet validated. That gap is recorded
as a finding, not papered over.

## Interview 1 — Faheem, startup founder

- **AI tools used:** Claude Max, ChatGPT Plus, Cursor; experiments
  with other AI tools.
- **Monthly spending:** not disclosed.
- **Why these tools:** alternatives did not offer the environment or
  functionality he needed.
- **Biggest pain point:** paying for multiple AI subscriptions.
- **Tried cheaper alternatives:** yes, but the output did not meet
  his expectations.
- **What builds trust:** quality, efficiency, speed and security.
- **Referrals:** shared contacts of software developers and
  freelancers.
- **Paraphrased quotes from recollection:**
  - "I don't want to work on different AIs for different things. I
    want everything in one place."
  - "I'm paying so much for different AIs."
  - "The environment doesn't work to its full potential."
- **Key insight:** users want an integrated AI environment without
  compromising output quality, speed or security.

## Interview 2 — Jush, freelancer

- **AI tools used:** ChatGPT Go, Gemini Student Plan, Merlin and
  video-editing software.
- **Monthly spending:** not disclosed.
- **Why these tools:** has experimented with different tools; Merlin
  is his primary tool.
- **Biggest pain point:** high pricing.
- **Tried cheaper alternatives:** yes — uses free tools for everyday
  student tasks; free-tier token limits run out quickly.
- **What builds trust:** the product should be free and deliver
  expected outputs.
- **Referrals:** none.
- **Paraphrased quote from recollection:**
  - "I would use it if it is free and gives me the expected outputs."
- **Key insight:** students/freelancers are price-sensitive; free
  access and reliable results are important adoption factors.

## Interview 3 — Gaurav, product manager

- **AI tools used:** Claude, ChatGPT, Antigravity and Grok.
- **Monthly spending:** approximately ₹5,000.
- **Why these tools:** popular tools with larger databases; started
  using them during college.
- **Biggest pain point:** no clear usage visibility, fragmented data
  and too many bugs.
- **Tried cheaper alternatives:** no.
- **What builds trust:** centralised data, speed, automation and less
  manual typing.
- **Referrals:** none.
- **Paraphrased observations from recollection:** he does not know
  how much he uses each tool; his data is scattered across platforms;
  he wants AI to do more work while he types less.
- **Key insight:** a centralised workspace with usage visibility and
  automation could provide value beyond cost optimisation.

## Cross-interview themes

| Theme | Faheem | Jush | Gaurav |
|---|---|---|---|
| High pricing | Yes | Yes | Implied (₹5,000/month spend) |
| Multiple AI tools | Yes | Yes | Yes |
| Output quality matters | Yes | Yes | Not specified |
| Usage-visibility problem | Not specified | Not specified | Yes |
| Data fragmentation | Wants one environment | Not specified | Yes |
| Automation | Not specified | Not specified | Yes |
| Cheaper alternatives | Tried; dissatisfied | Uses free tools; token limits | Not tried |

Five emerging problems: (1) subscription costs across multiple AI
tools; (2) fragmented workflows and switching friction; (3) quality
trade-offs when going cheaper; (4) poor usage visibility; (5) manual
effort users want automated.

## What this changed in the product

- **Subscription vs metered API spend must be distinguished.**
  Meterline's intake and report wording now state explicitly that the
  tool optimises metered LLM API spend, and that consumer AI
  subscriptions (ChatGPT Plus, Claude Max, Cursor etc.) are a
  different cost that this report does not cover. All three
  interviewees conflated the two; without the distinction the savings
  number would mislead exactly the users it is for.
- **Usage visibility is part of the pitch, not just savings.**
  Gaurav's pain (not knowing how much he uses each tool) and Faheem's
  (paying for many tools) argue for the per-line itemised report
  Meterline already produces; LANDING_COPY/README wording leans on
  "see where the money goes" alongside the savings headline.
- **Quality gate before any switch recommendation.** Faheem tried
  cheaper tools and rejected them on output quality; Jush stays only
  if outputs match expectations. This validates Meterline's
  quality-tier gating (only recommend a downgrade within the user's
  stated quality requirement) and argues against cheapest-first
  ranking.
- **Not built (recorded, not claimed):** a unified AI workspace,
  subscription tracking, CSV usage import and team dashboards were
  all suggested by these conversations but are out of scope for this
  MVP; they are next-step hypotheses, not features.

## Limitations

- Only Gaurav disclosed spend (~₹5,000/month); Faheem and Jush did
  not.
- It is not yet established whether all three pay directly for API
  usage or primarily for consumer subscriptions. Consumer
  subscriptions are not the same as metered API spending, and the
  target customer/savings calculation must keep them separate.
- No participant confirmed they would pay for this product.
- These are preliminary qualitative findings from three people, not
  validated market-wide conclusions. The strongest hypothesis —
  a free AI cost-intelligence tool that shows spending, optimisation
  opportunities and alternatives without compromising quality — still
  needs validation with people who pay metered API bills.
- Next interviews should establish: whether people understand the
  subscription-vs-API distinction; whether they know their monthly
  LLM spend; whether they have had unexpected API bills; whether
  they have tried optimising API usage; whether they would trust a
  model-switch recommendation; and whether they would connect API
  accounts to a third-party tool.
