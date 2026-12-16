# Model tiers by task type

These labels communicate a conservative candidate ordering, not a guarantee that a model meets a customer's quality bar. Provider descriptions and public comparison data support the broad positioning; final production choice must be established by an evaluation on the user's own prompts. The app applies: `frontier` required tier → frontier candidates only; `good enough` → mid or frontier; `cheapest` → any catalog tier. For classification/extraction, the smallest catalog tier scores one step higher than its general tier because providers explicitly position small/Flash models for high-volume/simple processing. This is a judgment call, not a published benchmark threshold.

| Provider / tier | Models in catalog | Placement evidence |
|---|---|---|
| OpenAI frontier / mid / small | GPT-5.5 / GPT-5.4 mini / GPT-5.4 nano | [Official model and pricing docs](https://developers.openai.com/api/docs/pricing/) checked 2026-12-16; size-family roles are used as the tier signal. |
| Anthropic frontier / mid / small | Claude Opus 5.5 / Sonnet 5.5 / Haiku 5.5 | [Official model overview](https://platform.claude.com/docs/en/models/overview) describes Opus for demanding long-horizon work, Sonnet as balanced, Haiku for high-volume/latency-sensitive tasks. Checked 2026-12-16. |
| Google frontier / mid / small | Gemini 3.1 Pro / 3.6 Flash / 3.1 Flash-Lite | [Official model descriptions](https://ai.google.dev/gemini-api/docs/models) position Pro for stronger reasoning, Flash for balanced speed/capability, Flash-Lite for cost-efficient high-volume/simple processing. Checked 2026-12-16. |
| Mistral frontier / mid / small | Large 4 / Small 4 / Ministral 3 3B | [Official model overview](https://docs.mistral.ai/getting-started/models/models_overview/) and [pricing catalog](https://docs.mistral.ai/inference/pricing/) checked 2026-12-16; family size and provider-described use are used. |
| DeepSeek frontier / mid | V4 Pro / V4.1 Flash | [Official model update](https://api-docs.deepseek.com/updates/) describes Pro and Flash and reports model benchmark results. Checked 2026-12-16. There are two distinct current text API IDs in the checked docs; no fabricated third smallest model is listed. |
| Groq hosted open-weight frontier / mid / small | GPT-OSS 120B / Qwen 3.8 27B / GPT-OSS 20B | [Groq production model list](https://console.groq.com/docs/models) and [Artificial Analysis leaderboard](https://artificialanalysis.ai/leaderboards/models) checked 2026-12-16. Parameter count and public comparison data inform the ordering; quality is workload-dependent. |

The code uses this task matrix:

| Task | Frontier score | Mid score | Small score |
|---|---:|---:|---:|
| Chat | 3 | 2 | 1 |
| Classification / extraction | 3 | 2 | 2 |
| Summarisation | 3 | 2 | 1 |
| Code generation | 3 | 2 | 1 |
| RAG / Q&A | 3 | 2 | 1 |
| Agentic / multi-step | 3 | 2 | 1 |

The small-tier adjustment for classification/extraction reflects provider positioning for simple high-volume processing, not an evaluated benchmark threshold. It requires human, task-specific evaluation before anyone treats it as a recommendation.
