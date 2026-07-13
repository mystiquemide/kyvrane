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

  it("fetches and validates a live order book", async () => {
    process.env.SODEX_API_BASE_URL = "https://api.sodex.example/v1";
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => book, text: async () => "" } as Response);

    const result = await createSoDexAdapter().getOrderBook("ETH-USDC");

    expect(result.data).toEqual(book);
    expect(result.source.mode).toBe("live");
    expect(fetch).toHaveBeenCalledWith(
      "https://api.sodex.example/v1/orderbook?symbol=ETH-USDC",
      expect.objectContaining({ headers: { Accept: "application/json" } }),
    );
  });

  it("rejects a live order book for a different symbol", async () => {
    process.env.SODEX_API_BASE_URL = "https://api.sodex.example/v1";
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ...book, symbol: "BTC-USDC" }),
      text: async () => "",
    } as Response);

    await expect(createSoDexAdapter().getOrderBook("ETH-USDC")).rejects.toThrow(
      "SoDEX order book symbol mismatch: requested ETH-USDC, received BTC-USDC",
    );
  });

  it("throws explicit errors for HTTP failures and malformed payloads", async () => {
    process.env.SODEX_API_BASE_URL = "https://api.sodex.example/v1";
    global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 503, text: async () => "Unavailable" } as Response);
    await expect(createSoDexAdapter().getOrderBook("ETH-USDC")).rejects.toThrow("SoDEX API error 503: Unavailable");

    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ...book, asks: [{ price: -1, quantity: 2 }] }) } as Response);
    await expect(createSoDexAdapter().getOrderBook("ETH-USDC")).rejects.toThrow("Invalid SoDEX order book shape");
  });
});
