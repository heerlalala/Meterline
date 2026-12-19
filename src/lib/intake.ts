import { z } from "zod";
import { getModel } from "@/data/models";
import { QUALITIES, TASKS } from "./types";
import { INTAKE_SYSTEM_PROMPT, wrapUserText } from "./prompt";

export const MAX_INTAKE_CHARS = 1500;
export const INTAKE_FIELDS = [
  "modelId", "requestsPerMonth", "inputTokens", "outputTokens", "task", "quality", "prefixSharePct", "batchSharePct",
] as const;

export const IntakeLineSchema = z.object({
  label: z.string().trim().min(1).max(60),
  modelId: z.string().nullable(),
  requestsPerMonth: z.number().int().min(1).max(10_000_000_000),
  inputTokens: z.number().int().min(1).max(2_000_000),
  outputTokens: z.number().int().min(1).max(500_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITIES),
  prefixSharePct: z.number().min(0).max(100),
  batchSharePct: z.number().min(0).max(100),
  inferred: z.array(z.enum(INTAKE_FIELDS)).default([]),
});
export const IntakeSchema = z.object({ lines: z.array(IntakeLineSchema).min(1).max(6) });
export type IntakeLine = z.infer<typeof IntakeLineSchema>;

export type ParseResult = { ok: true; lines: IntakeLine[] } | { ok: false; reason: string };

/** Validate raw LLM text. Never trusts the model: unknown model ids are nulled, everything else must match the schema. */
export function parseIntakeOutput(raw: string): ParseResult {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end <= start) return { ok: false, reason: "The AI reply did not contain JSON." };
  let json: unknown;
  try {
    json = JSON.parse(raw.slice(start, end + 1));
  } catch {
    return { ok: false, reason: "The AI reply was not valid JSON." };
  }
  const parsed = IntakeSchema.safeParse(json);
  if (!parsed.success) return { ok: false, reason: "The AI reply did not match the expected format." };
  const lines = parsed.data.lines.map((l) => {
    if (l.modelId !== null && !getModel(l.modelId)) {
      return { ...l, modelId: null, inferred: Array.from(new Set([...l.inferred, "modelId" as const])) };
    }
    if (l.modelId === null && !l.inferred.includes("modelId")) return { ...l, inferred: [...l.inferred, "modelId" as const] };
    return l;
  });
  return { ok: true, lines };
}

export type IntakeOutcome =
  | { ok: true; lines: IntakeLine[]; costUsd: number }
  | { ok: false; reason: string; costUsd: number };

export interface IntakeDeps {
  apiKey: string | undefined;
  model: string;
  fetchFn?: typeof fetch;
  timeoutMs?: number;
}

/** Price of the model used for intake, USD per 1M tokens, used to meter spend against the daily cap. */
export const INTAKE_PRICE = { input: 0.1, output: 0.5 };
export const INTAKE_MAX_OUTPUT_TOKENS = 1200;

/** Worst-case cost of one intake call, reserved against the daily cap before calling. */
export const WORST_CASE_CALL_USD =
  ((INTAKE_SYSTEM_PROMPT.length / 3 + MAX_INTAKE_CHARS / 2) * INTAKE_PRICE.input +
    INTAKE_MAX_OUTPUT_TOKENS * INTAKE_PRICE.output) / 1_000_000;

export async function runIntake(text: string, deps: IntakeDeps): Promise<IntakeOutcome> {
  if (!deps.apiKey) return { ok: false, reason: "AI intake is not configured. Fill in the form manually.", costUsd: 0 };
  const f = deps.fetchFn ?? fetch;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), deps.timeoutMs ?? 12_000);
  try {
    const res = await f("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": deps.apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: deps.model,
        max_tokens: INTAKE_MAX_OUTPUT_TOKENS,
        system: INTAKE_SYSTEM_PROMPT,
        messages: [{ role: "user", content: wrapUserText(text) }],
      }),
      signal: ctrl.signal,
    });
    if (!res.ok) return { ok: false, reason: "The AI service returned an error. Fill in the form manually.", costUsd: 0 };
    const data = (await res.json()) as {
      content?: { type: string; text?: string }[];
      usage?: { input_tokens?: number; output_tokens?: number };
    };
    const costUsd =
      (((data.usage?.input_tokens ?? 0) * INTAKE_PRICE.input) + ((data.usage?.output_tokens ?? 0) * INTAKE_PRICE.output)) / 1_000_000;
    const raw = (data.content ?? []).map((c) => (c.type === "text" ? c.text ?? "" : "")).join("");
    const parsed = parseIntakeOutput(raw);
    return parsed.ok
      ? { ok: true, lines: parsed.lines, costUsd }
      : { ok: false, reason: `${parsed.reason} Fill in the form manually.`, costUsd };
  } catch (e) {
    const timedOut = e instanceof Error && e.name === "AbortError";
    return {
      ok: false,
      reason: timedOut ? "The AI took too long. Fill in the form manually." : "Could not reach the AI service. Fill in the form manually.",
      costUsd: 0,
    };
  } finally {
    clearTimeout(timer);
  }
}
