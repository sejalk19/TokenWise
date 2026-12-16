# Architecture

## System diagram

```mermaid
flowchart LR
  U[Visitor] --> F[Next.js client workload form]
  F --> L[Versioned localStorage draft]
  F -->|plain English only| I[POST /api/intake]
  I --> Z[Zod validation]
  Z --> G[Gemini API, server side]
  G --> Z
  F -->|reviewed workload| O[POST /api/optimize]
  O --> C[Pure deterministic cost engine]
  C --> P[Curated dated price and tier catalog]
  O --> R[Supabase reports, when configured]
  R --> RP[PII-free public report + dynamic OG card]
  F -->|email after results| LE[POST /api/leads]
  LE --> DB[Private Supabase leads table]
  LE --> E[Resend, when configured]
```

## Data flow

Manual and natural-language entry become the same `WorkloadLine` Zod shape. The intake endpoint accepts up to 1,600 characters, applies per-IP throttling and a reserved daily budget, requests JSON from Gemini, validates its shape, and marks omitted or guessed fields. The client renders those fields as editable estimates. No costs are computed until the user submits the reviewed form.

The optimize endpoint validates the full workload, checks provider/model membership, and calls a pure TypeScript engine. The engine prices each model at USD per million tokens, including modeled long-context rates where listed. It chooses the lowest estimated cost among listed options whose task-tier score meets the selected requirement, applying cache and batch assumptions consistently to comparisons. Cache setup and storage are amortized over 100 reads with a one-hour retention assumption. Routing is not assigned separate savings because the candidate has already been chosen as the lowest-cost model meeting that tier. A separate 20% Meterline scenario is hypothetical and unverified, not a provider guarantee.

The report record contains workload and calculated results only. Lead data is a separate private table and is never loaded into a public report response or OG image. Public report URLs use a random UUID plus random suffix. With no Supabase configuration, calculation remains available but durable public URLs and lead storage return a visible setup message. With no Gemini key, the manual form remains fully available. With no Resend key/sender, a lead can be stored but email delivery is reported as unavailable.

## Stack choice

Next.js 16 App Router provides server route handlers for the secret-bearing integrations and metadata/image routes for share cards. React and TypeScript support typed interactive forms. Tailwind CSS is retained from the starter; Recharts renders the lever chart; Zod is shared by browser and server validation; Vitest covers deterministic calculations and extraction schemas; Supabase stores reports/leads and shared counters; Gemini is restricted to intake; Resend is restricted to report email.

## Cost and latency bounds

The AI route rejects bodies over 16KB and descriptions over 1,600 characters, permits five calls/minute/IP, reserves $0.002 per request in the database-backed $5/day budget, and fails closed in production if Supabase cannot reserve budget. This reservation assumes the fixed Gemini model and prompt/output size; confirm its worst-case cost against the live Gemini rate before deployment. Calculation is synchronous local arithmetic and makes no provider calls. The workload is limited to 12 lines.

The database RPCs atomically consume shared rate-limit windows and budget reservations across server instances. The in-memory fallback is development-only; the Gemini route disables itself in production if persistent budget storage is missing. Set additional provider-side billing alerts and quota restrictions as a second control.

## At 10,000 reports/day

Move report writes behind a queue or edge-compatible persistence layer, add explicit retention and deletion jobs, index `public_id` and creation time, and cache immutable public report payloads and OG images by public ID. Monitor p95 API latency, cache read assumptions, validation failures, abuse throttling, Gemini reservations versus actual bills, and email bounce rates. Add migrations and load tests before changing the synchronous write path. Keep the math package pure so it can be benchmarked and scaled independently.
