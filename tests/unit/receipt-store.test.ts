import { beforeEach, describe, expect, it } from "vitest";

import { createReceipt, receiptStore } from "@/lib/engine/receipt";
import { evaluateTrade } from "@/lib/engine/verdict";
import type { TradeAssessmentInput } from "@/types/trade";

const input: TradeAssessmentInput = {
  proposal: { symbol: "ETH-USDC", side: "BUY", quantity: 1, referencePriceUsd: 3000, expectedReturnPct: 2 },
  execution: { slippagePct: 0.2, feesPct: 0.2, marketImpactPct: 0.1 },
  evidence: { freshnessMinutes: 10, contradictionCount: 0 },
  policy: {
    version: "2026-07-11",
    minimumNetEdgePct: 1,
    maximumSlippagePct: 0.75,
    maximumEvidenceAgeMinutes: 60,
    maximumContradictions: 0,
  },
};

describe("trade proof receipts", () => {
  beforeEach(() => receiptStore.clear());

  it("creates an immutable receipt with a deterministic content hash", async () => {
    const decision = evaluateTrade(input);
    const first = await createReceipt(input, decision, "2026-07-11T21:00:00.000Z");
    const second = await createReceipt(input, decision, "2026-07-11T21:00:00.000Z");

    expect(first.id).not.toBe(second.id);
    expect(first.contentHash).toBe(second.contentHash);
    expect(first.contentHash).toMatch(/^[a-f0-9]{64}$/);
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.proposal)).toBe(true);
  });

  it("stores isolated snapshots and lists newest first", async () => {
    const decision = evaluateTrade(input);
    const older = await createReceipt(input, decision, "2026-07-11T20:00:00.000Z");
    const newer = await createReceipt(input, decision, "2026-07-11T21:00:00.000Z");

    receiptStore.save(older);
    receiptStore.save(newer);

    expect(receiptStore.get(older.id)).toEqual(older);
    expect(receiptStore.list().map((receipt) => receipt.id)).toEqual([newer.id, older.id]);
    expect(() => receiptStore.save(older)).toThrow("RECEIPT_ALREADY_EXISTS");
  });

  it("replays the original assessment without mutating the stored receipt", async () => {
    const receipt = await createReceipt(input, evaluateTrade(input), "2026-07-11T21:00:00.000Z");
    receiptStore.save(receipt);

    const replay = await receiptStore.replay(receipt.id);

    expect(replay.originalReceiptId).toBe(receipt.id);
    expect(replay.decision).toEqual(receipt.decision);
    expect(receiptStore.get(receipt.id)).toEqual(receipt);
  });
});
