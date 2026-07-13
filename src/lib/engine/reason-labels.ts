/**
 * Human labels for every reason code `evaluatePolicies` can emit.
 * Keys must stay in lockstep with src/lib/engine/policies.ts.
 */
export const REASON_LABELS: Record<string, string> = {
  INSUFFICIENT_LIQUIDITY: "Order-book depth cannot fill this order in full",
  NET_EDGE_BELOW_MINIMUM: "Net executable edge is below the policy minimum",
  SLIPPAGE_ABOVE_MAXIMUM: "Estimated slippage exceeds the policy maximum",
  EVIDENCE_TOO_OLD: "Market evidence is outside the freshness window",
  EVIDENCE_REVIEW_AGE: "Market evidence is old enough to need manual review",
  EVIDENCE_CONTRADICTED: "Evidence contradictions exceed the policy tolerance",
  EVIDENCE_HAS_CONTRADICTION: "Evidence contains at least one contradiction",
  TRADE_NOTIONAL_ABOVE_MAXIMUM: "Trade notional exceeds the policy maximum",
  NOTIONAL_REQUIRES_CONFIRMATION: "Trade notional requires manual confirmation",
};

export function describeReasonCode(code: string): string {
  const label = REASON_LABELS[code];
  if (label) return label;
  const words = code.replaceAll("_", " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
