import { fmtUsd } from "@/lib/format";
import type { LeverBreakdown } from "@/lib/types";

const ROWS: { key: keyof LeverBreakdown; label: string }[] = [
  { key: "downgrade", label: "Cheaper model" },
  { key: "caching", label: "Prompt caching" },
  { key: "batch", label: "Batch pricing" },
  { key: "routing", label: "Routing" },
  { key: "committed", label: "Committed (20%)" },
];

/** Plain HTML/CSS bars: no chart library, readable by screen readers, and cheap on bundle size. */
export function LeverChart({ levers }: { levers: LeverBreakdown }) {
  const max = Math.max(...ROWS.map((r) => Math.abs(levers[r.key])), 1);
  return (
    <div role="list" aria-label="Monthly savings by lever">
      {ROWS.map((r) => {
        const v = levers[r.key];
        return (
          <div className="chart-row" role="listitem" key={r.key}>
            <span>{r.label}</span>
            <div className="chart-track" aria-hidden="true">
              <div className={`chart-bar${v < 0 ? " neg" : ""}`} style={{ width: `${(Math.abs(v) / max) * 100}%` }} />
            </div>
            <span className="num" style={{ textAlign: "right" }}>{fmtUsd(v)}</span>
          </div>
        );
      })}
    </div>
  );
}
