"use client";

import { useState } from "react";

type Kind = "report" | "price_alert" | "call";

export function LeadForm({ reportId, kind, heading, button }: { reportId: string; kind: Kind; heading: string; button: string }) {
  const [state, setState] = useState<{ status: "idle" | "busy" | "done" | "err"; text?: string }>({ status: "idle" });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState({ status: "busy" });
    try {
      const res = await fetch("/api/lead", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({
          reportId, kind, email: f.get("email"), company: f.get("company") ?? "", role: f.get("role") ?? "",
          spendBand: f.get("spendBand") ?? "", website: f.get("website") ?? "",
        }),
      });
      const data = (await res.json()) as { ok: boolean; reason?: string; emailed?: boolean };
      if (!data.ok) return setState({ status: "err", text: data.reason ?? "Something went wrong." });
      setState({
        status: "done",
        text: kind === "report" && !data.emailed ? "Saved. We could not send the email right now, so bookmark this page." : kind === "report" ? "Sent. Check your inbox for the link." : kind === "call" ? "Thanks. Meterline will reach out to book a call." : "Done. We will email you when prices change for your stack.",
      });
    } catch {
      setState({ status: "err", text: "Network error. Please try again." });
    }
  }

  if (state.status === "done") return <div className="msg" role="status">{state.text}</div>;
  const id = `lead-${kind}`;
  return (
    <form onSubmit={submit} style={{ position: "relative" }}>
      <h3>{heading}</h3>
      <div className="row">
        <div><label htmlFor={`${id}-email`}>Email</label><input id={`${id}-email`} name="email" type="email" required autoComplete="email" /></div>
        <div><label htmlFor={`${id}-company`}>Company (optional)</label><input id={`${id}-company`} name="company" autoComplete="organization" maxLength={120} /></div>
        <div><label htmlFor={`${id}-role`}>Role (optional)</label><input id={`${id}-role`} name="role" autoComplete="organization-title" maxLength={80} /></div>
        <div>
          <label htmlFor={`${id}-band`}>Monthly LLM spend (optional)</label>
          <select id={`${id}-band`} name="spendBand" defaultValue="">
            <option value="">Prefer not to say</option><option value="<1k">Under $1k</option><option value="1k-10k">$1k to $10k</option>
            <option value="10k-50k">$10k to $50k</option><option value="50k+">Over $50k</option>
          </select>
        </div>
      </div>
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <p><button className="btn" type="submit" disabled={state.status === "busy"}>{state.status === "busy" ? "Sending…" : button}</button></p>
      {state.status === "err" && <div className="msg err" role="alert">{state.text}</div>}
    </form>
  );
}
