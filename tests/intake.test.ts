import { describe, expect, it, vi } from "vitest";
import { parseIntakeOutput, runIntake, MAX_INTAKE_CHARS } from "@/lib/intake";
import { wrapUserText } from "@/lib/prompt";

const goodLine = {
  label: "Support bot", modelId: "gpt-6-2-sol", requestsPerMonth: 40000, inputTokens: 3000, outputTokens: 400,
  task: "chat", quality: "good_enough", prefixSharePct: 60, batchSharePct: 0, inferred: ["inputTokens"],
};
const good = JSON.stringify({ lines: [goodLine] });

describe("intake output validation", () => {
  it("accepts valid JSON, including when wrapped in markdown fences", () => {
    const r = parseIntakeOutput("```json\n" + good + "\n```");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lines[0].requestsPerMonth).toBe(40000);
  });

  it("nulls model ids that are not in the catalog and marks them as inferred", () => {
    const r = parseIntakeOutput(JSON.stringify({ lines: [{ ...goodLine, modelId: "gpt-4-turbo", inferred: [] }] }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.lines[0].modelId).toBeNull();
      expect(r.lines[0].inferred).toContain("modelId");
    }
  });

  it("rejects non-JSON, wrong types, out-of-range numbers and unknown enums", () => {
    expect(parseIntakeOutput("Sorry, I can't help").ok).toBe(false);
    expect(parseIntakeOutput("{ not json }").ok).toBe(false);
    for (const bad of [
      { ...goodLine, requestsPerMonth: "40k" },
      { ...goodLine, inputTokens: -5 },
      { ...goodLine, prefixSharePct: 140 },
      { ...goodLine, task: "poetry" },
      { ...goodLine, requestsPerMonth: 1.5 },
    ]) {
      expect(parseIntakeOutput(JSON.stringify({ lines: [bad] })).ok).toBe(false);
    }
    expect(parseIntakeOutput(JSON.stringify({ lines: [] })).ok).toBe(false);
    expect(parseIntakeOutput(JSON.stringify({ lines: Array(7).fill(goodLine) })).ok).toBe(false);
  });
});

describe("intake LLM call falls back safely", () => {
  const reply = (text: string, ok = true) =>
    vi.fn().mockResolvedValue({ ok, json: async () => ({ content: [{ type: "text", text }], usage: { input_tokens: 2000, output_tokens: 300 } }) });

  it("returns lines and metered cost on success", async () => {
    const r = await runIntake("a support bot", { apiKey: "k", model: "m", fetchFn: reply(good) as unknown as typeof fetch });
    expect(r.ok).toBe(true);
    expect(r.costUsd).toBeCloseTo((2000 * 0.1 + 300 * 0.5) / 1e6, 10);
  });

  it("falls back to the manual form on invalid model output, HTTP errors, network errors, timeouts and missing key", async () => {
    const invalid = await runIntake("x", { apiKey: "k", model: "m", fetchFn: reply("totally not json") as unknown as typeof fetch });
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) expect(invalid.reason).toMatch(/manually/);

    const http = await runIntake("x", { apiKey: "k", model: "m", fetchFn: reply("", false) as unknown as typeof fetch });
    expect(http.ok).toBe(false);

    const net = await runIntake("x", { apiKey: "k", model: "m", fetchFn: vi.fn().mockRejectedValue(new Error("boom")) as unknown as typeof fetch });
    expect(net.ok).toBe(false);

    const hang = vi.fn((_u: string, init: RequestInit) => new Promise((_res, rej) => {
      init.signal?.addEventListener("abort", () => rej(Object.assign(new Error("aborted"), { name: "AbortError" })));
    }));
    const slow = await runIntake("x", { apiKey: "k", model: "m", timeoutMs: 20, fetchFn: hang as unknown as typeof fetch });
    expect(slow.ok).toBe(false);
    if (!slow.ok) expect(slow.reason).toMatch(/too long/);

    const nokey = await runIntake("x", { apiKey: undefined, model: "m" });
    expect(nokey.ok).toBe(false);
  });

  it("wraps user text as delimited data and the max input length is bounded", () => {
    expect(wrapUserText("hi")).toBe("<description>\nhi\n</description>");
    expect(MAX_INTAKE_CHARS).toBeLessThanOrEqual(2000);
  });
});
