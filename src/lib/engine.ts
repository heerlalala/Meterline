import { MODELS, getModel, tierFor } from "@/data/models";
import type {
  LeverBreakdown, LineOption, LineResult, Model, Quality, ReportResult, TaskType, Verdict, WorkloadLine,
} from "./types";

const M = 1_000_000;

/** Every assumption is surfaced on the results page and in ARCHITECTURE.md. */
export const ASSUMPTIONS = {
  /** Share of cacheable reads that hit the cache in steady traffic. */
  cacheHitRate: 0.85,
  /** Below this volume, cache entries expire between requests and savings are unreliable. */
  minRequestsForCaching: 1000,
  /** Providers only cache prefixes above a minimum size (commonly 1,024 tokens). */
  minPrefixTokens: 1024,
  /** Meterline committed-use discount: flat 20% off list, applied last. */
  committedDiscount: 0.2,
  hoursPerMonth: 730,
  /** Only switch models if the switch cuts cost by at least this much; avoids churn for trivial gains. */
  minSwitchGain: 0.1,
  /** Share of requests that are "easy" enough for a small model, by task. Judgment, not measured. */
  routingShare: {
    chat: 0.4, classification_extraction: 0, summarisation: 0.3, code_generation: 0.2, rag_qa: 0.35, agentic: 0.1,
  } as Record<TaskType, number>,
} as const;

/** Highest (worst) tier number acceptable for each quality requirement. */
export const MAX_TIER: Record<Quality, number> = { frontier: 1, good_enough: 2, cheapest: 3 };
/** Easy requests routed to a small model must still be at least adequate (tier <= 3). */
const ROUTING_MAX_TIER = 3;

interface Opts { cache: boolean; batch: boolean }

export function cachingApplicable(m: Model, l: WorkloadLine): boolean {
  const prefixTokens = (l.inputTokens * l.prefixSharePct) / 100;
  return (
    m.cacheRead !== null &&
    prefixTokens >= ASSUMPTIONS.minPrefixTokens &&
    l.requestsPerMonth >= ASSUMPTIONS.minRequestsForCaching
  );
}

/** Cost of ONE request in dollars. */
function requestCost(m: Model, l: WorkloadLine, batch: boolean, cache: boolean): number {
  const prefix = cache ? (l.inputTokens * l.prefixSharePct) / 100 : 0;
  const fresh = l.inputTokens - prefix;
  const b = batch && m.batchMult !== null ? m.batchMult : 1;
  const pin = m.input * b;
  const pout = m.output * b;
  let cost = (fresh * pin + l.outputTokens * pout) / M;
  if (prefix > 0 && m.cacheRead !== null) {
    const read = batch && m.batchMult !== null && m.batchCacheStacks ? m.cacheRead * b : m.cacheRead;
    const hit = ASSUMPTIONS.cacheHitRate;
    const write = pin * m.cacheWriteMult;
    // Never pay more for a "cached" prefix than for sending it uncached.
    const cachedPerToken = Math.min(hit * read + (1 - hit) * write, pin);
    cost += (prefix * cachedPerToken) / M;
  }
  return cost;
}

/** Monthly cost of a line on a model with the chosen levers applied. */
export function monthlyCost(m: Model, l: WorkloadLine, opts: Opts): number {
  const cache = opts.cache && cachingApplicable(m, l);
  const bs = opts.batch && m.batchMult !== null ? l.batchSharePct / 100 : 0;
  const std = requestCost(m, l, false, cache);
  const bat = bs > 0 ? requestCost(m, l, true, cache) : std;
  let total = l.requestsPerMonth * ((1 - bs) * std + bs * bat);
  if (cache && m.cacheStoragePerMTokHour) {
    const prefix = (l.inputTokens * l.prefixSharePct) / 100;
    total += (prefix / M) * m.cacheStoragePerMTokHour * ASSUMPTIONS.hoursPerMonth;
  }
  return total;
}

const full: Opts = { cache: true, batch: true };
const none: Opts = { cache: false, batch: false };

function tradeoff(m: Model, current: Model, task: TaskType, tier: number, cost: number, currentCost: number): string {
  const parts: string[] = [];
  const curTier = tierFor(current, task);
  if (m.id === current.id) parts.push("Your current model");
  else if (tier > curTier) parts.push(`Quality tier ${tier} vs your ${curTier} for this task: test on your own evals first`);
  else parts.push("Same or better quality tier for this task");
  if (currentCost > 0 && m.id !== current.id) {
    const pct = Math.round((1 - cost / currentCost) * 100);
    parts.push(pct >= 0 ? `${pct}% cheaper at full optimisation` : `${-pct}% more expensive`);
  }
  if (!m.verified) parts.push("price not re-verified");
  return parts.join("; ");
}

export function analyseLine(l: WorkloadLine): LineResult {
  const current = getModel(l.modelId);
  if (!current) throw new Error(`Unknown model: ${l.modelId}`);
  const notes: string[] = [];
  const currentCost = monthlyCost(current, l, none);
  const maxTier = MAX_TIER[l.quality];

  const eligible = MODELS.filter((m) => tierFor(m, l.task) <= maxTier);
  const candidates = eligible.some((m) => m.id === current.id) ? eligible : [...eligible, current];
  const ranked = candidates
    .map((m) => ({ m, cost: monthlyCost(m, l, full) }))
    .sort((a, b) => a.cost - b.cost);

  // Step 1: downgrade. Pick the model that is cheapest AFTER caching+batch, but only switch for a real gain.
  const best = ranked[0];
  const currentFull = monthlyCost(current, l, full);
  const switching = best.m.id !== current.id && best.cost <= currentFull * (1 - ASSUMPTIONS.minSwitchGain);
  const target = switching ? best.m : current;
  if (tierFor(current, l.task) > maxTier) {
    notes.push("Your current model is below the quality you asked for on this task; we did not recommend a more expensive upgrade.");
  }

  // Levers are applied in sequence ON THE TARGET MODEL, so savings on a replaced model are never counted.
  const afterDowngrade = monthlyCost(target, l, none);
  const afterCache = monthlyCost(target, l, { cache: true, batch: false });
  const afterBatch = monthlyCost(target, l, full);

  if (l.prefixSharePct > 0 && afterCache === afterDowngrade) {
    notes.push(
      target.cacheRead === null
        ? `${target.name} has no verified prompt caching, so the repeated prefix is not discounted.`
        : "Caching skipped: prefix under 1,024 tokens or fewer than 1,000 requests a month.",
    );
  }
  if (l.batchSharePct > 0 && target.batchMult === null) notes.push(`${target.name} has no batch API.`);

  // Step 4: routing a share of easy traffic to the cheapest adequate small model.
  let routing: LineResult["routing"] = null;
  let afterRouting = afterBatch;
  const share = l.quality === "frontier" ? 0 : ASSUMPTIONS.routingShare[l.task];
  if (share > 0) {
    const small = MODELS.filter((m) => tierFor(m, l.task) <= ROUTING_MAX_TIER)
      .map((m) => ({ m, cost: monthlyCost(m, l, full) }))
      .sort((a, b) => a.cost - b.cost)[0];
    if (small && small.m.id !== target.id && small.cost < afterBatch) {
      afterRouting = (1 - share) * afterBatch + share * small.cost;
      routing = { share, targetModelId: small.m.id };
    }
  }

  // Step 5: Meterline committed capacity, flat discount on what remains.
  const committed = afterRouting * ASSUMPTIONS.committedDiscount;
  const optimised = afterRouting - committed;

  const levers: LeverBreakdown = {
    downgrade: currentCost - afterDowngrade,
    caching: afterDowngrade - afterCache,
    batch: afterCache - afterBatch,
    routing: afterBatch - afterRouting,
    committed,
  };

  // Top three by cost, but always keep the cheapest same-provider option visible: switching provider has migration cost.
  const eligibleRanked = ranked.filter((r) => tierFor(r.m, l.task) <= maxTier || r.m.id === current.id);
  const topThree = eligibleRanked.slice(0, 3);
  const sameProvider = eligibleRanked.find((r) => r.m.provider === current.provider && r.m.id !== current.id);
  if (sameProvider && !topThree.some((r) => r.m.id === sameProvider.m.id)) topThree[2] = sameProvider;
  const options: LineOption[] = topThree
    .map((r) => {
      const tier = tierFor(r.m, l.task);
      return {
        modelId: r.m.id, name: r.m.name, provider: r.m.provider, monthlyCost: r.cost,
        listInput: r.m.input, listOutput: r.m.output, tier, isCurrent: r.m.id === current.id,
        tradeoff: tradeoff(r.m, current, l.task, tier, r.cost, currentCost),
      };
    });

  const unverified = [target, routing ? getModel(routing.targetModelId) : undefined].filter((m): m is Model => !!m && !m.verified);
  for (const m of unverified) notes.push(`${m.name} pricing could not be re-verified against a current official page; treat this figure as indicative.`);

  const steps: string[] = [];
  if (target.id !== current.id) steps.push(`move from ${current.name} to ${target.name}`);
  if (levers.caching > 0.005 * currentCost) steps.push(`cache the ${l.prefixSharePct}% repeated prefix`);
  if (levers.batch > 0.005 * currentCost) steps.push(`send the ${l.batchSharePct}% that can wait through the batch API`);
  if (routing) steps.push(`route ${Math.round(routing.share * 100)}% of easy requests to ${getModel(routing.targetModelId)?.name}`);
  const reason = steps.length
    ? `${steps[0][0].toUpperCase() + steps[0].slice(1)}${steps.length > 1 ? `, ${steps.slice(1).join(", ")}` : ""}, then apply the 20% committed discount.`
    : "Already close to the cheapest option for this quality bar; only the committed discount applies.";

  return {
    lineId: l.id, label: l.label, currentModelId: current.id, recommendedModelId: target.id,
    currentCost, optimisedCost: optimised, savings: currentCost - optimised, levers, routing, options, reason, notes,
  };
}

export function verdictFor(savingsMonthly: number): Verdict {
  if (savingsMonthly > 1000) return "meterline";
  if (savingsMonthly < 50) return "efficient";
  return "standard";
}

export function analyse(lines: WorkloadLine[]): ReportResult {
  const results = lines.map(analyseLine);
  const sum = (f: (r: LineResult) => number) => results.reduce((a, r) => a + f(r), 0);
  const savingsMonthly = sum((r) => r.savings);
  return {
    lines: results,
    currentMonthly: sum((r) => r.currentCost),
    optimisedMonthly: sum((r) => r.optimisedCost),
    savingsMonthly,
    savingsAnnual: savingsMonthly * 12,
    levers: {
      downgrade: sum((r) => r.levers.downgrade),
      caching: sum((r) => r.levers.caching),
      batch: sum((r) => r.levers.batch),
      routing: sum((r) => r.levers.routing),
      committed: sum((r) => r.levers.committed),
    },
    verdict: verdictFor(savingsMonthly),
  };
}
