import type { DecisionResult, TradeAssessmentInput } from "@/types/trade";
import { calculateExecution } from "./calculations";
import { evaluatePolicies } from "./policies";

export function evaluateTrade(input: TradeAssessmentInput): DecisionResult {
  const execution = calculateExecution(input);
  const { blockers, reviews } = evaluatePolicies(input, execution);
  const verdict = blockers.length > 0 ? "BLOCK" : reviews.length > 0 ? "REVIEW" : "APPROVE";
  return { verdict, reasonCodes: [...blockers, ...reviews], policyVersion: input.policy.version, execution };
}
