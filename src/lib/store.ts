import { randomBytes } from "node:crypto";
import type { StoredReport } from "./types";
import type { Lead } from "./schema";

const url = () => process.env.SUPABASE_URL;
const key = () => process.env.SUPABASE_SERVICE_ROLE_KEY;
export const usingSupabase = () => Boolean(url() && key());

// Dev-only fallback. Not shared between serverless instances, so it is NOT suitable for production.
// Kept on globalThis because Next.js bundles each route separately; a module-level Map would be a different Map per route.
interface Mem {
  reports: Map<string, StoredReport>;
  leads: (Lead & { id: string; createdAt: string })[];
  counters: Map<string, number>;
}
const g = globalThis as unknown as { __MeterlineMem?: Mem };
const mem: Mem = (g.__MeterlineMem ??= { reports: new Map(), leads: [], counters: new Map() });

async function sb(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`${url()}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key() as string,
      authorization: `Bearer ${key()}`,
      "content-type": "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
}

export const newId = () => randomBytes(6).toString("base64url");

export async function saveReport(r: StoredReport): Promise<void> {
  if (!usingSupabase()) {
    mem.reports.set(r.id, r);
    return;
  }
  const res = await sb("reports", {
    method: "POST",
    headers: { prefer: "return=minimal" },
    body: JSON.stringify({ id: r.id, created_at: r.createdAt, input: r.lines, result: r.result }),
  });
  if (!res.ok) throw new Error(`saveReport failed: ${res.status}`);
}

export async function getReport(id: string): Promise<StoredReport | null> {
  if (!/^[A-Za-z0-9_-]{4,40}$/.test(id)) return null;
  if (!usingSupabase()) return mem.reports.get(id) ?? null;
  const res = await sb(`reports?id=eq.${encodeURIComponent(id)}&select=id,created_at,input,result&limit=1`);
  if (!res.ok) return null;
  const rows = (await res.json()) as { id: string; created_at: string; input: StoredReport["lines"]; result: StoredReport["result"] }[];
  const row = rows[0];
  return row ? { id: row.id, createdAt: row.created_at, lines: row.input, result: row.result } : null;
}

/** Email and company live only in `leads`, never in `reports`, so the public report page cannot leak them. */
export async function saveLead(lead: Lead): Promise<void> {
  const row = { report_id: lead.reportId, email: lead.email, company: lead.company, role: lead.role, spend_band: lead.spendBand, kind: lead.kind };
  if (!usingSupabase()) {
    mem.leads.push({ ...lead, id: newId(), createdAt: new Date().toISOString() });
    return;
  }
  const res = await sb("leads", { method: "POST", headers: { prefer: "return=minimal" }, body: JSON.stringify(row) });
  if (!res.ok) throw new Error(`saveLead failed: ${res.status}`);
}

/** Atomically add `amount` to a counter and return the new total. Negative amounts allowed (used to settle reservations). */
export async function bump(counterKey: string, amount: number): Promise<number> {
  if (!usingSupabase()) {
    const next = (mem.counters.get(counterKey) ?? 0) + amount;
    mem.counters.set(counterKey, next);
    return next;
  }
  const res = await sb("rpc/bump_counter", { method: "POST", body: JSON.stringify({ p_key: counterKey, p_amount: amount }) });
  if (!res.ok) throw new Error(`bump failed: ${res.status}`);
  return Number(await res.json());
}

/** Fixed-window per-IP limiter. Fails CLOSED if the counter store is unavailable. */
export async function allow(bucket: string, ip: string, max: number, windowSec: number): Promise<boolean> {
  try {
    const window = Math.floor(Date.now() / 1000 / windowSec);
    return (await bump(`rl:${bucket}:${ip}:${window}`, 1)) <= max;
  } catch {
    return false;
  }
}

export const today = () => new Date().toISOString().slice(0, 10);
