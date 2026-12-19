# LANDING_COPY.md

## Hero
**Headline (8 words):** Find out what your LLM bill should be

**Subheadline (21 words):** Describe your workload, get an itemised cost breakdown with cheaper models, caching and batch savings. Free, no login, results in seconds.

## Primary CTA
**Itemise my LLM bill** (the button under the intake box on the home page reads "Calculate my savings" once the form is filled).

## Social proof (MOCKED: placeholder quotes, not real customers; replace or remove before launch)
> "Found out our nightly tagging job did not need a frontier model." — *mocked example, platform engineer at a seed-stage startup*

> "The caching line alone paid for a sprint of cleanup." — *mocked example, founding engineer*

Used by teams spending from $500 to $50,000 a month on LLM APIs. *(Mocked figure.)*

## FAQ

**Is my data stored?**
Your form entries are saved in your own browser so a reload does not lose them. When you press Calculate, the workload numbers (models, volumes, token counts) and the result are stored on our server so the report has a shareable link; anyone with that link can see them. Your email, company and role are stored only if you submit them, in a separate table, and are never shown on the public page. The plain-English text you type is sent to an AI provider to fill the form and is not stored by us.

**How accurate is this?**
It is an estimate from published list prices, not a quote. Prices are checked against provider pages (the date is in PRICING_SOURCES.md, and a few are flagged as not re-verified). Model quality is grouped into tiers by judgment plus public benchmarks, so a cheaper recommendation means "likely good enough", not "proven on your data": test it on your own examples first. Caching, batch and routing savings depend on assumptions shown at the bottom of every report.

**Why is it free?**
It is made by Meterline, which sells discounted committed API capacity and a routing gateway. If your report shows large savings we will offer a call; if it shows little, we will say so.

**Does AI calculate my savings?**
No. AI is used only to turn your description into the form, and you review every value before anything is calculated. The numbers come from deterministic code you can read and test.

**What if the AI helper is down or I do not want to use it?**
The form works on its own. If the helper fails, times out or hits its daily limit, you will see a message and can fill in the fields yourself.
