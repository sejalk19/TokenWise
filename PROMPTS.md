# AI intake prompt

The only LLM feature is turning a short workload description into editable candidate form values. The endpoint asks Gemini for JSON and code validates it using `intakeOutputSchema` and then `workloadSchema` on client submission.

## Prompt

```text
Extract workload estimates from this description. Return JSON only. Do not create more than 5 lines.
Mark every guessed/defaulted field in inferredFields.
Allowed providers: OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq.
Supported models: use the exact provider:model ID pairs supplied below.
Allowed taskType values: chat, classification_extraction, summarisation, code_generation, rag_qa, agentic.
Allowed qualityRequirement values: frontier, good_enough, cheapest.
Shares are decimals from 0 to 1. If counts are absent, estimate conservatively and mark inferred.
Description: {{description}}
```

At runtime, the server inserts the exact current provider/model IDs in place of the supported-model instruction. Gemini requests JSON MIME output; the server parses JSON and applies Zod validation before returning. Omitted fields get explicit defaults and are marked inferred. The user must review or edit the draft before calculation. Raw descriptions are not stored in the report. Never send secrets, credentials, or customer content in the intake text.

## Why these constraints

The prompt bounds line count and uses literal enum names shared with code. The maximum body and text length, low-cost fixed model, per-IP throttling, output schema, daily spend reservation, and manual fallback bound cost and failure impact. Recommendations and cost estimates never come from Gemini.

## Prompt iteration record

No earlier prompt failure was recorded in this implementation session. Capture a real example that fails in testing, the observed output, and the prompt/schema change here; do not invent an iteration story for the submission.
