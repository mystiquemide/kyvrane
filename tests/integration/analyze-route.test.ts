import { describe, expect, it } from "vitest";

import { POST } from "../../src/app/api/trades/analyze/route";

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

const requestFor = (body: unknown) => new Request("http://localhost/api/trades/analyze", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body),
});

describe("POST /api/trades/analyze", () => {
  it("returns a deterministic assessment for valid input", async () => {
    const response = await POST(requestFor(validInput));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ verdict: "APPROVE", policyVersion: "2026-07-11" });
  });

  it("rejects malformed or financially invalid input", async () => {
    const response = await POST(requestFor({ ...validInput, proposal: { ...validInput.proposal, quantity: -1 } }));
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ error: "INVALID_TRADE_ASSESSMENT" });
  });

  it("rejects invalid JSON without leaking internal errors", async () => {
    const request = new Request("http://localhost/api/trades/analyze", { method: "POST", body: "{" });
    const response = await POST(request);
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ error: "INVALID_JSON" });
  });
});
