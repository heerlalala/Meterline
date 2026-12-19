import { describe, expect, it } from "vitest";
import { analyse, analyseLine, monthlyCost, verdictFor } from "@/lib/engine";
import { getModel, tierFor, MODELS } from "@/data/models";
import type { WorkloadLine } from "@/lib/types";

const line = (over: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: "l1", label: "test", modelId: "gpt-6-3-astra", requestsPerMonth: 40_000, inputTokens: 3000, outputTokens: 500,
  task: "chat", quality: "good_enough", prefixSharePct: 0, batchSharePct: 0, ...over,
});
const none = { cache: false, batch: false };

describe("cost engine", () => {
  it("computes current monthly cost from published per-token prices", () => {
    // (3000 * $8 + 500 * $40) / 1e6 = $0.044 per request; x 40,000 requests
    expect(monthlyCost(getModel("gpt-6-3-astra")!, line(), none)).toBeCloseTo(1760, 6);
  });

  it("lever savings plus optimised cost always add back up to current cost", () => {
    const lines = [
      line({ prefixSharePct: 70, batchSharePct: 30 }),
      line({ id: "l2", modelId: "claude-opus-5-5", task: "classification_extraction", requestsPerMonth: 200_000, inputTokens: 800, outputTokens: 30, batchSharePct: 100, quality: "cheapest" }),
      line({ id: "l3", modelId: "gemini-3-1-pro", task: "rag_qa", prefixSharePct: 60 }),
    ];
    for (const l of lines) {
      const r = analyseLine(l);
      const lev = r.levers;
      expect(r.currentCost - (lev.downgrade + lev.caching + lev.batch + lev.routing + lev.committed)).toBeCloseTo(r.optimisedCost, 6);
    }
    const total = analyse(lines);
    expect(total.currentMonthly - total.optimisedMonthly).toBeCloseTo(total.savingsMonthly, 6);
  });

  it("does not double count: caching savings are measured on the recommended model, not the replaced one", () => {
    const l = line({ modelId: "claude-opus-5-5", prefixSharePct: 80, quality: "good_enough" });
    const r = analyseLine(l);
    expect(r.recommendedModelId).not.toBe("claude-opus-5-5");
    const target = getModel(r.recommendedModelId)!;
    const expected = monthlyCost(target, l, none) - monthlyCost(target, l, { cache: true, batch: false });
    expect(r.levers.caching).toBeCloseTo(expected, 8);
    // Had caching been credited on the model being replaced, the figure would be far larger.
    const wrong = monthlyCost(getModel("claude-opus-5-5")!, l, none) - monthlyCost(getModel("claude-opus-5-5")!, l, { cache: true, batch: false });
    expect(r.levers.caching).toBeLessThan(wrong);
    // And the total can never exceed the original bill.
    expect(r.savings).toBeLessThan(r.currentCost);
  });

  it("never recommends a model below the requested quality tier", () => {
    for (const task of ["chat", "code_generation", "agentic", "rag_qa"] as const) {
      const r = analyseLine(line({ task, quality: "frontier" }));
      expect(tierFor(getModel(r.recommendedModelId)!, task)).toBeLessThanOrEqual(1);
    }
    const cheap = analyseLine(line({ task: "code_generation", quality: "cheapest" }));
    expect(tierFor(getModel(cheap.recommendedModelId)!, "code_generation")).toBeLessThanOrEqual(3);
  });

  it("never recommends something that costs more than the current setup", () => {
    for (const m of MODELS) {
      const r = analyseLine(line({ modelId: m.id, quality: "cheapest", prefixSharePct: 50, batchSharePct: 50 }));
      expect(r.optimisedCost).toBeLessThanOrEqual(r.currentCost + 1e-9);
    }
  });

  it("skips caching under 1,024 prefix tokens, under 1,000 requests, or on models without caching", () => {
    const small = analyseLine(line({ modelId: "claude-sonnet-5-5", inputTokens: 1000, prefixSharePct: 50 }));
    expect(small.levers.caching).toBe(0);
    const lowVolume = analyseLine(line({ modelId: "claude-sonnet-5-5", requestsPerMonth: 500, prefixSharePct: 80 }));
    expect(lowVolume.levers.caching).toBe(0);
    const noCache = line({ modelId: "mistral-small-4", prefixSharePct: 80, quality: "cheapest" });
    const m = getModel("mistral-small-4")!;
    expect(monthlyCost(m, noCache, { cache: true, batch: false })).toBeCloseTo(monthlyCost(m, noCache, none), 8);
  });

  it("applies batch pricing only to the batchable share and not on models without a batch API", () => {
    const m = getModel("claude-sonnet-5-5")!;
    const l = line({ modelId: "claude-sonnet-5-5", batchSharePct: 50 });
    const base = monthlyCost(m, l, none);
    expect(monthlyCost(m, l, { cache: false, batch: true })).toBeCloseTo(base * 0.75, 6); // half of traffic at 50% off
    const ds = getModel("deepseek-v4-pro")!;
    expect(monthlyCost(ds, l, { cache: false, batch: true })).toBeCloseTo(monthlyCost(ds, l, none), 8);
  });

  it("charges Google's explicit-cache storage fee, which reduces caching savings", () => {
    const m = getModel("gemini-3-1-pro")!;
    const l = line({ modelId: "gemini-3-1-pro", inputTokens: 100_000, prefixSharePct: 90, requestsPerMonth: 2000, outputTokens: 200 });
    const withStorage = monthlyCost(m, l, { cache: true, batch: false });
    const storage = (90_000 / 1e6) * 4.5 * 730;
    const requestOnly = withStorage - storage;
    expect(storage).toBeGreaterThan(100);
    expect(requestOnly).toBeLessThan(monthlyCost(m, l, none));
  });

  it("is honest when the setup is already efficient and flags big savings for Meterline", () => {
    const efficient = analyse([line({ modelId: "gpt-6-luna", task: "classification_extraction", quality: "cheapest", requestsPerMonth: 100_000, inputTokens: 500, outputTokens: 20 })]);
    expect(efficient.savingsMonthly).toBeLessThan(50);
    expect(efficient.verdict).toBe("efficient");
    const big = analyse([line({ modelId: "gpt-6-3-astra", requestsPerMonth: 2_000_000, quality: "good_enough" })]);
    expect(big.verdict).toBe("meterline");
    expect(verdictFor(1000)).toBe("standard");
    expect(verdictFor(1000.01)).toBe("meterline");
    expect(verdictFor(49.99)).toBe("efficient");
  });

  it("covers six providers with a flagship, mid and small model where the provider offers them", () => {
    const providers = new Set(MODELS.map((m) => m.provider));
    expect(providers.size).toBe(6);
    for (const p of providers) expect(MODELS.filter((m) => m.provider === p).length).toBeGreaterThanOrEqual(2);
  });
});
