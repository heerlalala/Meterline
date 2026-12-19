<!-- DRAFT written with AI assistance. Edit into your own voice, check every community named still exists and allows posting, and delete this comment. -->
# GTM.md

## Exact target user
A **founding or first AI engineer (or CTO) at a seed to Series A software startup of 10 to 60 people**, whose company has shipped an LLM feature to paying customers and now has a monthly API bill between $2,000 and $30,000. They chose one frontier model at launch, nobody owns the bill, and a cofounder or finance lead has started asking about it. Below about $1,000 a month nothing here is worth their time; above about $30,000 they usually already have a platform team and a vendor conversation going.

## The moment they need this
An invoice jumps (a launch, a new customer with high volume, an agent feature that loops), the CEO or finance asks "why did OpenAI double?", or runway planning puts COGS on a slide. Their searches are concrete: "reduce OpenAI API cost", "LLM cost calculator", "GPT vs Claude cost per request", "prompt caching savings", "Anthropic batch API discount", "cheaper model for classification".

## Where they spend time
Hacker News (Show HN and the comment threads on any model-pricing post), r/LLMDevs, r/LocalLLaMA and r/OpenAI, the MLOps Community Slack, the Latent Space Discord and newsletter, the LangChain and LlamaIndex Discords, Indie Hackers, and X lists of AI engineers and startup CTOs. Each model launch day is a spike of exactly this audience comparing prices.

## First 100 users in 30 days, no paid budget
- **Week 1 (target 15 users): 40 hand-written direct messages.** Find people who publicly complained about LLM bills on X, Reddit or Hacker News, and send each a report built from their own public numbers ("you said 40k chats a month on GPT-class; here is what it looks like itemised"). Ask for feedback, not a signup. This also feeds CUSTOMER_CONVERSATIONS.md.
- **Week 2 (target 35): Show HN** with a plain title and one real, anonymised teardown of a typical workload (including a case where the tool says "you are already efficient"). Be in the comments for six hours.
- **Week 3 (target 30): one post per community** with a concrete finding, for example "classification on a flagship model is the most common overspend; here is the math", linking the tool as the way to check your own. Follow each community's self-promotion rules; ask a moderator first where unclear.
- **Week 4 (target 20): programmatic pages and a price-change post.** Publish static pages per model ("what 1M requests cost on X") that link into the tool, and a short post whenever a provider changes prices. Every shared report URL (with its savings-figure preview card) is the loop that adds the rest.

## A channel only Meterline could use
**Anonymised gateway benchmarks.** Meterline runs a routing gateway, so it sees real outcomes: what share of traffic actually moves to small models, by task type. Publishing "median share of requests safely routed to a small model, by task" gives the tool a data source no calculator has, replaces the assumed routing shares with measured ones, and gives journalists and newsletters a reason to cite it. It also turns every existing customer's usage into top-of-funnel content (with their consent and aggregation).

## What good week-1 numbers look like
For about 1,500 visitors: 35% start the form (about 525), 60% of those finish a report (about 315), 25% leave an email (about 80), 8% of reports show over $1,000 a month in savings (about 25), and 2 to 3 of those request a call. Also: at least 30 reports where someone other than the creator opens the share link (proof the loop works), and the AI-intake fallback rate under 15%. If visitors are high but reports are low, the form is the problem; if reports are high but shares are zero, the result page is not worth sharing.
