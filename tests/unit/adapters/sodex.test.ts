import { describe, expect, it, vi } from "vitest";

import { createSoDexAdapter, estimateFill } from "@/lib/adapters/sodex/server";
import type { OrderBook } from "@/lib/adapters/sodex";

const book: OrderBook = {
  symbol: "ETH-USDC",
  bids: [
    { price: 99, quantity: 2 },
    { price: 98, quantity: 3 },
  ],
  asks: [
    { price: 101, quantity: 2 },
    { price: 102, quantity: 3 },
  ],
};

describe("estimateFill", () => {
  it("consumes asks for buys and calculates volume-weighted slippage", () => {
    const result = estimateFill(book, "BUY", 4);

    expect(result.filledQuantity).toBe(4);
    expect(result.averageFillPrice).toBe(101.5);
    expect(result.bestPrice).toBe(101);
    expect(result.slippagePct).toBe(0.5);
    expect(result.unfilledQuantity).toBe(0);
  });

  it("consumes bids for sells and reports adverse slippage as positive", () => {
    const result = estimateFill(book, "SELL", 4);

    expect(result.averageFillPrice).toBe(98.5);
    expect(result.bestPrice).toBe(99);
    expect(result.slippagePct).toBe(0.51);
  });

  it("sorts unsorted asks by ascending price without mutating the book", () => {
    const unsortedBook: OrderBook = {
      ...book,
      asks: [
        { price: 103, quantity: 2 },
        { price: 101, quantity: 2 },
        { price: 102, quantity: 2 },
      ],
    };
    const originalAsks = structuredClone(unsortedBook.asks);

    const result = estimateFill(unsortedBook, "BUY", 3);

    expect(result.bestPrice).toBe(101);
    expect(result.averageFillPrice).toBe(101.33);
    expect(unsortedBook.asks).toEqual(originalAsks);
  });

  it("sorts unsorted bids by descending price without mutating the book", () => {
    const unsortedBook: OrderBook = {
      ...book,
      bids: [
        { price: 97, quantity: 2 },
        { price: 99, quantity: 2 },
        { price: 98, quantity: 2 },
      ],
    };
    const originalBids = structuredClone(unsortedBook.bids);

    const result = estimateFill(unsortedBook, "SELL", 3);

    expect(result.bestPrice).toBe(99);
    expect(result.averageFillPrice).toBe(98.67);
    expect(unsortedBook.bids).toEqual(originalBids);
  });

  it("reports unfilled quantity when depth is insufficient", () => {
    const result = estimateFill(book, "BUY", 10);

    expect(result.filledQuantity).toBe(5);
    expect(result.unfilledQuantity).toBe(5);
    expect(result.complete).toBe(false);
  });

  it("rejects invalid quantities and malformed books", () => {
    expect(() => estimateFill(book, "BUY", 0)).toThrow("Quantity must be greater than zero");
    expect(() => estimateFill({ ...book, asks: [] }, "BUY", 1)).toThrow("Order book has no executable levels");
  });
});

describe("createSoDexAdapter", () => {
  it("returns a populated demo order book when the endpoint is unconfigured", async () => {
    delete process.env.SODEX_API_BASE_URL;
    const result = await createSoDexAdapter().getOrderBook("ETH-USDC");

    // An empty book here would silently skip estimateFill and leave slippage unpriced.
    expect(result.data.symbol).toBe("ETH-USDC");
    expect(result.data.asks.length).toBeGreaterThan(0);
    expect(result.data.bids.length).toBeGreaterThan(0);
    expect(result.source).toMatchObject({ provider: "SoDEX", mode: "demo" });
  });

  /**
   * These previously asserted an invented contract (`/orderbook?symbol=` returning object
   * levels) that does not exist. The real SoDEX API is
   * `GET {base}/markets/{vBASE_vQUOTE}/orderbook?limit=n` returning `[price, qty]` string
   * tuples inside a `data` envelope. See sodex-live.test.ts for the real-shape coverage.
   */
  it("fetches a live order book from the documented market endpoint", async () => {
    process.env.SODEX_API_BASE_URL = "https://api.sodex.example/v1";
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ code: 0, data: { bids: [["99", "2"]], asks: [["101", "2"]] } }),
      text: async () => "",
    } as Response);

    const result = await createSoDexAdapter().getOrderBook("ETH-USDC");

    expect(result.source.mode).toBe("live");
    expect(result.data.asks[0]).toEqual({ price: 101, quantity: 2 });
    expect(fetch).toHaveBeenCalledWith(
      "https://api.sodex.example/v1/markets/vETH_vUSDC/orderbook?limit=50",
      expect.objectContaining({ headers: { Accept: "application/json" } }),
    );
  });

  /**
   * Design change, made deliberately. The adapter used to throw on a venue failure, which
   * left the route with no sponsor data at all: it silently fell back to the caller's own
   * claimed slippage and the receipt showed no SoDEX provenance whatsoever.
   *
   * A failure now degrades to the demo book and is labelled `demo`, so the receipt states
   * plainly that the number did not come from the live venue. That is strictly more honest
   * than dropping the provenance and quietly trusting the caller.
   */
  it("degrades to a demo-labelled book on HTTP failure rather than dropping provenance", async () => {
    process.env.SODEX_API_BASE_URL = "https://api.sodex.example/v1";
    global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 503, text: async () => "Unavailable" } as Response);

    const result = await createSoDexAdapter().getOrderBook("ETH-USDC");

    expect(result.source.mode).toBe("demo");
    expect(result.data.asks.length).toBeGreaterThan(0);
  });

  it("degrades to a demo-labelled book on a malformed payload", async () => {
    process.env.SODEX_API_BASE_URL = "https://api.sodex.example/v1";
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ code: 0, data: { bids: "nonsense", asks: null } }),
      text: async () => "",
    } as Response);

    const result = await createSoDexAdapter().getOrderBook("ETH-USDC");
    expect(result.source.mode).toBe("demo");
  });
});
