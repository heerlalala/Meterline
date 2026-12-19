import type { StoredReport } from "./types";
import { fmtUsd } from "./format";

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Sends the report link through Resend. Returns false (never throws) when email is unconfigured or fails. */
export async function sendReportEmail(to: string, report: StoredReport): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const link = `${siteUrl()}/r/${report.id}`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? "Meterline <onboarding@resend.dev>",
        to,
        subject: `Your Meterline report: ${fmtUsd(report.result.savingsAnnual)} a year in possible savings`,
        text: `Your LLM cost report is saved here:\n${link}\n\nCurrent spend: ${fmtUsd(report.result.currentMonthly)}/month. Optimised: ${fmtUsd(report.result.optimisedMonthly)}/month.\n\nThe link is public to anyone who has it, but it never shows your email or company.`,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
