import type { TradeAssessmentInput } from "@/types/trade";

export const RECEIPT_HISTORY_KEY = "kyvrane.receipts.v1";

export interface StoredReceipt {
  id: string;
  contentHash: string;
  createdAt: string;
  policyVersion: string;
  proposal: TradeAssessmentInput["proposal"];
  decision: {
    verdict: "APPROVE" | "REVIEW" | "BLOCK";
    reasonCodes: string[];
    execution: {
      expectedReturnPct: number;
      slippagePct: number;
      feesPct: number;
      marketImpactPct: number;
      netExecutableEdgePct: number;
    };
    adapterResults?: TradeAssessmentInput["adapterResults"];
  };
}

export interface AssessmentFormValues {
  symbol: string;
  side: "BUY" | "SELL";
  quantity: string;
  expectedReturnPct: string;
}

export function buildAssessmentPayload(values: AssessmentFormValues): TradeAssessmentInput {
  const symbol = values.symbol.trim().toUpperCase();
  const quantity = Number(values.quantity);
  const expectedReturnPct = Number(values.expectedReturnPct);

  if (!symbol) throw new Error("INVALID_SYMBOL");
  if (!Number.isFinite(quantity) || quantity <= 0) throw new Error("INVALID_QUANTITY");
  if (!Number.isFinite(expectedReturnPct)) throw new Error("INVALID_EXPECTED_RETURN");

  return {
    proposal: { symbol, side: values.side, quantity, expectedReturnPct },
    execution: { slippagePct: 0.2, feesPct: 0.2, marketImpactPct: 0.1 },
    evidence: { freshnessMinutes: 10, contradictionCount: 0 },
    policy: {
      version: "kyvrane-v1",
      minimumNetEdgePct: 1,
      maximumSlippagePct: 0.75,
      maximumEvidenceAgeMinutes: 60,
      maximumContradictions: 0,
      reviewEvidenceAgeMinutes: 30,
      manualReviewNotionalUsd: 10_000,
      maximumTradeNotionalUsd: 50_000,
    },
  };
}

export function mergeReceiptHistory(history: StoredReceipt[], receipt: StoredReceipt): StoredReceipt[] {
  return [receipt, ...history.filter((item) => item.id !== receipt.id)]
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export function parseReceiptHistory(value: string | null): StoredReceipt[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
