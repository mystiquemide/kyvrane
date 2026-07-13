import { afterEach, describe, expect, it } from "vitest";

import { createSoDexAdapter, estimateFill } from "../../../src/lib/adapters/sodex/server";
import { createSoSoValueAdapter } from "../../../src/lib/adapters/sosovalue/server";

const KEYS = ["SOSOVALUE_API_KEY", "SOSOVALUE_API_BASE_URL", "SODEX_API_BASE_URL"] as const;
function clearEnv() {
  for (const key of KEYS) delete process.env[key];
}
afterEach(clearEnv);

/**
 * Without credentials the adapters must still exercise the real code path with seeded
 * data, labelled `demo`. Returning empty data made the sponsor integration unobservable:
 * estimateFill never ran and no evidence ever reached the engine.
 */
describe("SoDEX adapter in demo mode", () => {
  it("returns a populated order book, not an empty one", async () => {
    clearEnv();
    const result = await createSoDexAdapter().getOrderBook("ETH-USDC");
    expect(result.source.mode).toBe("demo");
    expect(result.data.asks.length).toBeGreaterThan(0);
    expect(result.data.bids.length).toBeGreaterThan(0);
  });

  it("never labels demo data as live", async () => {
    clearEnv();
    const result = await createSoDexAdapter().getOrderBook("ETH-USDC");
    expect(result.source.mode).not.toBe("live");
  });

  it("produces a real slippage estimate from the demo book", async () => {
    clearEnv();
    const { data } = await createSoDexAdapter().getOrderBook("ETH-USDC");
    const fill = estimateFill(data, "BUY", 1);
    expect(fill.complete).toBe(true);
    expect(fill.slippagePct).toBeGreaterThan(0);
  });

  it("charges more slippage for a larger order, which is the whole point", async () => {
    clearEnv();
    const { data } = await createSoDexAdapter().getOrderBook("ETH-USDC");
    const small = estimateFill(data, "BUY", 1);
    const large = estimateFill(data, "BUY", 5);
    expect(large.slippagePct).toBeGreaterThan(small.slippagePct);
  });

  it("has depth on both sides for BUY and SELL", async () => {
    clearEnv();
    const { data } = await createSoDexAdapter().getOrderBook("ETH-USDC");
    expect(estimateFill(data, "BUY", 1).complete).toBe(true);
    expect(estimateFill(data, "SELL", 1).complete).toBe(true);
  });
});

describe("SoSoValue adapter in demo mode", () => {
  it("returns evidence records, not an empty list", async () => {
    clearEnv();
    const result = await createSoSoValueAdapter().getEvidence("ETH-USDC");
    expect(result.source.mode).toBe("demo");
    expect(result.data.length).toBeGreaterThan(0);
  });

  it("never labels demo data as live", async () => {
    clearEnv();
    const result = await createSoSoValueAdapter().getEvidence("ETH-USDC");
    expect(result.source.mode).not.toBe("live");
  });

  it("returns fresh evidence so a clean proposal is not aged out", async () => {
    clearEnv();
    const { data } = await createSoSoValueAdapter().getEvidence("ETH-USDC");
    const newest = Math.max(...data.map((record) => Date.parse(record.publishedAt)));
    const ageMinutes = (Date.now() - newest) / 60_000;
    expect(ageMinutes).toBeLessThan(30);
  });

  it("emits records the engine can read", async () => {
    clearEnv();
    const { data } = await createSoSoValueAdapter().getEvidence("ETH-USDC");
    for (const record of data) {
      expect(typeof record.title).toBe("string");
      expect(["supporting", "contradicting", "neutral"]).toContain(record.stance);
      expect(Number.isFinite(Date.parse(record.publishedAt))).toBe(true);
    }
  });
});
