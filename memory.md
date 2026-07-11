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
- Updated: 2026-07-11T16:15:51.934Z
- Branch: feat/sosovalue-adapter
- Previous commit: 85eadf5
- Staged files: src/lib/adapters/sosovalue/server.ts, tests/unit/adapters/sosovalue.test.ts
<!-- GENERATED_STATE_END -->
