export type Verdict = "APPROVE" | "REVIEW" | "BLOCK";
export interface TradeProposal { symbol: string; side: "BUY" | "SELL"; quantity: number; expectedReturnPct: number; referencePriceUsd?: number }
export interface ExecutionConditions { slippagePct: number; feesPct: number; marketImpactPct: number; fillComplete?: boolean; unfilledQuantity?: number }
export interface EvidenceState { freshnessMinutes: number; contradictionCount: number }
export interface RiskPolicy { version: string; minimumNetEdgePct: number; maximumSlippagePct: number; maximumEvidenceAgeMinutes: number; maximumContradictions: number; reviewEvidenceAgeMinutes?: number; manualReviewNotionalUsd?: number; maximumTradeNotionalUsd?: number }
export interface EvidenceResult { symbol: string; freshnessMinutes: number; contradictionCount: number; source: { provider: string; mode: string; retrievedAt: string } }
export interface SlippageResult { slippagePct: number; feesPct: number; marketImpactPct: number; fillComplete: boolean; unfilledQuantity: number; source: { provider: string; mode: string; retrievedAt: string }; fillEstimate: { filledQuantity: number; bestPrice: number; averageFillPrice: number; notionalUsd: number; slippagePct: number; complete: boolean } }
export interface TradeAssessmentInput { proposal: TradeProposal; execution: ExecutionConditions; evidence: EvidenceState; policy: RiskPolicy; adapterResults?: { evidence?: EvidenceResult; slippage?: SlippageResult } }
export interface ExecutionResult extends ExecutionConditions { expectedReturnPct: number; netExecutableEdgePct: number }
export interface DecisionResult { verdict: Verdict; reasonCodes: string[]; policyVersion: string; execution: ExecutionResult; adapterResults?: { evidence?: EvidenceResult; slippage?: SlippageResult } }
