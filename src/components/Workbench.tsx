"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MODELS, PROVIDER_LABEL } from "@/data/models";
import { PROVIDERS, QUALITIES, QUALITY_LABEL, TASKS, TASK_LABEL } from "@/lib/types";
import type { Quality, TaskType } from "@/lib/types";
import { ReportRequestSchema } from "@/lib/schema";

const STORAGE_KEY = "Meterline.workload.v1";
const MAX_CHARS = 1500;

interface FormLine {
  id: string;
  label: string;
  modelId: string; // "" = not chosen yet
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: Quality;
  prefixSharePct: number;
  batchSharePct: number;
  inferred: string[];
}

const uid = () => Math.random().toString(36).slice(2, 10);
const blank = (): FormLine => ({
  id: uid(), label: "My workload", modelId: "gpt-6-2-sol", requestsPerMonth: 10000, inputTokens: 1500, outputTokens: 300,
  task: "chat", quality: "good_enough", prefixSharePct: 0, batchSharePct: 0, inferred: [],
});

function loadSaved(): { lines: FormLine[]; text: string } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as { lines?: FormLine[]; text?: string };
    if (!Array.isArray(p.lines) || p.lines.length === 0) return null;
    return { lines: p.lines.slice(0, 6), text: typeof p.text === "string" ? p.text.slice(0, MAX_CHARS) : "" };
  } catch {
    return null;
  }
}

export function Workbench() {
  const router = useRouter();
  const [lines, setLines] = useState<FormLine[]>([blank()]);
  const [text, setText] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState<"" | "intake" | "report">("");
  const [notice, setNotice] = useState<{ kind: "info" | "warn" | "err"; text: string } | null>(null);
  const [needsReview, setNeedsReview] = useState(false);
  const live = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = loadSaved();
    // Restore persisted form state after hydration so the server and client first render match.
    if (saved) { setLines(saved.lines); setText(saved.text); }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines, text })); } catch { /* storage may be blocked */ }
  }, [lines, text, loaded]);

  const patch = (id: string, change: Partial<FormLine>, field?: string) =>
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...change, inferred: field ? l.inferred.filter((f) => f !== field) : l.inferred } : l)));

  async function extract() {
    setBusy("intake"); setNotice(null);
    try {
      const res = await fetch("/api/intake", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }) });
      const data = (await res.json()) as { ok: boolean; reason?: string; lines?: Omit<FormLine, "id">[] };
      if (!data.ok || !data.lines) {
        setNotice({ kind: "warn", text: data.reason ?? "The AI helper could not read that. Fill in the form below instead." });
        return;
      }
      setLines(data.lines.map((l) => ({ ...l, id: uid(), modelId: l.modelId ?? "" })));
      setNeedsReview(true);
      setNotice({ kind: "info", text: "Here is what we understood. Check every value, especially the ones marked guessed, then press Calculate." });
    } catch {
      setNotice({ kind: "warn", text: "Could not reach the AI helper. Fill in the form below instead." });
    } finally {
      setBusy("");
    }
  }

  async function calculate() {
    setNotice(null);
    const missing = lines.find((l) => !l.modelId);
    if (missing) { setNotice({ kind: "err", text: `Choose the model for "${missing.label}" first.` }); return; }
    const payload = { lines: lines.map(({ inferred: _i, ...rest }) => rest) };
    const check = ReportRequestSchema.safeParse(payload);
    if (!check.success) {
      const bad = check.error.issues[0];
      setNotice({ kind: "err", text: `Check the values: ${String(bad.path.slice(-1)[0] ?? "a field")} is missing or out of range.` });
      return;
    }
    setBusy("report");
    try {
      const res = await fetch("/api/report", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(check.data) });
      const data = (await res.json()) as { ok: boolean; id?: string; reason?: string };
      if (!data.ok || !data.id) { setNotice({ kind: "err", text: data.reason ?? "Something went wrong. Please try again." }); setBusy(""); return; }
      router.push(`/r/${data.id}`);
    } catch {
      setNotice({ kind: "err", text: "Network error. Please try again." });
      setBusy("");
    }
  }

  const num = (l: FormLine, field: "requestsPerMonth" | "inputTokens" | "outputTokens" | "prefixSharePct" | "batchSharePct", label: string, hint?: string) => (
    <div key={field}>
      <label htmlFor={`${l.id}-${field}`}>
        {label}
        {l.inferred.includes(field) && <span className="guess">guessed</span>}
      </label>
      <input
        id={`${l.id}-${field}`} className="num" type="number" inputMode="numeric" min={field.endsWith("Pct") ? 0 : 1}
        max={field.endsWith("Pct") ? 100 : undefined} value={Number.isFinite(l[field]) ? l[field] : ""}
        aria-describedby={hint ? `${l.id}-${field}-h` : undefined}
        onChange={(e) => patch(l.id, { [field]: e.target.value === "" ? NaN : Number(e.target.value) } as Partial<FormLine>, field)}
      />
      {hint && <div id={`${l.id}-${field}-h`} className="small">{hint}</div>}
    </div>
  );

  return (
    <>
      <section className="paper" aria-labelledby="intake-h">
        <h2 id="intake-h">Describe it in your own words (optional)</h2>
        <label htmlFor="intake-text">What do you run, how often, and on which model?</label>
        <textarea
          id="intake-text" value={text} maxLength={MAX_CHARS} onChange={(e) => setText(e.target.value)}
          placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
        />
        <div className="counter">{text.length}/{MAX_CHARS}</div>
        <button className="btn" onClick={extract} disabled={busy !== "" || text.trim().length < 10}>
          {busy === "intake" ? "Reading…" : "Fill the form for me"}
        </button>
        <p className="small">An AI model turns your text into the form below. It never calculates costs, and you review every value first. The form works without it.</p>
      </section>

      <div ref={live} aria-live="polite">
        {notice && <div className={`msg ${notice.kind === "warn" ? "warn" : notice.kind === "err" ? "err" : ""}`} role={notice.kind === "err" ? "alert" : "status"}>{notice.text}</div>}
      </div>

      <section aria-labelledby="form-h" className="paper">
        <h2 id="form-h">Your workload{needsReview ? " (review before calculating)" : ""}</h2>
        {lines.map((l, i) => (
          <fieldset key={l.id} className="line-card" style={{ border: "1px dashed var(--line)" }}>
            <legend className="small">Line {i + 1}</legend>
            <div className="row">
              <div>
                <label htmlFor={`${l.id}-label`}>Name</label>
                <input id={`${l.id}-label`} value={l.label} maxLength={60} onChange={(e) => patch(l.id, { label: e.target.value })} />
              </div>
              <div>
                <label htmlFor={`${l.id}-model`}>
                  Current model
                  {(l.inferred.includes("modelId") || !l.modelId) && <span className="guess">{l.modelId ? "guessed" : "choose one"}</span>}
                </label>
                <select id={`${l.id}-model`} value={l.modelId} onChange={(e) => patch(l.id, { modelId: e.target.value }, "modelId")}>
                  <option value="" disabled>Select a model…</option>
                  {PROVIDERS.map((p) => (
                    <optgroup key={p} label={PROVIDER_LABEL[p]}>
                      {MODELS.filter((m) => m.provider === p).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </optgroup>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`${l.id}-task`}>Task{l.inferred.includes("task") && <span className="guess">guessed</span>}</label>
                <select id={`${l.id}-task`} value={l.task} onChange={(e) => patch(l.id, { task: e.target.value as TaskType }, "task")}>
                  {TASKS.map((t) => <option key={t} value={t}>{TASK_LABEL[t]}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor={`${l.id}-quality`}>Quality needed{l.inferred.includes("quality") && <span className="guess">guessed</span>}</label>
                <select id={`${l.id}-quality`} value={l.quality} onChange={(e) => patch(l.id, { quality: e.target.value as Quality }, "quality")}>
                  {QUALITIES.map((q) => <option key={q} value={q}>{QUALITY_LABEL[q]}</option>)}
                </select>
              </div>
            </div>
            <div className="row" style={{ marginTop: 12 }}>
              {num(l, "requestsPerMonth", "Requests per month")}
              {num(l, "inputTokens", "Avg input tokens", "Per request")}
              {num(l, "outputTokens", "Avg output tokens", "Per request")}
              {num(l, "prefixSharePct", "Repeated prefix (%)", "System prompt / shared context, for caching")}
              {num(l, "batchSharePct", "Can wait 24h (%)", "Share of requests, for batch pricing")}
            </div>
            {lines.length > 1 && (
              <p><button className="btn ghost" onClick={() => setLines((ls) => ls.filter((x) => x.id !== l.id))} aria-label={`Remove line ${i + 1}`}>Remove line</button></p>
            )}
          </fieldset>
        ))}
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {lines.length < 6 && <button className="btn ghost" onClick={() => setLines((ls) => [...ls, blank()])}>Add another line</button>}
          <button className="btn" onClick={calculate} disabled={busy !== ""}>{busy === "report" ? "Calculating…" : "Calculate my savings"}</button>
        </div>
        <p className="small">Your inputs are saved in this browser so a reload does not lose them. Nothing is stored on our servers until you press Calculate.</p>
      </section>
    </>
  );
}
