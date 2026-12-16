import type { WorkloadLine } from "./workload";

export type Model = {
  id: string; name: string; provider: string; tier: "frontier" | "mid" | "small";
  input: number; output: number; cachedInput?: number; cacheWrite?: number; cacheStorage?: number;
  longContextThreshold?: number; longContextInput?: number; longContextOutput?: number; longContextCachedInput?: number;
  batchFactor?: number; source: string; qualitySource: string;
};

const benchmark = "https://artificialanalysis.ai/leaderboards/models";
const openai = "https://developers.openai.com/api/docs/pricing/";
const claude = "https://platform.claude.com/docs/en/about-claude/pricing";
const gemini = "https://ai.google.dev/gemini-api/docs/pricing";
const mistral = "https://docs.mistral.ai/inference/pricing/";
const deepseek = "https://api-docs.deepseek.com/quick_start/pricing/";
const groq = "https://console.groq.com/docs/models";

// USD per 1M tokens. Prices are a manually curated public-list snapshot checked 2026-12-16.
export const models: Model[] = [
  { id: "gpt-5.5", name: "GPT-5.5", provider: "OpenAI", tier: "frontier", input: 5, output: 30, cachedInput: 0.5, longContextThreshold: 272_000, longContextInput: 10, longContextOutput: 45, longContextCachedInput: 1, batchFactor: 0.5, source: openai, qualitySource: "https://developers.openai.com/api/docs/models/gpt-5.5" },
  { id: "gpt-5.4-mini", name: "GPT-5.4 mini", provider: "OpenAI", tier: "mid", input: 0.75, output: 4.5, cachedInput: 0.075, batchFactor: 0.5, source: openai, qualitySource: "https://developers.openai.com/api/docs/models/gpt-5.4-mini" },
  { id: "gpt-5.4-nano", name: "GPT-5.4 nano", provider: "OpenAI", tier: "small", input: 0.2, output: 1.25, cachedInput: 0.02, batchFactor: 0.5, source: openai, qualitySource: "https://developers.openai.com/api/docs/models/gpt-5.4-nano" },
  { id: "claude-opus-5-5", name: "Claude Opus 5.5", provider: "Anthropic", tier: "frontier", input: 4, output: 20, cachedInput: 0.4, cacheWrite: 8, batchFactor: 0.5, source: claude, qualitySource: "https://platform.claude.com/docs/en/models/overview" },
  { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", provider: "Anthropic", tier: "mid", input: 2, output: 10, cachedInput: 0.2, cacheWrite: 4, batchFactor: 0.5, source: claude, qualitySource: "https://platform.claude.com/docs/en/models/overview" },
  { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", provider: "Anthropic", tier: "small", input: 0.1, output: 0.5, cachedInput: 0.01, cacheWrite: 0.2, batchFactor: 0.5, source: claude, qualitySource: "https://platform.claude.com/docs/en/models/overview" },
  { id: "gemini-3.1-pro-preview", name: "Gemini 3.1 Pro", provider: "Google", tier: "frontier", input: 2, output: 12, cachedInput: 0.2, cacheWrite: 2, cacheStorage: 4.5, longContextThreshold: 200_000, longContextInput: 4, longContextOutput: 18, longContextCachedInput: 0.4, source: gemini, qualitySource: "https://ai.google.dev/gemini-api/docs/models" },
  { id: "gemini-3.6-flash", name: "Gemini 3.6 Flash", provider: "Google", tier: "mid", input: 0.75, output: 3.75, cachedInput: 0.075, cacheWrite: 0.75, cacheStorage: 0.5, batchFactor: 0.5, source: gemini, qualitySource: "https://ai.google.dev/gemini-api/docs/models" },
  { id: "gemini-3.1-flash-lite", name: "Gemini 3.1 Flash-Lite", provider: "Google", tier: "small", input: 0.25, output: 1.5, cachedInput: 0.025, cacheWrite: 0.25, cacheStorage: 1, batchFactor: 0.5, source: gemini, qualitySource: "https://ai.google.dev/gemini-api/docs/models" },
  { id: "mistral-large", name: "Mistral Large 4", provider: "Mistral", tier: "frontier", input: 0.7, output: 2.1, cachedInput: 0.07, batchFactor: 0.5, source: mistral, qualitySource: "https://docs.mistral.ai/models/mistral-large-4-0" },
  { id: "mistral-small-latest", name: "Mistral Small 4", provider: "Mistral", tier: "mid", input: 0.15, output: 0.6, batchFactor: 0.5, source: mistral, qualitySource: "https://docs.mistral.ai/models/mistral-small-4-0-26-03" },
  { id: "ministral-3b-latest", name: "Ministral 3 3B", provider: "Mistral", tier: "small", input: 0.1, output: 0.1, batchFactor: 0.5, source: mistral, qualitySource: "https://docs.mistral.ai/models/ministral-3-3b-25-12" },
  { id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", provider: "DeepSeek", tier: "frontier", input: 1.32, output: 3.96, cachedInput: 0.044, source: deepseek, qualitySource: "https://api-docs.deepseek.com/updates/" },
  { id: "deepseek-flash", name: "DeepSeek V4.1 Flash", provider: "DeepSeek", tier: "mid", input: 0.3, output: 1.2, cachedInput: 0.006, source: deepseek, qualitySource: "https://api-docs.deepseek.com/updates/" },
  { id: "openai/gpt-oss-120b", name: "GPT-OSS 120B (Groq)", provider: "Groq", tier: "frontier", input: 0.33, output: 0.71, cachedInput: 0.17, source: groq, qualitySource: benchmark },
  { id: "qwen/qwen3.8-27b", name: "Qwen 3.8 27B (Groq)", provider: "Groq", tier: "mid", input: 0.8, output: 4, source: groq, qualitySource: benchmark },
  { id: "openai/gpt-oss-20b", name: "GPT-OSS 20B (Groq)", provider: "Groq", tier: "small", input: 0.17, output: 0.36, source: groq, qualitySource: benchmark },
];

export const providerModels = (provider: string) => models.filter((model) => model.provider === provider);
export const getModel = (id: string) => models.find((model) => model.id === id) ?? models[0];
export const defaultLine = (): WorkloadLine => ({
  id: crypto.randomUUID(), provider: "OpenAI", modelId: "gpt-5.5", requestsPerMonth: 100_000,
  inputTokens: 2000, outputTokens: 500, taskType: "chat", qualityRequirement: "good_enough",
  repeatedPrefixShare: 0.3, batchableShare: 0.2, inferredFields: [],
});
