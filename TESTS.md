# Automated tests

| File | Coverage | Command |
|---|---|---|
| `src/lib/cost-engine.test.ts` | Baseline arithmetic, quality-constrained downgrade, cache zero-share behavior, cache bounds and unsupported pricing, batch eligibility, explicit zero routing, long-context pricing, 20% Meterline scenario, sequential no-double-counting invariant | `npm test` |
| `src/lib/workload.test.ts` | Accept valid structured intake, preserve inferred markers, reject invalid model/task enums, reject out-of-range share/count fields | `npm test` |

The assignment minimum is eight automated tests: this suite defines thirteen. Run `npm test` after each engine change. These tests cover arithmetic/schema behavior; they do not replace browser, integration, deployment, accessibility, or live-provider testing.
