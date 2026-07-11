import type { ProviderResult } from "../types";
export interface EvidenceRecord { title: string; publishedAt: string; stance: "supporting" | "contradicting" | "neutral" }
export interface SoSoValueAdapter { getEvidence(symbol: string): Promise<ProviderResult<EvidenceRecord[]>> }
export const SOSOVALUE_API_KEY_ENV = "SOSOVALUE_API_KEY";
