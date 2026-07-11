import type { ExecutionResult, TradeAssessmentInput } from "@/types/trade";
export function policyFailures(input: TradeAssessmentInput, execution: ExecutionResult): string[] {
  const failures: string[] = [];
  if (execution.netExecutableEdgePct < input.policy.minimumNetEdgePct) failures.push("NET_EDGE_BELOW_MINIMUM");
  if (execution.slippagePct > input.policy.maximumSlippagePct) failures.push("SLIPPAGE_ABOVE_MAXIMUM");
  if (input.evidence.freshnessMinutes > input.policy.maximumEvidenceAgeMinutes) failures.push("EVIDENCE_TOO_OLD");
  if (input.evidence.contradictionCount > input.policy.maximumContradictions) failures.push("EVIDENCE_CONTRADICTED");
  return failures;
}
