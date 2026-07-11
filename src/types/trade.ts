export type Verdict = "APPROVE" | "REVIEW" | "BLOCK";
export interface TradeProposal { symbol: string; side: "BUY" | "SELL"; quantity: number; expectedReturnPct: number; referencePriceUsd?: number }
export interface ExecutionConditions { slippagePct: number; feesPct: number; marketImpactPct: number }
export interface EvidenceState { freshnessMinutes: number; contradictionCount: number }
export interface RiskPolicy { version: string; minimumNetEdgePct: number; maximumSlippagePct: number; maximumEvidenceAgeMinutes: number; maximumContradictions: number; reviewEvidenceAgeMinutes?: number; manualReviewNotionalUsd?: number; maximumTradeNotionalUsd?: number }
export interface TradeAssessmentInput { proposal: TradeProposal; execution: ExecutionConditions; evidence: EvidenceState; policy: RiskPolicy }
export interface ExecutionResult extends ExecutionConditions { expectedReturnPct: number; netExecutableEdgePct: number }
export interface DecisionResult { verdict: Verdict; reasonCodes: string[]; policyVersion: string; execution: ExecutionResult }
