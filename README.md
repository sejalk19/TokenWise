# TokenWise

TokenWise is a responsive LLM cost optimizer for engineers and founders. It accepts a multi-line workload by form or plain-English draft, then estimates costs and savings from a curated list-price snapshot with its assumptions visible.

## Demo

- Deployed URL: pending deployment
- Demo video: pending recording
- Screenshots: pending capture of the running app (minimum three for submission)

## Quick start

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and fill the integrations you want. Manual entry and local calculations run without API keys. Supabase is required for durable/public reports and lead storage; Gemini enables natural-language intake; Resend sends saved-report emails.

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Environment variables

| Variable | Required for | Exposure |
|---|---|---|
| `GEMINI_API_KEY` | AI intake | Server only |
| `SUPABASE_URL` | Durable reports, leads, shared rate limits | Server only |
| `SUPABASE_SERVICE_ROLE_KEY` | Server database access | Secret; server only |
| `RESEND_API_KEY` | Email delivery | Secret; server only |
| `RESEND_FROM_EMAIL` | Verified Resend sender | Server only |
| `APP_BASE_URL` | Canonical and emailed report URLs | Server config |

Apply `supabase/schema.sql` in the Supabase SQL editor before enabling reports, leads, or cross-instance limits. If the schema was applied before the service-role table grants were added, also run `supabase/permissions-fix.sql`. Never put the service-role key or Gemini key in a `NEXT_PUBLIC_` variable.

## Deploy

Deploy the repository to Vercel or another Next.js host, set the server environment variables above, apply the Supabase schema, and verify the deployed report path and API routes. Preserve the existing `next.config.ts` Turbopack root setting.

## Decisions

1. **Manual-first reliability:** the cost engine works without Gemini, so an unavailable model API does not block the main product path.
2. **AI only extracts:** Gemini proposes workload fields; users review them; deterministic code owns every cost and recommendation.
3. **One canonical workload shape:** manual and AI entry share Zod validation so parsing differences cannot bypass server checks.
4. **Savings are incremental:** model choice, cache, and batch effects are applied in order. Routing savings are set to zero to avoid counting the same model downgrade twice. An unverified 20% Meterline discount is shown separately as a hypothetical scenario.
5. **No auth before results:** drafts live in local storage; reports and leads are persisted on the server only after calculation or explicit email submission.

## Build status and limitations

See `BUILD_LOG.md`, `ARCHITECTURE.md`, `TESTS.md`, and `PRICING_SOURCES.md`. The price catalog is a dated snapshot and must be rechecked before public launch. DeepSeek currently exposes two documented text models in the source checked; no third distinct tier was invented. Real customer conversations, deployment, screenshots, demo video, and retrospective answers still require actual work by the author.
