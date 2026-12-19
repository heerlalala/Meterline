import { analyse } from "@/lib/engine";
import { ReportRequestSchema } from "@/lib/schema";
import { allow, newId, saveReport } from "@/lib/store";
import { clientIp, json, readJson } from "@/lib/http";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const parsed = ReportRequestSchema.safeParse(await readJson(req));
  if (!parsed.success) return json({ ok: false, reason: "Some workload values are missing or out of range." }, 400);
  if (!(await allow("report", clientIp(req), 30, 3600))) return json({ ok: false, reason: "Too many reports from your network. Try again in an hour." }, 429);

  const lines = parsed.data.lines;
  const result = analyse(lines);
  const id = newId();
  try {
    await saveReport({ id, createdAt: new Date().toISOString(), lines, result });
  } catch {
    return json({ ok: false, reason: "Could not save the report. Please try again." }, 500);
  }
  return json({ ok: true, id });
}
