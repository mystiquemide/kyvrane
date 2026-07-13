import type { ExecutionResult, TradeAssessmentInput } from "@/types/trade";

export interface PolicyEvaluation { blockers: string[]; reviews: string[] }

export function evaluatePolicies(input: TradeAssessmentInput, execution: ExecutionResult): PolicyEvaluation {
  const blockers: string[] = [];
  const reviews: string[] = [];
  const notional = input.proposal.referencePriceUsd === undefined
    ? undefined
    : input.proposal.quantity * input.proposal.referencePriceUsd;

  // The venue could not fill the whole order from available depth. Slippage on the portion
  // that *would* fill is meaningless as a risk signal here, because the rest of the order
  // has no price at all. Never authorize capital against a book that cannot absorb it.
  if (input.execution.fillComplete === false) blockers.push("INSUFFICIENT_LIQUIDITY");

  if (execution.netExecutableEdgePct < input.policy.minimumNetEdgePct) blockers.push("NET_EDGE_BELOW_MINIMUM");
  if (execution.slippagePct > input.policy.maximumSlippagePct) blockers.push("SLIPPAGE_ABOVE_MAXIMUM");
  if (input.evidence.freshnessMinutes > input.policy.maximumEvidenceAgeMinutes) blockers.push("EVIDENCE_TOO_OLD");
  else if (input.policy.reviewEvidenceAgeMinutes !== undefined && input.evidence.freshnessMinutes > input.policy.reviewEvidenceAgeMinutes) reviews.push("EVIDENCE_REVIEW_AGE");

  if (input.evidence.contradictionCount > input.policy.maximumContradictions) blockers.push("EVIDENCE_CONTRADICTED");
  else if (input.evidence.contradictionCount > 0) reviews.push("EVIDENCE_HAS_CONTRADICTION");

  if (notional !== undefined && input.policy.maximumTradeNotionalUsd !== undefined && notional > input.policy.maximumTradeNotionalUsd) {
    blockers.push("TRADE_NOTIONAL_ABOVE_MAXIMUM");
  } else if (notional !== undefined && input.policy.manualReviewNotionalUsd !== undefined && notional >= input.policy.manualReviewNotionalUsd) {
    reviews.push("NOTIONAL_REQUIRES_CONFIRMATION");
  }

  return { blockers, reviews };
}
