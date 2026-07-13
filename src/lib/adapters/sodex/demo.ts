import type { OrderBook } from "./index";

/**
 * Seeded SoDEX order book used when no SODEX_API_BASE_URL is configured.
 *
 * This exists so the execution path is actually exercised rather than skipped: without it
 * `estimateFill` never runs and slippage is whatever the caller claimed, which makes the
 * sponsor integration unobservable. Every result derived from this book is labelled `demo`
 * and must never be presented as live market data.
 *
 * Depth is deliberately thin at the top so a larger order pays visibly more slippage. These
 * are the same levels shown in the product preview on the landing page.
 */
const DEMO_BOOKS: Record<string, OrderBook> = {
  "ETH-USDC": {
    symbol: "ETH-USDC",
    asks: [
      { price: 3000.0, quantity: 0.4 },
      { price: 3006.0, quantity: 0.35 },
      { price: 3012.0, quantity: 0.25 },
      { price: 3018.0, quantity: 4.0 },
      { price: 3024.0, quantity: 8.0 },
      { price: 3036.0, quantity: 20.0 },
    ],
    bids: [
      { price: 2994.0, quantity: 0.4 },
      { price: 2988.0, quantity: 0.35 },
      { price: 2982.0, quantity: 0.25 },
      { price: 2976.0, quantity: 4.0 },
      { price: 2970.0, quantity: 8.0 },
      { price: 2958.0, quantity: 20.0 },
    ],
  },
};

const DEFAULT_MID = 100;

/**
 * Symbols outside the seeded set get a generic book shaped like the reference one, so an
 * arbitrary pair typed into the workspace still produces a real fill estimate.
 */
function syntheticBook(symbol: string): OrderBook {
  const steps = [
    { offset: 0, quantity: 0.4 },
    { offset: 0.002, quantity: 0.35 },
    { offset: 0.004, quantity: 0.25 },
    { offset: 0.006, quantity: 4.0 },
    { offset: 0.008, quantity: 8.0 },
    { offset: 0.012, quantity: 20.0 },
  ];
  return {
    symbol,
    asks: steps.map(({ offset, quantity }) => ({
      price: Number((DEFAULT_MID * (1 + offset)).toFixed(4)),
      quantity,
    })),
    bids: steps.map(({ offset, quantity }) => ({
      price: Number((DEFAULT_MID * (1 - offset - 0.002)).toFixed(4)),
      quantity,
    })),
  };
}

export function demoOrderBook(symbol: string): OrderBook {
  return DEMO_BOOKS[symbol.toUpperCase()] ?? syntheticBook(symbol);
}
