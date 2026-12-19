import { LeadSchema } from "@/lib/schema";
import { allow, getReport, saveLead } from "@/lib/store";
import { clientIp, json, readJson } from "@/lib/http";
import { sendReportEmail } from "@/lib/email";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const parsed = LeadSchema.safeParse(await readJson(req, 5_000));
  if (!parsed.success) return json({ ok: false, reason: "Enter a valid email address." }, 400);
  const lead = parsed.data;
  if (lead.website) return json({ ok: true, emailed: false }); // honeypot tripped: pretend success, store nothing
  if (!(await allow("lead", clientIp(req), 5, 3600))) return json({ ok: false, reason: "Too many sign-ups from your network. Try again later." }, 429);

  const report = await getReport(lead.reportId);
  if (!report) return json({ ok: false, reason: "That report no longer exists." }, 404);

  try {
    await saveLead(lead);
  } catch {
    return json({ ok: false, reason: "Could not save your details. Please try again." }, 500);
  }
  const emailed = lead.kind === "report" ? await sendReportEmail(lead.email, report) : false;
  return json({ ok: true, emailed });
}
