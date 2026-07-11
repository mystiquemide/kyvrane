import { describe, expect, it } from "vitest";

import { buildAssessmentPayload, mergeReceiptHistory, type StoredReceipt } from "@/lib/client/receipt-history";

describe("receipt workspace helpers", () => {
  it("builds a complete validated assessment payload from form values", () => {
    expect(buildAssessmentPayload({ symbol: "eth-usdc", side: "BUY", quantity: "1.5", expectedReturnPct: "2.4" })).toMatchObject({
      proposal: { symbol: "ETH-USDC", side: "BUY", quantity: 1.5, expectedReturnPct: 2.4 },
      execution: { slippagePct: 0.2, feesPct: 0.2, marketImpactPct: 0.1 },
      evidence: { freshnessMinutes: 10, contradictionCount: 0 },
      policy: { version: "kyvrane-v1" },
    });
  });

  it("rejects non-positive quantity and non-finite returns", () => {
    expect(() => buildAssessmentPayload({ symbol: "ETH-USDC", side: "BUY", quantity: "0", expectedReturnPct: "2" })).toThrow("INVALID_QUANTITY");
    expect(() => buildAssessmentPayload({ symbol: "ETH-USDC", side: "BUY", quantity: "1", expectedReturnPct: "x" })).toThrow("INVALID_EXPECTED_RETURN");
  });

  it("deduplicates receipts and keeps newest first", () => {
    const older = { id: "old", createdAt: "2026-07-11T20:00:00.000Z" } as StoredReceipt;
    const newer = { id: "new", createdAt: "2026-07-11T21:00:00.000Z" } as StoredReceipt;

    expect(mergeReceiptHistory([older], newer).map((receipt) => receipt.id)).toEqual(["new", "old"]);
    expect(mergeReceiptHistory([newer, older], newer).map((receipt) => receipt.id)).toEqual(["new", "old"]);
  });
});
