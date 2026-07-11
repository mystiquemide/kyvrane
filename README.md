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
Foundation phase: architecture, deterministic engine contract, project memory automation, documentation, and verification pipeline. Live SoSoValue and SoDEX adapters are the next backend phases.
