export const PROVIDERS = ["openai", "anthropic", "google", "mistral", "deepseek", "groq"] as const;
export type Provider = (typeof PROVIDERS)[number];

export const TASKS = [
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic",
] as const;
export type TaskType = (typeof TASKS)[number];

export const QUALITIES = ["frontier", "good_enough", "cheapest"] as const;
export type Quality = (typeof QUALITIES)[number];

export const TASK_LABEL: Record<TaskType, string> = {
  chat: "Chat",
  classification_extraction: "Classification / extraction",
  summarisation: "Summarisation",
  code_generation: "Code generation",
  rag_qa: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};
export const QUALITY_LABEL: Record<Quality, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

export type SizeClass = "flagship" | "mid" | "small";
export type TierPreset = "frontier" | "strong" | "efficient" | "open-large";

export interface Model {
  id: string;
  provider: Provider;
  name: string;
  sizeClass: SizeClass;
  preset: TierPreset;
  /** USD per 1M tokens, standard (non-batch) list price */
  input: number;
  output: number;
  /** USD per 1M cached input tokens (cache read). null = no prompt caching offered/verified */
  cacheRead: number | null;
  /** Multiplier on input price to write the cache (1 = no premium) */
  cacheWriteMult: number;
  /** USD per 1M cached tokens per hour of storage (Google explicit caching) */
  cacheStoragePerMTokHour?: number;
  /** Batch price multiplier on input and output (0.5 = 50% off). null = no batch API */
  batchMult: number | null;
  /** true if cache-read price is also discounted by batchMult inside batch jobs */
  batchCacheStacks: boolean;
  sourceUrl: string;
  checkedAt: string;
  /** false = could not confirm against a current official page; shown in docs and flagged */
  verified: boolean;
  note?: string;
}

export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: Quality;
  prefixSharePct: number;
  batchSharePct: number;
}

export interface LineOption {
  modelId: string;
  name: string;
  provider: Provider;
  monthlyCost: number; // with caching + batch applied
  listInput: number;
  listOutput: number;
  tier: number;
  isCurrent: boolean;
  tradeoff: string;
}

export interface LeverBreakdown {
  downgrade: number;
  caching: number;
  batch: number;
  routing: number;
  committed: number;
}

export interface LineResult {
  lineId: string;
  label: string;
  currentModelId: string;
  recommendedModelId: string;
  currentCost: number;
  optimisedCost: number;
  savings: number;
  levers: LeverBreakdown;
  routing: { share: number; targetModelId: string } | null;
  options: LineOption[];
  reason: string;
  notes: string[];
}

export type Verdict = "meterline" | "standard" | "efficient";

export interface ReportResult {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  savingsMonthly: number;
  savingsAnnual: number;
  levers: LeverBreakdown;
  verdict: Verdict;
}

export interface StoredReport {
  id: string;
  createdAt: string;
  lines: WorkloadLine[];
  result: ReportResult;
}
