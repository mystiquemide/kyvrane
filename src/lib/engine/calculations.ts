import type { ExecutionResult, TradeAssessmentInput } from "@/types/trade";
const round = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
export function calculateExecution(input: TradeAssessmentInput): ExecutionResult {
  const { expectedReturnPct } = input.proposal;
  const { slippagePct, feesPct, marketImpactPct } = input.execution;
  return { expectedReturnPct, slippagePct, feesPct, marketImpactPct, netExecutableEdgePct: round(expectedReturnPct - slippagePct - feesPct - marketImpactPct) };
}
