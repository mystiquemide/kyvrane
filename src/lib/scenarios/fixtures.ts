import type { TradeAssessmentInput, Verdict } from "@/types/trade";

export interface Scenario {
  id: string;
  index: string;
  title: string;
  demonstrates: string;
  expectedVerdict: Verdict;
  expectedReasonCodes: string[];
  input: TradeAssessmentInput;
}

const POLICY: TradeAssessmentInput["policy"] = {
  version: "kyvrane-v1",
  minimumNetEdgePct: 1,
  maximumSlippagePct: 0.75,
  maximumEvidenceAgeMinutes: 60,
  maximumContradictions: 0,
  reviewEvidenceAgeMinutes: 30,
  manualReviewNotionalUsd: 10_000,
  maximumTradeNotionalUsd: 50_000,
};

const EXECUTION: TradeAssessmentInput["execution"] = {
  slippagePct: 0.2,
  feesPct: 0.2,
  marketImpactPct: 0.1,
};

const FRESH_EVIDENCE: TradeAssessmentInput["evidence"] = {
  freshnessMinutes: 10,
  contradictionCount: 0,
};

/**
 * Fixed inputs, fixed verdicts. These exist so the deterministic engine can be
 * demonstrated rather than described. Changing a number here changes a verdict,
 * which is exactly the point, so the tests assert every outcome.
 */
export const SCENARIOS: Scenario[] = [
  {
    id: "clean-edge",
    index: "01",
    title: "The edge survives execution",
    demonstrates:
      "A 2.40% expected return, priced against real SoDEX order-book depth. Slippage, fees, and market impact are subtracted, and what survives still clears the 1.00% policy minimum. The trade is authorized.",
    expectedVerdict: "APPROVE",
    expectedReasonCodes: [],
    input: {
      proposal: { symbol: "ETH-USDC", side: "BUY", quantity: 1, expectedReturnPct: 2.4 },
      execution: EXECUTION,
      evidence: FRESH_EVIDENCE,
      policy: POLICY,
    },
  },
  {
    id: "size-gate",
    index: "02",
    title: "The size needs a human",
    demonstrates:
      "The same 2.40% expectation, five times the size. The order eats deeper into the book so it pays visibly more slippage than scenario 01, and at a $3,000 reference it is $15,000 of notional, past the $10,000 manual-review threshold. Policy gates it for a human rather than rejecting it.",
    expectedVerdict: "REVIEW",
    expectedReasonCodes: ["NOTIONAL_REQUIRES_CONFIRMATION"],
    input: {
      proposal: { symbol: "ETH-USDC", side: "BUY", quantity: 5, expectedReturnPct: 2.4, referencePriceUsd: 3000 },
      execution: EXECUTION,
      evidence: FRESH_EVIDENCE,
      policy: POLICY,
    },
  },
  {
    id: "cost-exceeds-edge",
    index: "03",
    title: "The edge does not exist",
    demonstrates:
      "A 0.20% expected return looks positive until execution is priced in. Once order-book slippage, fees, and market impact are subtracted the net executable edge goes negative. The trade loses money before it is placed, and capital is blocked.",
    expectedVerdict: "BLOCK",
    expectedReasonCodes: ["NET_EDGE_BELOW_MINIMUM"],
    input: {
      proposal: { symbol: "ETH-USDC", side: "BUY", quantity: 1, expectedReturnPct: 0.2 },
      execution: EXECUTION,
      evidence: FRESH_EVIDENCE,
      policy: POLICY,
    },
  },
];
