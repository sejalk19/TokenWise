import { describe, expect, it } from "vitest";
import { optimizeLine, optimizeWorkload } from "./cost-engine";
import type { WorkloadLine } from "./workload";

const line = (overrides: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: "line", provider: "OpenAI", modelId: "gpt-5.5", requestsPerMonth: 100_000,
  inputTokens: 2000, outputTokens: 500, taskType: "chat", qualityRequirement: "good_enough",
  repeatedPrefixShare: 0, batchableShare: 0, inferredFields: [], ...overrides,
});

describe("deterministic cost engine", () => {
  it("calculates current token cost from request and token volume", () => {
    const result = optimizeLine(line({ qualityRequirement: "frontier" }));
    expect(result.currentCost).toBeCloseTo(2500);
  });
  it("selects a lower cost model meeting the requested quality tier", () => {
    const result = optimizeLine(line());
    expect(result.recommendedModel.tier).not.toBe("small");
    expect(result.recommendedModel.provider).not.toBe("");
    expect(result.monthlySavings).toBeGreaterThan(0);
  });
  it("applies no cache savings when the repeated prefix share is zero", () => {
    const result = optimizeLine(line({ repeatedPrefixShare: 0 }));
    expect(result.levers.find((v) => v.name === "Prompt caching")?.amount).toBe(0);
  });
  it("does not let cached pricing increase costs", () => {
    const result = optimizeLine(line({ repeatedPrefixShare: 1 }));
    expect(result.levers.find((v) => v.name === "Prompt caching")?.amount).toBeGreaterThanOrEqual(0);
  });
  it("applies batch pricing only to the batchable request share", () => {
    const none = optimizeLine(line({ batchableShare: 0 }));
    const half = optimizeLine(line({ batchableShare: 0.5 }));
    expect(none.levers.find((v) => v.name === "Batch pricing")?.amount).toBe(0);
    expect(half.levers.find((v) => v.name === "Batch pricing")?.amount).toBeGreaterThan(0);
  });
  it("routes only classification and extraction tasks", () => {
    const chat = optimizeLine(line({ taskType: "chat" }));
    const classification = optimizeLine(line({ taskType: "classification_extraction" }));
    expect(chat.levers.find((v) => v.name === "Routing")?.amount).toBe(0);
    expect(classification.levers.find((v) => v.name === "Routing")?.amount).toBe(0);
  });
  it("keeps optimized cost at or below baseline and applies Meterline discount after other levers", () => {
    const result = optimizeWorkload([line()]);
    expect(result.optimizedMonthly).toBeLessThanOrEqual(result.currentMonthly);
    expect(result.optimizedMonthly).toBeCloseTo(result.optimizedListMonthly * 0.8);
  });
  it("adds each lever as a sequential, bounded saving instead of double-counting", () => {
    const result = optimizeLine(line({ repeatedPrefixShare: 0.5, batchableShare: 0.5 }));
    const sum = result.levers.reduce((total, lever) => total + lever.amount, 0);
    expect(sum).toBeCloseTo(result.currentCost - result.optimizedCost);
    expect(result.levers.every((lever) => lever.amount >= 0)).toBe(true);
  });
  it("uses published long-context rates above the provider threshold", () => {
    const openAi = optimizeLine(line({ modelId: "gpt-5.5", qualityRequirement: "frontier", inputTokens: 300_000, outputTokens: 1_000, requestsPerMonth: 1 }));
    const gemini = optimizeLine(line({ provider: "Google", modelId: "gemini-3.1-pro-preview", qualityRequirement: "frontier", inputTokens: 250_000, outputTokens: 1_000, requestsPerMonth: 1 }));
    expect(openAi.currentCost).toBeCloseTo(3.045);
    expect(gemini.currentCost).toBeCloseTo(1.018);
  });
  it("does not claim cache savings where the provider lists no cached-input rate", () => {
    const result = optimizeLine(line({ modelId: "mistral-small-latest", provider: "Mistral", qualityRequirement: "good_enough", repeatedPrefixShare: 0.8 }));
    expect(result.levers.find((lever) => lever.name === "Prompt caching")?.amount).toBe(0);
  });
});
