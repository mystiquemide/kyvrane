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
      "Expected return of 2.40% minus 0.50% of slippage, fees, and market impact leaves 1.90% of net edge. That clears the 1.00% policy minimum, so the trade is authorized.",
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
      "The edge is identical to scenario 01 and still clears policy. What changes is size: 5 ETH at a $3,000 reference is $15,000 of notional, past the $10,000 manual-review threshold. Policy gates it for confirmation rather than rejecting it.",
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
      "A 0.20% expected return looks positive until execution is priced in. Slippage, fees, and market impact cost 0.50%, so the net executable edge is -0.30%. The trade loses money before it is placed, and capital is blocked.",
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
