# Kyvrane Project Memory

## Product
Kyvrane verifies SoSoValue evidence, SoDEX execution conditions, and deterministic risk policies before an AI-proposed trade can move capital.

**Tagline:** Every trade must prove itself.

## Durable decisions
- User: solo crypto traders and builders running AI-assisted agents.
- Verdicts: `APPROVE`, `REVIEW`, `BLOCK`.
- AI explains; deterministic policy code decides.
- Live and demo data are always visibly labelled.
- MVP excludes custody and real-money autonomous execution.

## Current phase
Deterministic backend engine complete; sponsor adapter implementation is next.

## Completed
Concept, architecture, implementation plan, automated repository memory, severity-based `APPROVE` / `REVIEW` / `BLOCK` policies, trade-notional limits, validated analyze API, and unit/integration coverage.

## Open blockers
SoSoValue Buildathon API access remains unverified.

## Next step
Implement and verify the SoSoValue server-side adapter, then the SoDEX order-book adapter.

## Verification
`npm run verify`

<!-- GENERATED_STATE_START -->
## Automatically refreshed repository state
- Updated: 2026-07-11T15:52:23.826Z
- Branch: main
- Previous commit: 1d6f04e
- Staged files: README.md, memory.md, progress.txt, src/app/api/trades/analyze/route.ts, src/lib/engine/policies.ts, src/lib/engine/verdict.ts, src/lib/schemas/trade-assessment.ts, src/types/trade.ts, tests/integration/analyze-route.test.ts, tests/unit/decision-engine.test.ts, todo.md, vitest.config.ts
<!-- GENERATED_STATE_END -->
