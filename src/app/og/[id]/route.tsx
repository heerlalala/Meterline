import { ImageResponse } from "next/og";
import { fmtUsd } from "@/lib/format";
import { getReport } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const report = await getReport(id);
  const r = report?.result;
  const efficient = r?.verdict === "efficient";
  const big = !r ? "Tokentab" : efficient ? "Already efficient" : fmtUsd(r.savingsAnnual);
  const sub = !r
    ? "Find out what your LLM bill should be"
    : efficient
      ? "No invented savings: this LLM setup is close to the cheapest it can be"
      : "a year in possible LLM savings";
  const ink = "#121821";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ffffff", color: ink, padding: 64, borderLeft: "24px solid #1d3fb8" }}>
        <div style={{ display: "flex", fontSize: 36, fontWeight: 800, color: "#1d3fb8" }}>Tokentab</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: efficient || !r ? 96 : 150, fontWeight: 800, letterSpacing: -4, color: efficient || !r ? ink : "#0a6c45" }}>{big}</div>
          <div style={{ display: "flex", fontSize: 40, color: "#465060", marginTop: 8 }}>{sub}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, borderTop: "3px dashed #c3ccd8", paddingTop: 24 }}>
          <div style={{ display: "flex" }}>{r ? `${fmtUsd(r.currentMonthly)}/mo now → ${fmtUsd(r.optimisedMonthly)}/mo` : "Free, no login"}</div>
          <div style={{ display: "flex", color: "#465060" }}>Check yours at Tokentab</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "cache-control": "public, max-age=3600, s-maxage=86400" } },
  );
}
