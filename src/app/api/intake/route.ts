import { z } from "zod";
import { MAX_INTAKE_CHARS, WORST_CASE_CALL_USD, runIntake } from "@/lib/intake";
import { allow, bump, today } from "@/lib/store";
import { clientIp, json, readJson } from "@/lib/http";

export const runtime = "nodejs";
const Body = z.object({ text: z.string().trim().min(10).max(MAX_INTAKE_CHARS) });
const DAILY_CAP_USD = Math.min(Number(process.env.LLM_DAILY_CAP_USD ?? 2) || 2, 4); // never above $4, assignment limit is $5

const fallback = (reason: string, status = 200) => json({ ok: false, reason, fallback: true }, status);

export async function POST(req: Request) {
  const body = Body.safeParse(await readJson(req, 5_000));
  if (!body.success) return fallback(`Describe your workload in 10 to ${MAX_INTAKE_CHARS} characters, or fill in the form.`, 400);

  if (!(await allow("intake", clientIp(req), 8, 3600))) {
    return fallback("You have used the AI helper several times this hour. Fill in the form manually or try again later.", 429);
  }

  // Reserve worst-case spend BEFORE calling, then settle to the real cost. Race-safe under concurrency.
  const dayKey = `spend:${today()}`;
  let total: number;
  try {
    total = await bump(dayKey, WORST_CASE_CALL_USD);
  } catch {
    return fallback("The AI helper is unavailable right now. Fill in the form manually.");
  }
  if (total > DAILY_CAP_USD) {
    await bump(dayKey, -WORST_CASE_CALL_USD).catch(() => undefined);
    return fallback("The AI helper has hit its daily limit. Fill in the form manually; everything else still works.");
  }

  const outcome = await runIntake(body.data.text, {
    apiKey: process.env.ANTHROPIC_API_KEY,
    model: process.env.LLM_MODEL ?? "claude-haiku-5-5",
  });
  await bump(dayKey, outcome.costUsd - WORST_CASE_CALL_USD).catch(() => undefined);

  return outcome.ok ? json({ ok: true, lines: outcome.lines }) : fallback(outcome.reason);
}
