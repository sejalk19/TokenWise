# Pricing sources

USD per 1M tokens, standard text API/list rates. Checked 2026-12-16. The dataset is a snapshot, not a live feed; recheck before launch. Google has scheduled price changes on some models effective 2027-01-01, so the current app values should be updated on that date.

## OpenAI
- GPT-5.5: input $5.00 / output $30.00; cached input $0.50; prompts over 272k input tokens use $10 input / $45 output / $1 cached input; Batch factor 0.5. [Official pricing](https://developers.openai.com/api/docs/pricing/) checked 2026-12-16.
- GPT-5.4 mini: input $0.75 / output $4.50; cached input $0.075; Batch factor 0.5. [Official pricing](https://developers.openai.com/api/docs/pricing/) checked 2026-12-16.
- GPT-5.4 nano: input $0.20 / output $1.25; cached input $0.02; Batch factor 0.5. [Official pricing](https://developers.openai.com/api/docs/pricing/) checked 2026-12-16.

## Anthropic
- Claude Opus 5.5: input $4.00 / output $20.00; 1h cache write $8.00, cache read $0.40; Batch factor 0.5. [Official pricing](https://platform.claude.com/docs/en/about-claude/pricing) checked 2026-12-16.
- Claude Sonnet 5.5: input $2.00 / output $10.00; 1h cache write $4.00, cache read $0.20; Batch factor 0.5. [Official pricing](https://platform.claude.com/docs/en/about-claude/pricing) checked 2026-12-16.
- Claude Haiku 5.5: input $0.10 / output $0.50; 1h cache write $0.20, cache read $0.01; Batch factor 0.5. [Official pricing](https://platform.claude.com/docs/en/about-claude/pricing) checked 2026-12-16.

## Google Gemini
- Gemini 3.1 Pro Preview: input $2.00 / output $12.00 for prompts up to 200k tokens; long-context ($>200k) input $4.00 / output $18.00; cached input $0.20 / $0.40 by context tier; cache creation at input price; storage $4.50 per 1M token-hour. [Official pricing](https://ai.google.dev/gemini-api/docs/pricing) checked 2026-12-16.
- Gemini 3.6 Flash: input $0.75 / output $3.75 through 2026-12-31; cached input $0.075; cache creation at input price; storage $0.50 per 1M token-hour; batch input/output rates are 50% of standard. [Official pricing](https://ai.google.dev/gemini-api/docs/pricing) checked 2026-12-16.
- Gemini 3.1 Flash-Lite: input $0.25 / output $1.50; cached input $0.025; batch input/output rates are 50% of standard. [Official pricing](https://ai.google.dev/gemini-api/docs/pricing) checked 2026-12-16.
- Gemini context-cache storage is billed separately by token-hour. The engine approximates one hour of storage and cache creation amortized across 100 requests; real traffic cadence may materially change that result. Gemini 3.6 Flash storage rises to $1.00 on January 1, 2027; update then.

## Mistral
- Mistral Large 4: input $0.70 / output $2.10; cached input $0.07; batch factor 0.5. [Official pricing](https://docs.mistral.ai/inference/pricing/) checked 2026-12-16.
- Mistral Small 4: input $0.15 / output $0.60; no cached input price listed; batch factor 0.5. [Official pricing](https://docs.mistral.ai/inference/pricing/) checked 2026-12-16.
- Ministral 3 3B: input $0.10 / output $0.10; no cached input price listed; batch factor 0.5. [Official pricing](https://docs.mistral.ai/inference/pricing/) checked 2026-12-16.

## DeepSeek
- DeepSeek V4 Pro: input $1.32 / output $3.96 peak rate; cached input $0.044 peak rate. [Official pricing](https://api-docs.deepseek.com/quick_start/pricing/) checked 2026-12-16.
- DeepSeek Flash: input $0.30 / output $1.20 peak rate; cached input $0.006 peak rate. [Official pricing](https://api-docs.deepseek.com/quick_start/pricing/) checked 2026-12-16.
- DeepSeek rates vary by peak/off-peak time. The app currently uses the peak rate as a conservative estimate. Official docs currently expose two distinct text model IDs; a third was deliberately not fabricated.

## Groq hosted open-weight models
- GPT-OSS 120B: input $0.33 / output $0.71; cached input $0.17. [Official model pricing](https://console.groq.com/docs/models) checked 2026-12-16.
- GPT-OSS 20B: input $0.17 / output $0.36. [Official model pricing](https://console.groq.com/docs/models) checked 2026-12-16.
- Qwen 3.8 27B: input $0.80 / output $4.00. [Official model pricing](https://console.groq.com/docs/models) checked 2026-12-16.
- No cache or batch savings are assumed for Groq models because they are not in the current source snapshot's applicable priced features.
