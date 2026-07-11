import type { TradeAssessmentInput } from "@/types/trade";

const record = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const finite = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);
const nonNegative = (value: unknown): value is number => finite(value) && value >= 0;
const positive = (value: unknown): value is number => finite(value) && value > 0;
const optionalPositive = (value: unknown) => value === undefined || positive(value);

export function isTradeAssessmentInput(value: unknown): value is TradeAssessmentInput {
  if (!record(value) || !record(value.proposal) || !record(value.execution) || !record(value.evidence) || !record(value.policy)) return false;
  const { proposal, execution, evidence, policy } = value;
  if (typeof proposal.symbol !== "string" || proposal.symbol.trim().length === 0) return false;
  if (proposal.side !== "BUY" && proposal.side !== "SELL") return false;
  if (!positive(proposal.quantity) || !finite(proposal.expectedReturnPct) || !optionalPositive(proposal.referencePriceUsd)) return false;
  if (!nonNegative(execution.slippagePct) || !nonNegative(execution.feesPct) || !nonNegative(execution.marketImpactPct)) return false;
  if (!nonNegative(evidence.freshnessMinutes) || !Number.isInteger(evidence.contradictionCount) || !nonNegative(evidence.contradictionCount)) return false;
  if (typeof policy.version !== "string" || policy.version.trim().length === 0) return false;
  if (!finite(policy.minimumNetEdgePct) || !nonNegative(policy.maximumSlippagePct) || !nonNegative(policy.maximumEvidenceAgeMinutes)) return false;
  if (!Number.isInteger(policy.maximumContradictions) || !nonNegative(policy.maximumContradictions)) return false;
  if (!optionalPositive(policy.reviewEvidenceAgeMinutes) || !optionalPositive(policy.manualReviewNotionalUsd) || !optionalPositive(policy.maximumTradeNotionalUsd)) return false;
  if (finite(policy.reviewEvidenceAgeMinutes) && policy.reviewEvidenceAgeMinutes > policy.maximumEvidenceAgeMinutes) return false;
  if (finite(policy.manualReviewNotionalUsd) && finite(policy.maximumTradeNotionalUsd) && policy.manualReviewNotionalUsd > policy.maximumTradeNotionalUsd) return false;
  return true;
}
