import { describe, expect, it } from "vitest";

import { calculateExecution } from "../../src/lib/engine/calculations";
import { evaluateTrade } from "../../src/lib/engine/verdict";
import type { TradeAssessmentInput } from "../../src/types/trade";

const baseInput: TradeAssessmentInput = {
  proposal: {
    symbol: "ETH-USDC",
    side: "BUY",
    quantity: 2.5,
    expectedReturnPct: 2.1,
  },
  execution: {
    slippagePct: 0.92,
    feesPct: 0.35,
    marketImpactPct: 0.28,
  },
  evidence: {
    freshnessMinutes: 75,
    contradictionCount: 1,
  },
  policy: {
    version: "2026-07-11",
    minimumNetEdgePct: 1,
    maximumSlippagePct: 0.75,
    maximumEvidenceAgeMinutes: 60,
    maximumContradictions: 0,
  },
};

describe("Kyvrane deterministic decision engine", () => {
  it("calculates net executable edge after execution costs", () => {
    expect(calculateExecution(baseInput)).toEqual({
      expectedReturnPct: 2.1,
      slippagePct: 0.92,
      feesPct: 0.35,
      marketImpactPct: 0.28,
      netExecutableEdgePct: 0.55,
    });
  });

  it("blocks a trade that fails edge, slippage, freshness, and contradiction policies", () => {
    const result = evaluateTrade(baseInput);

    expect(result.verdict).toBe("BLOCK");
    expect(result.reasonCodes).toEqual([
      "NET_EDGE_BELOW_MINIMUM",
      "SLIPPAGE_ABOVE_MAXIMUM",
      "EVIDENCE_TOO_OLD",
      "EVIDENCE_CONTRADICTED",
    ]);
    expect(result.policyVersion).toBe("2026-07-11");
  });

  it("routes warning-level evidence and large trades to manual review", () => {
    const result = evaluateTrade({
      ...baseInput,
      proposal: {
        ...baseInput.proposal,
        quantity: 6,
        referencePriceUsd: 3_000,
        expectedReturnPct: 3,
      },
      execution: { slippagePct: 0.2, feesPct: 0.25, marketImpactPct: 0.1 },
      evidence: { freshnessMinutes: 40, contradictionCount: 1 },
      policy: {
        ...baseInput.policy,
        reviewEvidenceAgeMinutes: 30,
        maximumEvidenceAgeMinutes: 60,
        maximumContradictions: 1,
        manualReviewNotionalUsd: 10_000,
        maximumTradeNotionalUsd: 25_000,
      },
    });

    expect(result.verdict).toBe("REVIEW");
    expect(result.reasonCodes).toEqual([
      "EVIDENCE_REVIEW_AGE",
      "EVIDENCE_HAS_CONTRADICTION",
      "NOTIONAL_REQUIRES_CONFIRMATION",
    ]);
  });

  it("blocks trades above the maximum notional even when edge is positive", () => {
    const result = evaluateTrade({
      ...baseInput,
      proposal: {
        ...baseInput.proposal,
        quantity: 10,
        referencePriceUsd: 3_000,
        expectedReturnPct: 5,
      },
      execution: { slippagePct: 0.2, feesPct: 0.25, marketImpactPct: 0.1 },
      evidence: { freshnessMinutes: 10, contradictionCount: 0 },
      policy: {
        ...baseInput.policy,
        maximumTradeNotionalUsd: 25_000,
      },
    });

    expect(result.verdict).toBe("BLOCK");
    expect(result.reasonCodes).toContain("TRADE_NOTIONAL_ABOVE_MAXIMUM");
  });

  it("approves a trade only when every deterministic policy passes", () => {
    const result = evaluateTrade({
      ...baseInput,
      proposal: { ...baseInput.proposal, quantity: 0.5, expectedReturnPct: 3 },
      execution: { slippagePct: 0.2, feesPct: 0.25, marketImpactPct: 0.1 },
      evidence: { freshnessMinutes: 10, contradictionCount: 0 },
    });

    expect(result.verdict).toBe("APPROVE");
    expect(result.reasonCodes).toEqual([]);
  });
});
