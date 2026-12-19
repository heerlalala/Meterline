<!-- DRAFT written with AI assistance. Adjust thresholds to your own judgment and delete this comment. -->
# METRICS.md

## North Star: qualified reports per month
A **qualified report** is one that shows over $1,000/month in estimated savings **and** whose creator either left an email or requested a call. It counts the thing Meterline actually sells against: a team with a large, inefficient workload that we can contact. People use this tool a few times a year, so a daily or weekly active measure would reward the wrong behaviour (nagging people back). Reports are also the unit that spreads: each one has a public URL.

## Three input metrics
1. **Form-to-report completion rate** (visitors who start the form and finish a report). It tells us if intake, the AI helper and the form are working. Target 55% or higher.
2. **Share-loop ratio**: visits to report URLs from people other than the creator, per report created. This is the growth loop in one number. Target 0.3 or higher; below 0.1 the result page is not worth sharing.
3. **High-savings capture rate**: of reports over $1,000/month, the share where an email or call request follows. This measures whether the Meterline offer after the results feels earned. Target 25% or higher.

## What I would instrument first
Server-side events only at first, with no third-party analytics script (privacy, and it protects the Lighthouse score). Using the tables we already have, plus a small `events` table:
- `landing_view`, `intake_used`, `intake_fallback` (with reason: cap, timeout, invalid), `report_created` (savings band, number of lines), `report_viewed` (flag: creator or someone else, set by a cookie-free first-view check), `lead_submitted` (kind), `call_requested`.
- Two dashboards in a SQL view: the funnel above, and the cost side (daily LLM spend vs cap, fallback rate).
Capture the savings band, not the raw workload, in events.

## What would make me change direction
- After 500 reports, **fewer than 3% show over $1,000/month in savings**. The audience is wrong (too small); move the target user up-market or change the channel.
- **Share-loop ratio under 0.1 after 200 reports.** The growth loop is not working; redesign the result page and share card before spending effort on distribution.
- **Fallback rate over 30%** or LLM spend repeatedly hitting the cap. Fix the intake before anything else, because it is the first thing visitors touch.
- **Fewer than 1 in 20 call requests turns into a real conversation** after the first 20 calls. The savings estimate is not credible to buyers; the issue is trust in the numbers, so revisit MODEL_TIERS evidence and the customer conversations.
