# Kyvrane

**Every trade must prove itself.**

### [Live demo: kyvrane.vercel.app](https://kyvrane.vercel.app)

Fastest path: open [/scenarios](https://kyvrane.vercel.app/scenarios) and run all three. They return `APPROVE`, `REVIEW`, and `BLOCK` from the real engine. Then check [/status](https://kyvrane.vercel.app/status) to see exactly which providers are live and which are demo.

Kyvrane is a pre-execution firewall for AI-assisted crypto trading. It verifies SoSoValue evidence, prices execution against SoDEX order-book depth, applies deterministic policy, and returns an auditable `APPROVE`, `REVIEW`, or `BLOCK` receipt before capital moves.

> **AI explains evidence. It never authorizes capital.** The verdict is owned exclusively by deterministic TypeScript. No model sits in the authorization path.

---

## The problem

An agent proposes a trade with a 2.40% expected return. It looks profitable.

Then you price it against the real book. The top level only holds 0.40 ETH, so the order walks up the ladder and the average fill comes in at 3005.10 against a 3000.00 best price. That is 0.17% of slippage. Add fees and market impact, and the *net executable edge* is 1.93%, not 2.40%.

Change one variable, a 0.20% expected return instead of 2.40%, and the same trade goes **negative before it is placed.** Kyvrane blocks it.

That gap between "expected return" and "what you can actually fill" is where AI trading agents lose money. Kyvrane closes it, and hands you a hash-sealed receipt proving what was decided and why.

---

## How the sponsors are used

Both sponsors are load-bearing. Remove either one and the verdict changes.

| Sponsor | What it provides | What Kyvrane does with it |
|---|---|---|
| **SoSoValue** | Timestamped market evidence | Derives evidence **freshness** and a **contradiction count**. Stale evidence triggers `REVIEW`; evidence past the policy window triggers `BLOCK`. |
| **SoDEX** | Order-book depth | Walks the book with `estimateFill` to compute the **real average fill price** and **slippage** for the requested size. Slippage above policy triggers `BLOCK`. |

The SoDEX fill estimate is not decorative. A 1 ETH order and a 5 ETH order against the same book produce different slippage, different net edge, and can produce different verdicts. That is the point.

### Live vs demo, stated honestly

Sponsor credentials are not yet provisioned, so both adapters currently run in **`demo`** mode against a seeded order book and evidence set. Every value derived from them is labelled `DEMO` in the interface and in the API response, and `/status` publishes the mode of each provider.

Demo data still produces a **real** verdict: the engine is pure, the math is identical, and the receipt is hash-sealed. What changes is the origin and freshness of the inputs, not the integrity of the decision. Nothing in this repository presents fallback data as live. The moment `SOSOVALUE_API_KEY` and `SODEX_API_BASE_URL` are set, the same code path flips to `live` with no other change.

---

## The verdict pipeline

```
proposal ──▶ SoSoValue evidence ──┐
                                  ├──▶ deterministic policy ──▶ APPROVE / REVIEW / BLOCK
proposal ──▶ SoDEX order book ────┘             │
             (estimateFill)                     ▼
                                       SHA-256 proof receipt
```

1. **Evidence** (SoSoValue): freshness in minutes, contradiction count.
2. **Execution** (SoDEX): walk the book, compute average fill and slippage for the size.
3. **Policy** (pure TypeScript, no network, no AI): net edge, slippage, evidence age, contradictions, notional limits.
4. **Receipt**: canonical SHA-256 seal over the assessment and the decision.

Net executable edge = `expectedReturn − slippage − fees − marketImpact`.

---

## See it work

Three fixed proposals that deterministically return each verdict. Run them yourself at `/scenarios`:

| # | Proposal | Verdict | Why |
|---|---|---|---|
| 01 | ETH-USDC, BUY, 1 @ 2.40% | `APPROVE` | Net edge survives execution and clears the 1.00% minimum |
| 02 | ETH-USDC, BUY, 5 @ 2.40% | `REVIEW` | Same edge, 5x the size. Deeper into the book, and $15,000 notional passes the $10,000 manual-review gate |
| 03 | ETH-USDC, BUY, 1 @ 0.20% | `BLOCK` | Execution costs exceed the edge. Net goes negative |

These verdicts are asserted in the test suite **through the real API route**, so the page can never contradict the engine.

---

## Routes

| Route | Purpose |
|---|---|
| `/` | Landing and trade authorization workspace |
| `/scenarios` | Three reproducible verdicts, runnable |
| `/status` | Live or demo mode of every provider |
| `/docs` | Pipeline, verdicts, provenance, receipts, API |

### API

| Endpoint | Purpose |
|---|---|
| `POST /api/trades/analyze` | Validate a proposal, gather sponsor data, evaluate policy, issue a receipt |
| `GET /api/receipts` | List receipts, newest first |
| `GET /api/receipts/:id` | Retrieve one receipt |
| `POST /api/receipts/:id/replay` | Re-evaluate a captured assessment, retaining its source metadata |
| `GET /api/health` | Service status and per-provider mode |

Invalid JSON or financially invalid values return a generic `400` without leaking request data or internal errors.

---

## What the receipt hash proves, and what it does not

The `contentHash` is a SHA-256 seal over the canonical receipt, **including the moment it was issued**. It reveals any later tampering with that receipt.

It is **not** a fingerprint of the inputs. Running the same scenario twice produces two different hashes, because they are two distinct decisions taken at two distinct times. The reproducibility guarantee lives in the **verdict**: the same input always returns the same verdict and the same reason codes.

The hash does not prove a market outcome and does not guarantee profit.

---

## Quickstart

```bash
npm install
npm run setup:hooks
cp .env.example .env.local   # optional, works out of the box in demo mode
npm run dev
```

Kyvrane runs with no credentials. Both sponsors fall back to seeded, clearly-labelled demo data.

To go live, set `SOSOVALUE_API_KEY`, `SOSOVALUE_API_BASE_URL`, and `SODEX_API_BASE_URL`. Check `/status` to confirm the mode flipped.

## Verification

```bash
npm run verify   # lint, typecheck, 90 tests, production build
```

CI runs the same gate on every push and pull request, plus a check that fails the build if a sponsor credential is ever exposed with a `NEXT_PUBLIC_` prefix.

---

## Security

- Sponsor keys are **server-side only**. CI rejects any `NEXT_PUBLIC_` sponsor variable.
- Strict CSP, `X-Frame-Options`, `nosniff`, HSTS, and a locked-down `Permissions-Policy`.
- `Cache-Control: no-store` on every API route. A verdict about capital is never cached.
- No custody, no wallet connection, no order placement. Kyvrane cannot move funds by design.

## Scope

Kyvrane evaluates proposals and issues receipts. It does not hold funds, connect a wallet, place orders, or give financial advice. Custody and autonomous execution are explicitly out of scope.

## Project state

`memory.md` holds durable project state. `progress.txt` tracks the current phase. The versioned pre-commit hook refreshes only its generated section and runs `npm run verify`.

## License

MIT. See [LICENSE](./LICENSE).
