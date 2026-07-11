# Kyvrane

**Every trade must prove itself.**

Kyvrane is a pre-execution firewall for AI-assisted crypto trading. It verifies SoSoValue evidence, models SoDEX execution conditions, and applies deterministic policies before returning `APPROVE`, `REVIEW`, or `BLOCK`.

## Why it exists
A trade can look profitable before slippage, fees, market impact, stale evidence, and contradictions are considered. Kyvrane converts an agent proposal into an auditable Trade Proof Receipt before capital moves.

## Sponsor integration
- **SoSoValue:** timestamped news, market, sector, macro, and SSI evidence
- **SoDEX:** order-book depth, spread, estimated fill, slippage, and optional testnet execution

The foundation currently contains sponsor adapter contracts. Live API access is not claimed until credentials are configured and verified.

## Quickstart
```bash
npm install
npm run setup:hooks
cp .env.example .env.local
npm run dev
```

## Verification
```bash
npm run verify
```

## Repository memory
`memory.md` contains durable project state. The versioned pre-commit hook calls `scripts/update-memory.mjs`, replaces only its generated section, stages the result, and verifies the project. Human-maintained sections are preserved.

## Build status
The backend is operational: deterministic execution math, severity-aware `APPROVE` / `REVIEW` / `BLOCK` policies, trade-notional controls, request validation, SoSoValue evidence normalization, SoDEX fill/slippage modeling, immutable proof receipts, receipt retrieval/replay APIs, and automated tests. Live sponsor endpoint access remains unverified; adapters expose explicit `live` or `demo` source metadata.

## Analyze API

`POST /api/trades/analyze` accepts a validated proposal, obtains configured sponsor data, evaluates deterministic policy, persists a process-local immutable receipt, and returns both the verdict and receipt. Invalid JSON or financially invalid values return a generic `400` response without leaking request data or internal errors.

## Receipt APIs

- `GET /api/receipts` lists receipts newest first.
- `GET /api/receipts/:id` retrieves one receipt.
- `POST /api/receipts/:id/replay` reevaluates the captured assessment while retaining its source metadata.

Receipt hashes are deterministic SHA-256 hashes of canonical receipt content. IDs are unique UUIDs. The backend repository is process-local by design for the current MVP; durable user history will be browser-local in the interface phase, matching the product architecture.
