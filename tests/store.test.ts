import { describe, expect, it } from "vitest";
import { allow, bump, getReport, saveLead, saveReport } from "@/lib/store";
import { analyse } from "@/lib/engine";
import { LeadSchema, ReportRequestSchema } from "@/lib/schema";
import type { WorkloadLine } from "@/lib/types";

const lines: WorkloadLine[] = [{
  id: "a", label: "Bot", modelId: "gpt-6-2-sol", requestsPerMonth: 10_000, inputTokens: 2000, outputTokens: 300,
  task: "chat", quality: "good_enough", prefixSharePct: 50, batchSharePct: 0,
}];

describe("abuse protection and privacy", () => {
  it("per-IP limiter blocks after the maximum and counts each IP separately", async () => {
    const ip = `test-${Math.random()}`;
    const results = [] as boolean[];
    for (let i = 0; i < 5; i++) results.push(await allow("t", ip, 3, 3600));
    expect(results).toEqual([true, true, true, false, false]);
    expect(await allow("t", `other-${Math.random()}`, 3, 3600)).toBe(true);
  });

  it("spend counter supports reserve-then-settle so the daily cap holds under concurrency", async () => {
    const k = `spend:test-${Math.random()}`;
    const worst = 0.001;
    await bump(k, worst); // reserve
    await bump(k, 0.0002 - worst); // settle to the real cost
    expect(await bump(k, 0)).toBeCloseTo(0.0002, 10);
  });

  it("never leaks email or company into the stored (public) report", async () => {
    const id = `pub${Math.random().toString(36).slice(2, 8)}`;
    await saveReport({ id, createdAt: new Date().toISOString(), lines, result: analyse(lines) });
    await saveLead({ reportId: id, email: "ada@secret-corp.test", company: "Secret Corp", role: "CTO", spendBand: "10k-50k", kind: "report", website: "" });
    const stored = JSON.stringify(await getReport(id));
    expect(stored).not.toMatch(/secret/i);
    expect(stored).not.toMatch(/ada@/);
  });

  it("rejects malformed report ids before they can reach a database query", async () => {
    for (const bad of ["a", "x'; drop table reports;--", "../etc/passwd", "a".repeat(80), ""]) {
      expect(await getReport(bad)).toBeNull();
    }
  });

  it("validates lead and report payloads strictly", () => {
    expect(LeadSchema.safeParse({ reportId: "abcd", email: "nope", kind: "report" }).success).toBe(false);
    expect(LeadSchema.safeParse({ reportId: "abcd", email: "a@b.co", kind: "hack" }).success).toBe(false);
    expect(LeadSchema.parse({ reportId: "abcd", email: " A@B.CO ", kind: "report" }).email).toBe("a@b.co");
    expect(ReportRequestSchema.safeParse({ lines: [] }).success).toBe(false);
    expect(ReportRequestSchema.safeParse({ lines: [{ ...lines[0], modelId: "made-up" }] }).success).toBe(false);
  });
});
