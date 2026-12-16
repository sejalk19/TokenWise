import { describe, expect, it } from "vitest";
import { intakeOutputSchema, workloadSchema } from "./workload";

const validLine = { id: "one", provider: "OpenAI", modelId: "gpt-5.5", requestsPerMonth: 100, inputTokens: 1000, outputTokens: 100, taskType: "chat", qualityRequirement: "good_enough", repeatedPrefixShare: 0.3, batchableShare: 0.1, inferredFields: ["inputTokens"] };

describe("intake and workload schema validation", () => {
  it("accepts structured intake and preserves inferred field markers", () => {
    const parsed = intakeOutputSchema.parse({ lines: [{ provider: "Google", inputTokens: 100, inferredFields: ["inputTokens"] }] });
    expect(parsed.lines[0].inferredFields).toContain("inputTokens");
  });
  it("rejects malformed LLM enum values", () => {
    expect(intakeOutputSchema.safeParse({ lines: [{ provider: "UnknownVendor", taskType: "email" }] }).success).toBe(false);
  });
  it("rejects invalid workload shares and counts", () => {
    expect(workloadSchema.safeParse({ lines: [{ ...validLine, repeatedPrefixShare: 1.5 }] }).success).toBe(false);
  });
});
