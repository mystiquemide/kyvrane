import { beforeEach, describe, expect, it } from "vitest";

import { POST as analyze } from "../../src/app/api/trades/analyze/route";
import { GET as listReceipts } from "../../src/app/api/receipts/route";
import { GET as getReceipt } from "../../src/app/api/receipts/[id]/route";
import { POST as replayReceipt } from "../../src/app/api/receipts/[id]/replay/route";
import { receiptStore } from "@/lib/engine/receipt";

const validInput = {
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

const analyzeRequest = () => new Request("http://localhost/api/trades/analyze", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify(validInput),
});

const context = (id: string) => ({ params: Promise.resolve({ id }) });

describe("receipt APIs", () => {
  beforeEach(() => receiptStore.clear());

  it("persists and returns a proof receipt with every successful analysis", async () => {
    const response = await analyze(analyzeRequest());
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.receipt).toMatchObject({
      id: expect.any(String),
      contentHash: expect.stringMatching(/^[a-f0-9]{64}$/),
      policyVersion: "2026-07-11",
      decision: { verdict: "APPROVE" },
    });
    expect(receiptStore.get(body.receipt.id)).toEqual(body.receipt);
  });

  it("lists receipts and retrieves one by id", async () => {
    const analyzed = await analyze(analyzeRequest());
    const receipt = (await analyzed.json()).receipt;

    const listResponse = await listReceipts();
    expect(listResponse.status).toBe(200);
    await expect(listResponse.json()).resolves.toMatchObject({ receipts: [{ id: receipt.id }] });

    const detailResponse = await getReceipt(new Request(`http://localhost/api/receipts/${receipt.id}`), context(receipt.id));
    expect(detailResponse.status).toBe(200);
    await expect(detailResponse.json()).resolves.toEqual({ receipt });
  });

  it("returns 404 for unknown receipt ids", async () => {
    const response = await getReceipt(new Request("http://localhost/api/receipts/missing"), context("missing"));
    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ error: "RECEIPT_NOT_FOUND" });
  });

  it("replays a stored receipt with its captured assessment", async () => {
    const analyzed = await analyze(analyzeRequest());
    const receipt = (await analyzed.json()).receipt;

    const response = await replayReceipt(new Request(`http://localhost/api/receipts/${receipt.id}/replay`, { method: "POST" }), context(receipt.id));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      replay: {
        originalReceiptId: receipt.id,
        decision: receipt.decision,
      },
    });
  });
});
