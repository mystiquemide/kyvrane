import { afterEach, describe, expect, it, vi } from "vitest";

import { createSoDexAdapter, estimateFill } from "../../../src/lib/adapters/sodex/server";
import { toSodexSymbol } from "../../../src/lib/adapters/sodex/symbols";

/**
 * Shape captured from the real SoDEX gateway:
 *   GET https://mainnet-gw.sodex.dev/api/v1/spot/markets/vETH_vUSDC/orderbook?limit=5
 * Levels are [price, quantity] STRING tuples inside a `data` envelope, not objects.
 */
const LIVE_RESPONSE = {
  code: 0,
  timestamp: 1783908444272,
  data: {
    blockTime: 1783908443989,
    blockHeight: 187302825,
    updateID: 1404247031,
    bids: [
      ["1802.8", "3.8505"],
      ["1802.7", "2.098"],
    ],
    asks: [
      ["1802.9", "3.2229"],
      ["1803", "2.8908"],
    ],
  },
};

const BASE = "https://mainnet-gw.sodex.dev/api/v1/spot";

afterEach(() => {
  delete process.env.SODEX_API_BASE_URL;
  vi.restoreAllMocks();
});

describe("SoDEX symbol mapping", () => {
  it("maps the product's pair notation to SoDEX venue notation", () => {
    expect(toSodexSymbol("ETH-USDC")).toBe("vETH_vUSDC");
    expect(toSodexSymbol("BTC-USDC")).toBe("vBTC_vUSDC");
  });

  it("is case insensitive and tolerates a slash", () => {
    expect(toSodexSymbol("eth/usdc")).toBe("vETH_vUSDC");
  });

  it("passes through a symbol already in venue notation", () => {
    expect(toSodexSymbol("vETH_vUSDC")).toBe("vETH_vUSDC");
  });
});

describe("SoDEX live order book", () => {
  it("calls the documented market endpoint with the mapped symbol", async () => {
    process.env.SODEX_API_BASE_URL = BASE;
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => LIVE_RESPONSE,
      text: async () => "",
    } as Response);
    global.fetch = fetchMock;

    await createSoDexAdapter().getOrderBook("ETH-USDC");

    const url = String(fetchMock.mock.calls[0][0]);
    expect(url).toContain("/markets/vETH_vUSDC/orderbook");
  });

  it("parses the string-tuple envelope into numeric levels and marks it live", async () => {
    process.env.SODEX_API_BASE_URL = BASE;
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => LIVE_RESPONSE,
      text: async () => "",
    } as Response);

    const result = await createSoDexAdapter().getOrderBook("ETH-USDC");

    expect(result.source.mode).toBe("live");
    expect(result.data.asks[0]).toEqual({ price: 1802.9, quantity: 3.2229 });
    expect(result.data.bids[0]).toEqual({ price: 1802.8, quantity: 3.8505 });
  });

  /**
   * The real SoDEX book is deep, so a 4 ETH order walks only one level and the adverse
   * move rounds to 0.00% at two decimal places. That is the honest answer, not a bug:
   * a liquid venue genuinely costs almost nothing in slippage at this size. What must
   * hold is that the fill is priced from the book, so the average fill sits above the
   * best ask.
   */
  it("prices a real fill from the live book", async () => {
    process.env.SODEX_API_BASE_URL = BASE;
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => LIVE_RESPONSE,
      text: async () => "",
    } as Response);

    const { data } = await createSoDexAdapter().getOrderBook("ETH-USDC");
    const fill = estimateFill(data, "BUY", 4);

    expect(fill.complete).toBe(true);
    expect(fill.bestPrice).toBe(1802.9);
    expect(fill.averageFillPrice).toBeGreaterThan(fill.bestPrice);
    expect(fill.slippagePct).toBeGreaterThanOrEqual(0);
  });

  /**
   * A sponsor outage must never take a verdict down, and must never be
   * silently presented as live data.
   */
  it("falls back to a demo book, labelled demo, when the venue errors", async () => {
    process.env.SODEX_API_BASE_URL = BASE;
    global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 503, text: async () => "down" } as Response);

    const result = await createSoDexAdapter().getOrderBook("ETH-USDC");

    expect(result.source.mode).toBe("demo");
    expect(result.data.asks.length).toBeGreaterThan(0);
  });

  it("falls back to demo when the venue returns a non-zero code", async () => {
    process.env.SODEX_API_BASE_URL = BASE;
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ code: 1001, msg: "bad symbol" }),
      text: async () => "",
    } as Response);

    const result = await createSoDexAdapter().getOrderBook("ETH-USDC");
    expect(result.source.mode).toBe("demo");
  });

  it("falls back to demo when the network throws", async () => {
    process.env.SODEX_API_BASE_URL = BASE;
    global.fetch = vi.fn().mockRejectedValue(new Error("ECONNRESET"));

    const result = await createSoDexAdapter().getOrderBook("ETH-USDC");
    expect(result.source.mode).toBe("demo");
  });
});
