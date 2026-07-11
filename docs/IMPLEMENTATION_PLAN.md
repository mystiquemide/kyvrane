# Kyvrane Implementation Plan

## Architecture

```text
Web UI -> server API routes -> SoSoValue / SoDEX adapters
                         -> deterministic engine -> proof receipt
```

## Structure
- `src/app`: product routes and server API entry points
- `src/components`: trade, evidence, execution, policy, receipt, history, status
- `src/lib/adapters`: sponsor data access and source metadata
- `src/lib/engine`: pure calculations, policies, verdicts, receipts
- `src/lib/demo-data`: clearly labelled reproducible scenarios
- `tests`: unit and integration verification

## Backend-first build order
1. Deterministic engine and exhaustive unit tests
2. SoSoValue adapter and evidence normalization
3. SoDEX adapter and fill/slippage model
4. API orchestration and integration tests
5. Product UI and receipt history
6. Deployment, browser QA, three verdict scenarios
7. Optional SoDEX testnet execution

## Judge-facing 90 seconds
- 0–10s: AI proposes ETH trade
- 10–30s: SoSoValue evidence reveals stale/contradictory source
- 30–48s: SoDEX execution costs reduce expected return
- 48–65s: deterministic `BLOCK` receipt with reason codes
- 65–80s: valid smaller trade receives `APPROVE`
- 80–90s: receipt history proves auditability

## Gate
Every phase updates `memory.md`, passes `npm run verify`, includes the required co-author trailer, pushes to GitHub, and leaves the branch synchronized.
