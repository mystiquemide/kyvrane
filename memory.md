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
Backend receipt generation and APIs complete; product interface and browser-local history are next.

## Completed
Concept, architecture, implementation plan, automated repository memory, deterministic policies, trade-notional limits, validated analyze API, SoSoValue and SoDEX adapters, live adapter inputs feeding verdicts, immutable SHA-256 proof receipts, process-local receipt retrieval and replay APIs, and automated coverage.

## Open blockers
SoSoValue Buildathon API access remains unverified.

## Next step
Build the product interface with durable browser-local receipt history.

## Verification
`npm run verify`

<!-- GENERATED_STATE_START -->
## Automatically refreshed repository state
- Updated: 2026-07-11T21:58:54.959Z
- Branch: feat/sodex-adapter
- Previous commit: b0b3b20
- Staged files: README.md, memory.md, progress.txt, src/app/api/receipts/[id]/replay/route.ts, src/app/api/receipts/[id]/route.ts, src/app/api/receipts/route.ts, src/app/api/trades/analyze/route.ts, src/lib/engine/receipt.ts, tests/integration/receipt-routes.test.ts, tests/unit/receipt-store.test.ts, todo.md
<!-- GENERATED_STATE_END -->
