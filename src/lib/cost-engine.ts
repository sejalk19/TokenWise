import { getModel, models, type Model } from "./catalog";
import type { WorkloadLine } from "./workload";

const requiredTier = { frontier: 3, good_enough: 2, cheapest: 1 } as const;
const taskTiers = {
  chat: { frontier: 3, mid: 2, small: 1 },
  classification_extraction: { frontier: 3, mid: 2, small: 2 },
  summarisation: { frontier: 3, mid: 2, small: 1 },
  code_generation: { frontier: 3, mid: 2, small: 1 },
  rag_qa: { frontier: 3, mid: 2, small: 1 },
  agentic: { frontier: 3, mid: 2, small: 1 },
} as const;
const USD_PER_MILLION = 1_000_000;

function rawCost(line: WorkloadLine, model: Model): number {
  const longContext = model.longContextThreshold !== undefined && line.inputTokens > model.longContextThreshold;
  const inputRate = longContext ? model.longContextInput ?? model.input : model.input;
  const outputRate = longContext ? model.longContextOutput ?? model.output : model.output;
  return line.requestsPerMonth * (line.inputTokens * inputRate + line.outputTokens * outputRate) / USD_PER_MILLION;
}

function cachedCost(line: WorkloadLine, model: Model): number {
  const longContext = model.longContextThreshold !== undefined && line.inputTokens > model.longContextThreshold;
  const inputRate = longContext ? model.longContextInput ?? model.input : model.input;
  const outputRate = longContext ? model.longContextOutput ?? model.output : model.output;
  const cachedRate = longContext ? model.longContextCachedInput ?? model.cachedInput : model.cachedInput;
  const share = cachedRate === undefined ? 0 : line.repeatedPrefixShare;
  const ordinaryInput = line.inputTokens * (1 - share) * inputRate;
  const reads = line.inputTokens * share * (cachedRate ?? inputRate);
  // Explicit caches are amortized over 100 requests and a one-hour retention window.
  const writes = line.inputTokens * share * ((model.cacheWrite ?? inputRate) + (model.cacheStorage ?? 0)) / 100;
  return line.requestsPerMonth * (ordinaryInput + reads + writes + line.outputTokens * outputRate) / USD_PER_MILLION;
}

function costAfterCacheAndBatch(line: WorkloadLine, model: Model): number {
  const cached = Math.min(rawCost(line, model), cachedCost(line, model));
  return cached * (1 - line.batchableShare * (model.batchFactor ? 1 - model.batchFactor : 0));
}

export type LineResult = {
  lineId: string; currentModel: Model; recommendedModel: Model; currentCost: number; optimizedCost: number;
  monthlySavings: number; options: { model: Model; cost: number }[];
  levers: { name: string; amount: number }[]; reason: string;
};

export function optimizeLine(line: WorkloadLine): LineResult {
  const current = getModel(line.modelId);
  const floor = requiredTier[line.qualityRequirement];
  const score = (model: Model) => taskTiers[line.taskType][model.tier];
  const options = models.filter((m) => score(m) >= floor)
    .map((model) => ({ model, cost: costAfterCacheAndBatch(line, model) }))
    .sort((a, b) => a.cost - b.cost).slice(0, 3);
  const candidate = models.filter((m) => score(m) >= floor && costAfterCacheAndBatch(line, m) <= rawCost(line, current))
    .sort((a, b) => costAfterCacheAndBatch(line, a) - costAfterCacheAndBatch(line, b))[0] ?? current;

  const currentCost = rawCost(line, current);
  let cost = rawCost(line, candidate);
  const levers: LineResult["levers"] = [];
  const downgrade = Math.max(0, rawCost(line, current) - cost);
  levers.push({ name: "Model downgrade", amount: downgrade });

  const beforeCache = cost;
  cost = Math.min(cost, cachedCost(line, candidate));
  levers.push({ name: "Prompt caching", amount: beforeCache - cost });

  const beforeBatch = cost;
  const batchDiscount = candidate.batchFactor ? 1 - candidate.batchFactor : 0;
  cost *= 1 - line.batchableShare * batchDiscount;
  levers.push({ name: "Batch pricing", amount: beforeBatch - cost });

  // The recommended candidate is already the cheapest listed model meeting the selected tier.
  // A separate routing discount would therefore double-count the same model downgrade.
  levers.push({ name: "Routing", amount: 0 });
  return {
    lineId: line.id, currentModel: current, recommendedModel: candidate, currentCost,
    optimizedCost: Math.max(0, cost), monthlySavings: Math.max(0, currentCost - cost), options, levers,
    reason: candidate.id === current.id
      ? "This is already the lowest-cost listed model that meets your quality requirement. A separate routing saving is not counted because it would double-count this model choice."
      : `${candidate.name} has the lowest estimated cost among listed models meeting the selected ${line.qualityRequirement.replace("_", " ")} tier, using the cache and batch assumptions shown. Validate quality on your own examples before switching.`,
  };
}

export function optimizeWorkload(lines: WorkloadLine[]) {
  const results = lines.map(optimizeLine);
  const currentMonthly = results.reduce((sum, row) => sum + row.currentCost, 0);
  const optimizedListMonthly = results.reduce((sum, row) => sum + row.optimizedCost, 0);
  const committedMonthly = optimizedListMonthly * 0.8;
  const levers = ["Model downgrade", "Prompt caching", "Batch pricing", "Routing"].map((name) => ({
    name, amount: results.reduce((sum, row) => sum + (row.levers.find((lever) => lever.name === name)?.amount ?? 0), 0),
  }));
  const meterlineDiscount = optimizedListMonthly - committedMonthly;
  const savings = currentMonthly - optimizedListMonthly;
  return {
    lines: results, currentMonthly, optimizedListMonthly, optimizedMonthly: committedMonthly,
    monthlySavings: currentMonthly - committedMonthly, annualSavings: (currentMonthly - committedMonthly) * 12,
    levers: [...levers, { name: "Meterline 20% assumed discount", amount: meterlineDiscount }],
    workloadSavingsBeforeMeterline: savings,
    message: currentMonthly - committedMonthly < 50
      ? "Your current setup is already efficient at these assumptions. We won't invent savings; you can record a price-alert preference, though automatic monitoring is not active yet."
      : currentMonthly - committedMonthly >= 1000
        ? "This estimate exceeds $1,000/month in potential savings, including a hypothetical 20% Meterline discount. Confirm contract eligibility and provider commitment terms before relying on it."
        : "These are estimates from published list prices. Test recommendations against your quality and latency requirements before switching.",
  };
}
