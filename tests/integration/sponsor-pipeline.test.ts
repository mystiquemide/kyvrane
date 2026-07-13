import { afterEach, describe, expect, it } from "vitest";

import { POST } from "../../src/app/api/trades/analyze/route";
import { SCENARIOS } from "../../src/lib/scenarios/fixtures";
import type { TradeAssessmentInput } from "../../src/types/trade";

const KEYS = ["SOSOVALUE_API_KEY", "SOSOVALUE_API_BASE_URL", "SODEX_API_BASE_URL"] as const;
function clearEnv() {
  for (const key of KEYS) delete process.env[key];
}
afterEach(clearEnv);

function post(input: TradeAssessmentInput) {
  return POST(
    new Request("http://localhost/api/trades/analyze", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    }),
  );
}

describe("sponsor pipeline through the analyze route", () => {
  it("attaches sponsor provenance even without credentials", async () => {
    clearEnv();
    const body = await (await post(SCENARIOS[0].input)).json();
    expect(body.adapterResults.evidence).toBeDefined();
    expect(body.adapterResults.slippage).toBeDefined();
  });

  it("labels sponsor data as demo, never as live, when unconfigured", async () => {
    clearEnv();
    const body = await (await post(SCENARIOS[0].input)).json();
    expect(body.adapterResults.evidence.source.provider).toBe("SoSoValue");
    expect(body.adapterResults.evidence.source.mode).toBe("demo");
    expect(body.adapterResults.slippage.source.provider).toBe("SoDEX");
    expect(body.adapterResults.slippage.source.mode).toBe("demo");
  });

  /**
   * The old route echoed the caller's own slippage straight back, so the SoDEX adapter
   * was decorative. Slippage must now come from the order book.
   */
  it("prices slippage from the order book rather than echoing the request", async () => {
    clearEnv();
    const input = SCENARIOS[0].input;
    const body = await (await post(input)).json();
    expect(body.adapterResults.slippage.fillEstimate.complete).toBe(true);
    expect(body.adapterResults.slippage.fillEstimate.bestPrice).toBeGreaterThan(0);
    expect(body.execution.slippagePct).toBe(body.adapterResults.slippage.slippagePct);
  });

  it("charges a larger order more slippage than a smaller one", async () => {
    clearEnv();
    const small = await (await post(SCENARIOS[0].input)).json();
    const large = await (await post(SCENARIOS[1].input)).json();
    expect(large.execution.slippagePct).toBeGreaterThan(small.execution.slippagePct);
  });

  /**
   * The /scenarios page prints an expected verdict beside each card and then posts the
   * same input to this route. If the route disagreed, the page would lie to a judge.
   */
  it.each(SCENARIOS)("$id returns $expectedVerdict through the real route", async (scenario) => {
    clearEnv();
    const body = await (await post(scenario.input)).json();
    expect(body.verdict).toBe(scenario.expectedVerdict);
  });

  it.each(SCENARIOS)("$id still carries its claimed reason codes through the route", async (scenario) => {
    clearEnv();
    const body = await (await post(scenario.input)).json();
    for (const code of scenario.expectedReasonCodes) {
      expect(body.reasonCodes).toContain(code);
    }
  });

  it("issues a receipt with a content hash for every assessment", async () => {
    clearEnv();
    const body = await (await post(SCENARIOS[0].input)).json();
    expect(body.receipt.contentHash).toMatch(/^[0-9a-f]{64}$/);
  });
});
