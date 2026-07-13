# Kyvrane, submission copy

Paste-ready text for the SoSoValue Buildathon submission form. Nothing here claims a capability the repository cannot demonstrate.

**Live demo:** https://kyvrane.vercel.app
**Repo:** https://github.com/mystiquemide/kyvrane

Verified live in production: `APPROVE` at 1 ETH (0.17% slippage), `REVIEW` at 5 ETH (0.51% slippage, notional gate), `BLOCK` at a 0.20% expected return (net edge -0.27%).

---

## One-liner

Kyvrane is a pre-execution firewall for AI trading agents. It prices a proposed trade against real order-book depth, checks the evidence behind it, and returns a hash-sealed `APPROVE`, `REVIEW`, or `BLOCK` before capital moves.

## Elevator pitch (100 words)

An AI agent proposes a trade with a 2.40% expected return. It looks profitable. Then you price it against the actual book: the top level holds only 0.40 ETH, the order walks the ladder, and the real net edge is 1.93%. Drop the expectation to 0.20% and the same trade is **negative before it is placed**.

That gap, between what an agent expects and what it can actually fill, is where AI trading agents lose money.

Kyvrane closes it. SoSoValue supplies the evidence, SoDEX supplies the depth, and deterministic policy code, never a model, owns the verdict. Every decision leaves an auditable receipt.

## The problem

AI trading agents optimize for expected return. They do not independently verify evidence freshness, contradictions, liquidity, slippage, fees, market impact, or risk policy. A proposal that looks profitable on paper can be underwater the instant it touches a real book. Nothing sits between the agent's confidence and the user's capital.

## The solution

A narrow, deterministic firewall that runs **before** execution:

1. **SoSoValue** supplies timestamped evidence. Kyvrane derives freshness and a contradiction count.
2. **SoDEX** supplies order-book depth. Kyvrane walks the book and computes the true average fill price and slippage for the requested size.
3. **Deterministic TypeScript policy**, with no network calls and no model, returns `APPROVE`, `REVIEW`, or `BLOCK` with explicit reason codes.
4. A **SHA-256 proof receipt** seals the assessment and the decision.

## Why the sponsors are load-bearing

Remove either sponsor and the verdict changes.

- Without **SoDEX** depth, slippage is a guess, and the whole "net executable edge" claim collapses. A 1 ETH order and a 5 ETH order against the same book produce different slippage, different net edge, and can produce different verdicts.
- Without **SoSoValue** evidence, stale or contradicted information silently passes into an authorization decision.

## The hard rule

**AI explains evidence. It never authorizes capital.**

The authorization path contains no model. It is pure TypeScript over declared thresholds, which is why the same input always returns the same verdict, and why a verdict can be replayed and audited.

## What it does not do

No custody. No wallet connection. No order placement. No financial advice. Kyvrane cannot move funds, by design. The receipt hash proves the receipt has not been tampered with. It does not prove a market outcome and does not guarantee profit.

## Data honesty

Sponsor credentials are not yet provisioned, so both adapters currently run in `demo` mode against a seeded book and evidence set. This is stated on the `/status` page, labelled on every receipt, and returned in the API response. Demo data still produces a real verdict, because the engine is pure and the math is identical. What changes is the origin of the inputs, not the integrity of the decision.

Setting the credentials flips the same code path to `live` with no other change.

## Try it in 30 seconds

1. Open `/scenarios`.
2. Run all three. They return `APPROVE`, `REVIEW`, and `BLOCK`.
3. Note that scenario 02 has the *same* expected return as 01 but 5x the size, and gets gated.
4. Open `/status` to see exactly which providers are live and which are demo.
5. Open `/` and build your own proposal.

## Tech

Next.js 16 (App Router), TypeScript, deterministic policy engine, SHA-256 receipts, Vitest. 90 tests. `npm run verify` gates lint, typecheck, tests, and build on every commit and in CI.

---

## Checklist before submitting

- [x] Live demo deployed: https://kyvrane.vercel.app
- [ ] **Demo video recorded** (see `docs/DEMO_SCRIPT.md`) and URL added here
- [ ] **Sponsor API credentials configured**, `/status` confirms `live`, README updated
- [x] Public repo with MIT license
- [x] CI green
- [x] `/scenarios` proves all three verdicts through the real API
- [x] `/status` publishes provider modes honestly
- [x] Security headers, no client-exposed secrets, custom 404, OG/sitemap/robots on the live domain
