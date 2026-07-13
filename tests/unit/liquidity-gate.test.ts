import { describe, expect, it } from "vitest";

import { evaluateTrade } from "../../src/lib/engine/verdict";
import { estimateFill } from "../../src/lib/adapters/sodex/server";
import type { OrderBook } from "../../src/lib/adapters/sodex";
import type { TradeAssessmentInput } from "../../src/types/trade";

const POLICY: TradeAssessmentInput["policy"] = {
  version: "kyvrane-v1",
  minimumNetEdgePct: 1,
  maximumSlippagePct: 0.75,
  maximumEvidenceAgeMinutes: 60,
  maximumContradictions: 0,
};

function inputWith(execution: TradeAssessmentInput["execution"]): TradeAssessmentInput {
  return {
    proposal: { symbol: "ETH-USDC", side: "BUY", quantity: 1000, expectedReturnPct: 5 },
    execution,
    evidence: { freshnessMinutes: 5, contradictionCount: 0 },
    policy: POLICY,
  };
}

/**
 * Found by running against the real SoDEX book: a 1000 ETH order and a 300 ETH order
 * returned identical slippage, because the book ran out and estimateFill silently priced
 * only the portion that would fill. The engine then approved an order the venue cannot
 * actually absorb.
 */
describe("insufficient liquidity gate", () => {
  it("blocks a trade the book cannot fill in full", () => {
    const decision = evaluateTrade(inputWith({ slippagePct: 0.1, feesPct: 0.1, marketImpactPct: 0.1, fillComplete: false }));

    expect(decision.verdict).toBe("BLOCK");
    expect(decision.reasonCodes).toContain("INSUFFICIENT_LIQUIDITY");
  });

  it("blocks even when the partial-fill economics look excellent", () => {
    // 5% expected return, near-zero costs. Attractive on paper, unfillable in reality.
    const decision = evaluateTrade(inputWith({ slippagePct: 0, feesPct: 0, marketImpactPct: 0, fillComplete: false }));

    expect(decision.verdict).toBe("BLOCK");
    expect(decision.reasonCodes).toContain("INSUFFICIENT_LIQUIDITY");
  });

  it("approves when the book can absorb the order", () => {
    const decision = evaluateTrade(inputWith({ slippagePct: 0.1, feesPct: 0.1, marketImpactPct: 0.1, fillComplete: true }));

    expect(decision.verdict).toBe("APPROVE");
    expect(decision.reasonCodes).not.toContain("INSUFFICIENT_LIQUIDITY");
  });

  it("stays silent when fill completeness is unknown, rather than blocking blindly", () => {
    const decision = evaluateTrade(inputWith({ slippagePct: 0.1, feesPct: 0.1, marketImpactPct: 0.1 }));

    expect(decision.reasonCodes).not.toContain("INSUFFICIENT_LIQUIDITY");
  });

  it("estimateFill reports the shortfall a thin book leaves behind", () => {
    const thin: OrderBook = {
      symbol: "ETH-USDC",
      bids: [{ price: 1800, quantity: 1 }],
      asks: [{ price: 1810, quantity: 2 }],
    };

    const fill = estimateFill(thin, "BUY", 10);

    expect(fill.complete).toBe(false);
    expect(fill.filledQuantity).toBe(2);
    expect(fill.unfilledQuantity).toBe(8);
  });
});
