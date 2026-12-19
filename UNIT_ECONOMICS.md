<!-- DRAFT written with AI assistance. Every number below is an ASSUMPTION, not data. Replace with what you learn from your customer conversations, and delete this comment. -->
# UNIT_ECONOMICS.md

## What a converted customer is worth to Meterline
Meterline resells committed-use API capacity at 20% off list (the assumption in the brief). **Assumption:** Meterline buys that capacity at about 30% off list, leaving a 10-point spread.

- Average converted customer pays Meterline **$5,000/month** (list-equivalent usage of $6,250). Revenue: **$60,000/year**.
- Gross profit = 10% of list-equivalent usage = $625/month = **$7,500/year** (12.5% of revenue).
- Assumed life 24 months, so **lifetime gross profit (LTV) = $15,000**.
- The 30% wholesale discount is the least certain number here; if the true spread is 5 points, LTV halves.

## Funnel assumptions
Visitor → report is not the constraint; report → customer is. Three steps: **h** = share of reports with over $1,000/month savings, **c** = share of those who book a call, **k** = share of calls that sign.

- Broad traffic (Hacker News, communities, search): h = 8%, c = 30%, k = 15%, so report → customer = 0.08 x 0.30 x 0.15 = **0.36%**. Using the more cautious 0.12% observed-style guess from GTM.md week-1 numbers (about 2 calls per 315 reports at k = 15%) gives **0.1%**. I use **0.12%** for broad channels below.
- Hand-picked DM targets (already spending $2k+): h = 40%, c = 30%, k = 15%, so **1.8%**.

## CAC per channel (30 days; founder time valued at $50/hour; no cash spend)

| Channel | Time cost | Reports | Expected customers | CAC per customer |
|---|---|---|---|---|
| Direct messages (10 h) | $500 | 15 | 15 x 1.8% = 0.27 | **$1,850** |
| Show HN (12 h) | $600 | 35 | 35 x 0.12% = 0.042 | **$14,300** |
| Community posts (8 h) | $400 | 30 | 30 x 0.12% = 0.036 | **$11,100** |
| Programmatic pages (20 h) | $1,000 | 20 | 20 x 0.12% = 0.024 | **$41,700** |

Reading this honestly: only targeted outreach pays back (LTV:CAC about 8:1). Broad channels are near or above the $15,000 LTV at first, because a month of traffic produces a fraction of a customer. They only make sense if they feed the share loop, improve the conversion rate, or the content keeps working after the month (SEO pages do, so their cost should be amortised over a year).

## Conversion rates needed to be profitable
Blended cost is about $2,500 per 100 reports, or $25 per report. For LTV:CAC of at least 3 (CAC under $5,000), report → customer must be at least $25 / $5,000 = **0.5%**. That needs roughly h = 10%, c = 30%, k = 15% (0.45%) or better: about 1 in 10 reports showing real savings, 1 in 3 of those taking a call, and 1 in 7 calls signing.

## What must be true for $1M ARR in 18 months
$1,000,000 / $60,000 = **about 17 customers**, all signed with enough time to be live (sales cycles of 2 to 3 months mean signing by month 15). At 0.45% report → customer that is about **3,700 reports**, roughly 250 a month, or 8 a day. At 0.2% it is about 8,500 reports. Also required:
1. Average contract of $5,000+/month (at $3,000 it is 28 customers).
2. A call-to-close rate of 15% sustained, which needs a real sales motion, not only the tool.
3. Meterline can actually buy capacity at a discount deep enough to keep the spread.
4. The share loop works, so reports grow faster than the founder's hours.
5. Customers stay about two years.

**Caveat:** $1M of ARR here is resold API spend, so at this margin it is only about $125,000 of gross profit. The tool is a good lead generator, but the margin assumption decides whether the business is attractive.
