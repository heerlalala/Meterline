import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getModel } from "@/data/models";
import { ASSUMPTIONS } from "@/lib/engine";
import { siteUrl } from "@/lib/email";
import { fmtInt, fmtUsd } from "@/lib/format";
import { getReport } from "@/lib/store";
import { TASK_LABEL, QUALITY_LABEL } from "@/lib/types";
import { LeverChart } from "@/components/LeverChart";
import { LeadForm } from "@/components/LeadForm";
import { ShareBar } from "@/components/ShareBar";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) return { title: "Report not found | Tokentab", robots: { index: false } };
  const r = report.result;
  const title = r.verdict === "efficient" ? "This LLM setup is already efficient" : `${fmtUsd(r.savingsAnnual)} a year in possible LLM savings`;
  const description = `Current spend ${fmtUsd(r.currentMonthly)}/month, optimised ${fmtUsd(r.optimisedMonthly)}/month. Check your own workload on Tokentab.`;
  const image = `${siteUrl()}/og/${id}`;
  return {
    title: `${title} | Tokentab`, description,
    openGraph: { title, description, type: "article", url: `${siteUrl()}/r/${id}`, images: [{ url: image, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) notFound();
  const { result: r, lines } = report;
  const url = `${siteUrl()}/r/${id}`;
  const byId = new Map(lines.map((l) => [l.id, l]));

  return (
    <>
      <section className="paper tear" aria-labelledby="sum-h">
        <h1 id="sum-h" style={{ fontSize: "1.6rem", maxWidth: "none" }}>Your LLM bill, itemised</h1>
        <div className="hero-nums">
          <div><div className="k">You spend today</div><div className="v">{fmtUsd(r.currentMonthly)}<span className="small"> /mo</span></div></div>
          <div><div className="k">Optimised</div><div className="v">{fmtUsd(r.optimisedMonthly)}<span className="small"> /mo</span></div></div>
          <div><div className="k">{r.verdict === "efficient" ? "Possible savings" : "Savings per year"}</div><div className="v save">{fmtUsd(r.savingsAnnual)}</div></div>
        </div>
        <p className="small">{fmtUsd(r.savingsMonthly)} a month. Savings are estimates from list prices; they hold only if the recommended models meet your quality bar on your own tests.</p>
        <ShareBar url={url} text={`My LLM bill could drop by ${fmtUsd(r.savingsAnnual)} a year. Check yours:`} />
      </section>
      <div className="tear-edge" aria-hidden="true" />

      {r.verdict === "meterline" && (
        <section className="cta" aria-labelledby="cta-h">
          <h2 id="cta-h">You could keep more of this with Meterline</h2>
          <p>With savings above $1,000 a month, committed-use capacity and our routing gateway are worth a conversation. The 20% committed discount is already counted above; routing and capacity planning can go further.</p>
          <LeadForm reportId={id} kind="call" heading="Book a call with Meterline" button="Request a call" />
        </section>
      )}
      {r.verdict === "efficient" && (
        <section className="cta neutral" aria-labelledby="eff-h">
          <h2 id="eff-h">This setup is already efficient</h2>
          <p>We found under $50 a month to save, so we are not going to invent more. Prices change often; we can tell you when they move for your stack.</p>
          <LeadForm reportId={id} kind="price_alert" heading="Tell me when prices drop for my stack" button="Notify me" />
        </section>
      )}

      <section className="paper" aria-labelledby="lev-h">
        <h2 id="lev-h">Where the savings come from</h2>
        <LeverChart levers={r.levers} />
        <p className="small">
          Levers are applied in this order, each measured on the model left after the previous step, so nothing is counted twice: (1) switch to the cheapest model that meets your quality bar, (2) cache the repeated prefix, (3) batch what can wait, (4) route easy requests to a small model, (5) Meterline&rsquo;s flat {ASSUMPTIONS.committedDiscount * 100}% committed discount on what remains.
        </p>
      </section>

      <section className="paper" aria-labelledby="lines-h">
        <h2 id="lines-h">Line by line</h2>
        {r.lines.map((lr) => {
          const input = byId.get(lr.lineId);
          const cur = getModel(lr.currentModelId);
          const rec = getModel(lr.recommendedModelId);
          return (
            <article key={lr.lineId} style={{ marginBottom: 28 }}>
              <h3>{lr.label}</h3>
              {input && (
                <p className="small">
                  {fmtInt(input.requestsPerMonth)} requests a month, {fmtInt(input.inputTokens)} in / {fmtInt(input.outputTokens)} out tokens, {TASK_LABEL[input.task].toLowerCase()}, {QUALITY_LABEL[input.quality].toLowerCase()}.
                </p>
              )}
              <div className="scroll">
                <table>
                  <thead><tr><th>Now</th><th>Recommended</th><th className="r">Today</th><th className="r">Optimised</th><th className="r">Saved / mo</th></tr></thead>
                  <tbody><tr>
                    <td>{cur?.name}</td><td>{rec?.name}</td>
                    <td className="r num">{fmtUsd(lr.currentCost)}</td><td className="r num">{fmtUsd(lr.optimisedCost)}</td><td className="r num">{fmtUsd(lr.savings)}</td>
                  </tr></tbody>
                </table>
              </div>
              <p>{lr.reason}</p>
              {lr.notes.map((n) => <div className="msg warn" key={n}>{n}</div>)}
              <h4 style={{ margin: "14px 0 6px" }}>Top options for this line</h4>
              <div className="scroll">
                <table>
                  <thead><tr><th>Model</th><th className="r">List $/1M in / out</th><th className="r">Quality tier</th><th className="r">Monthly*</th><th>Trade-off</th></tr></thead>
                  <tbody>
                    {lr.options.map((o) => (
                      <tr key={o.modelId}>
                        <td>{o.name}{o.isCurrent ? " (current)" : ""}</td>
                        <td className="r num">{o.listInput} / {o.listOutput}</td>
                        <td className="r num">{o.tier}</td>
                        <td className="r num">{fmtUsd(o.monthlyCost)}</td>
                        <td>{o.tradeoff}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          );
        })}
        <p className="small">*With caching and batch applied, before routing and the committed discount. Tier 1 is frontier; tier 4 is not recommended for that task. See MODEL_TIERS.md.</p>
      </section>

      {r.verdict === "standard" && (
        <section className="cta neutral"><LeadForm reportId={id} kind="price_alert" heading="Tell me when prices drop for my stack" button="Notify me" /></section>
      )}

      <section className="paper" aria-labelledby="save-h">
        <h2 id="save-h">Save this report</h2>
        <p>Enter your email and we will send the link. The public link never shows your email or company.</p>
        <LeadForm reportId={id} kind="report" heading="Email me this report" button="Email the report" />
      </section>

      <section className="paper" aria-labelledby="ass-h">
        <h2 id="ass-h">Assumptions behind these numbers</h2>
        <ul className="tight small">
          <li>Prices are standard list prices per 1M tokens from each provider&rsquo;s pricing page (see PRICING_SOURCES.md). Models marked unverified there are indicative.</li>
          <li>Caching assumes {ASSUMPTIONS.cacheHitRate * 100}% of requests read the cache, a prefix of at least {fmtInt(ASSUMPTIONS.minPrefixTokens)} tokens and at least {fmtInt(ASSUMPTIONS.minRequestsForCaching)} requests a month.</li>
          <li>Routing assumes an easy-request share by task (chat 40%, summarisation 30%, RAG 35%, code 20%, agentic 10%, none for classification) and is skipped when you need frontier quality. These shares are judgment, not measurement.</li>
          <li>Meterline&rsquo;s committed discount is a flat 20% off list price, applied last. It is an assumption for this tool, not a quote.</li>
          <li>We only switch models for a gain of at least {ASSUMPTIONS.minSwitchGain * 100}%, and never recommend a model that costs more than your current one.</li>
        </ul>
        <p><a href="/">Run your own workload</a></p>
      </section>
    </>
  );
}
