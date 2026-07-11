import type { DecisionResult, TradeAssessmentInput } from "@/types/trade";
export interface TradeProofReceipt { id: string; createdAt: string; proposal: TradeAssessmentInput["proposal"]; evidence: TradeAssessmentInput["evidence"]; policyVersion: string; decision: DecisionResult }
export function createReceipt(input: TradeAssessmentInput, decision: DecisionResult): TradeProofReceipt {
  return { id: crypto.randomUUID(), createdAt: new Date().toISOString(), proposal: input.proposal, evidence: input.evidence, policyVersion: decision.policyVersion, decision };
}
