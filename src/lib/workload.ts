import { z } from "zod";

export const providers = ["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"] as const;
export const taskTypes = ["chat", "classification_extraction", "summarisation", "code_generation", "rag_qa", "agentic"] as const;
export const qualityRequirements = ["frontier", "good_enough", "cheapest"] as const;

export const workloadLineSchema = z.object({
  id: z.string().min(1).max(80),
  provider: z.enum(providers),
  modelId: z.string().min(1).max(100),
  requestsPerMonth: z.number().int().min(1).max(1_000_000_000),
  inputTokens: z.number().int().min(1).max(2_000_000),
  outputTokens: z.number().int().min(1).max(1_000_000),
  taskType: z.enum(taskTypes),
  qualityRequirement: z.enum(qualityRequirements),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  inferredFields: z.array(z.string()).max(10).default([]),
});

export const workloadSchema = z.object({ lines: z.array(workloadLineSchema).min(1).max(12) });
export type WorkloadLine = z.infer<typeof workloadLineSchema>;
export type Workload = z.infer<typeof workloadSchema>;

export const intakeOutputSchema = z.object({
  lines: z.array(z.object({
    provider: z.enum(providers).optional(),
    modelId: z.string().optional(),
    requestsPerMonth: z.number().optional(),
    inputTokens: z.number().optional(),
    outputTokens: z.number().optional(),
    taskType: z.enum(taskTypes).optional(),
    qualityRequirement: z.enum(qualityRequirements).optional(),
    repeatedPrefixShare: z.number().min(0).max(1).optional(),
    batchableShare: z.number().min(0).max(1).optional(),
    inferredFields: z.array(z.string()).default([]),
  })).min(1).max(8),
});

export const leadSchema = z.object({
  reportId: z.string().optional(),
  email: z.string().email().max(254),
  companyName: z.string().max(120).optional(),
  role: z.string().max(100).optional(),
  spendBand: z.enum(["under-500", "500-2k", "2k-10k", "10k-50k", "50k-plus"]).optional(),
  requestCall: z.boolean().optional(),
  priceAlert: z.boolean().optional(),
});
