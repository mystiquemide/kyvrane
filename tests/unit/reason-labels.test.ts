import { describe, expect, it } from "vitest";

import { REASON_LABELS, describeReasonCode } from "../../src/lib/engine/reason-labels";
import { evaluatePolicies } from "../../src/lib/engine/policies";
import { calculateExecution } from "../../src/lib/engine/calculations";
import type { TradeAssessmentInput } from "../../src/types/trade";

/**
 * Every reason code the policy engine can emit must have a human label.
 * A trader reading a BLOCK should never see a raw enum.
 */
const EMITTABLE_CODES = [
  "INSUFFICIENT_LIQUIDITY",
  "NET_EDGE_BELOW_MINIMUM",
  "SLIPPAGE_ABOVE_MAXIMUM",
  "EVIDENCE_TOO_OLD",
  "EVIDENCE_REVIEW_AGE",
  "EVIDENCE_CONTRADICTED",
  "EVIDENCE_HAS_CONTRADICTION",
  "TRADE_NOTIONAL_ABOVE_MAXIMUM",
  "NOTIONAL_REQUIRES_CONFIRMATION",
] as const;

describe("reason labels", () => {
  it.each(EMITTABLE_CODES)("%s has a human label", (code) => {
    expect(REASON_LABELS[code]).toBeTypeOf("string");
    expect(REASON_LABELS[code].length).toBeGreaterThan(0);
  });

  it("has no label for a code the engine cannot emit", () => {
    const emittable = new Set<string>(EMITTABLE_CODES);
    for (const code of Object.keys(REASON_LABELS)) {
      expect(emittable.has(code)).toBe(true);
    }
  });

  it("falls back readably for an unknown code", () => {
    expect(describeReasonCode("SOME_NEW_CODE")).toBe("Some new code");
  });

  it("labels every code produced by a real policy evaluation", () => {
    const input: TradeAssessmentInput = {
      proposal: { symbol: "ETH-USDC", side: "BUY", quantity: 40, expectedReturnPct: 0.1, referencePriceUsd: 3000 },
      execution: { slippagePct: 5, feesPct: 0.2, marketImpactPct: 0.1 },
      evidence: { freshnessMinutes: 900, contradictionCount: 4 },
      policy: {
        version: "kyvrane-v1",
        minimumNetEdgePct: 1,
        maximumSlippagePct: 0.75,
        maximumEvidenceAgeMinutes: 60,
        maximumContradictions: 0,
        reviewEvidenceAgeMinutes: 30,
        manualReviewNotionalUsd: 10_000,
        maximumTradeNotionalUsd: 50_000,
      },
    };
    const { blockers, reviews } = evaluatePolicies(input, calculateExecution(input));
    const codes = [...blockers, ...reviews];
    expect(codes.length).toBeGreaterThan(0);
    for (const code of codes) {
      expect(describeReasonCode(code)).not.toBe(code);
    }
  });
});
