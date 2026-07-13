import { afterEach, describe, expect, it, vi } from "vitest";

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
  afterEach(() => {
    delete process.env.SODEX_API_BASE_URL;
    delete process.env.SOSOVALUE_API_KEY;
    delete process.env.SOSOVALUE_API_BASE_URL;
    vi.restoreAllMocks();
  });

  it("continues deterministically when a configured sponsor is unavailable", async () => {
    process.env.SOSOVALUE_API_KEY = "invalid";
    process.env.SOSOVALUE_API_BASE_URL = "https://api.sosovalue.example";
    global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 401, text: async () => "Unauthorized" } as Response);

    const response = await POST(requestFor(validInput));
    const body = await response.json();

    // SoSoValue is configured but rejecting, so no evidence provenance is attached.
    // SoDEX is unconfigured, so it still contributes a demo-labelled fill estimate.
    // One sponsor failing must not take the verdict down with it.
    expect(response.status).toBe(200);
    expect(body.verdict).toBe("APPROVE");
    expect(body.adapterResults.evidence).toBeUndefined();
    expect(body.adapterResults.slippage.source.mode).toBe("demo");
    expect(body.receipt.id).toEqual(expect.any(String));
  });

  it("uses SoDEX fill slippage in the deterministic verdict", async () => {
    process.env.SODEX_API_BASE_URL = "https://api.sodex.example/v1";
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        symbol: "ETH-USDC",
        bids: [{ price: 99, quantity: 10 }],
        asks: [
          { price: 100, quantity: 0.5 },
          { price: 102, quantity: 0.5 },
        ],
      }),
      text: async () => "",
    } as Response);

    const response = await POST(requestFor(validInput));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      verdict: "BLOCK",
      reasonCodes: expect.arrayContaining(["SLIPPAGE_ABOVE_MAXIMUM"]),
      execution: { slippagePct: 1 },
      adapterResults: {
        slippage: {
          source: { provider: "SoDEX", mode: "live" },
          fillEstimate: { complete: true, averageFillPrice: 101, slippagePct: 1 },
        },
      },
    });
  });

  it("returns a deterministic assessment for valid input", async () => {
    const response = await POST(requestFor(validInput));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ verdict: "APPROVE", policyVersion: "2026-07-11" });
  });

  it("rejects malformed or financially invalid input", async () => {
    const response = await POST(requestFor({ ...validInput, proposal: { ...validInput.proposal, quantity: -1 } }));
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ verdict: "ERROR", reasonCodes: ["INVALID_TRADE_ASSESSMENT"], policyVersion: "error", adapterResults: null, execution: null });
  });

  it("rejects invalid JSON without leaking internal errors", async () => {
    const request = new Request("http://localhost/api/trades/analyze", { method: "POST", body: "{" });
    const response = await POST(request);
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ verdict: "ERROR", reasonCodes: ["INVALID_JSON"], policyVersion: "error", adapterResults: null, execution: null });
  });
});
