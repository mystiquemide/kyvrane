import type { DecisionResult, TradeAssessmentInput } from "@/types/trade";
import { calculateExecution } from "./calculations";
import { policyFailures } from "./policies";
export function evaluateTrade(input: TradeAssessmentInput): DecisionResult {
  const execution = calculateExecution(input);
  const reasonCodes = policyFailures(input, execution);
  return { verdict: reasonCodes.length === 0 ? "APPROVE" : "BLOCK", reasonCodes, policyVersion: input.policy.version, execution };
}
