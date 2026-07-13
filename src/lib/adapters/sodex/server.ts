import type { ProviderResult, SourceMetadata } from "../types";
import type { OrderBook, OrderBookLevel, SoDexAdapter } from "./index";
import type { TradeProposal } from "@/types/trade";
import { demoOrderBook } from "./demo";
import { toSodexSymbol } from "./symbols";

export interface FillEstimate {
  requestedQuantity: number;
  filledQuantity: number;
  unfilledQuantity: number;
  bestPrice: number;
  averageFillPrice: number;
  notionalUsd: number;
  slippagePct: number;
  complete: boolean;
}

const round = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

export function estimateFill(book: OrderBook, side: TradeProposal["side"], quantity: number): FillEstimate {
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error("Quantity must be greater than zero");
  }

  const levels = side === "BUY" ? book.asks : book.bids;
  const executable = levels
    .filter(isValidLevel)
    .sort((left, right) => (side === "BUY" ? left.price - right.price : right.price - left.price));

  if (executable.length === 0) {
    throw new Error("Order book has no executable levels");
  }

  let remaining = quantity;
  let filledQuantity = 0;
  let notionalUsd = 0;

  for (const level of executable) {
    if (remaining <= 0) break;
    const fillQuantity = Math.min(level.quantity, remaining);
    filledQuantity += fillQuantity;
    notionalUsd += fillQuantity * level.price;
    remaining -= fillQuantity;
  }

  const bestPrice = executable[0].price;
  const averageFillPrice = notionalUsd / filledQuantity;
  const adverseMove = side === "BUY" ? averageFillPrice - bestPrice : bestPrice - averageFillPrice;

  return {
    requestedQuantity: quantity,
    filledQuantity: round(filledQuantity),
    unfilledQuantity: round(Math.max(0, remaining)),
    bestPrice,
    averageFillPrice: round(averageFillPrice),
    notionalUsd: round(notionalUsd),
    slippagePct: round((adverseMove / bestPrice) * 100),
    complete: remaining <= Number.EPSILON,
  };
}

export function createSoDexAdapter(): SoDexAdapter {
  return {
    async getOrderBook(symbol: string): Promise<ProviderResult<OrderBook>> {
      const baseUrl = process.env.SODEX_API_BASE_URL;
      if (!baseUrl) {
        return { data: demoOrderBook(symbol), source: source("demo") };
      }

      // GET {base}/markets/{vBASE_vQUOTE}/orderbook?limit=n  (public, no auth)
      const venueSymbol = toSodexSymbol(symbol);
      const target = `${baseUrl.replace(/\/$/, "")}/markets/${encodeURIComponent(venueSymbol)}/orderbook?limit=${DEPTH_LIMIT}`;

      // A venue outage must never take a verdict down, and must never be laundered
      // into looking like live data. Any failure degrades to the demo book, labelled demo.
      try {
        const response = await fetch(target, { headers: { Accept: "application/json" } });
        if (!response.ok) return { data: demoOrderBook(symbol), source: source("demo") };

        const raw = await response.json();
        const book = parseOrderBook(raw, symbol);
        if (!book) return { data: demoOrderBook(symbol), source: source("demo") };

        return { data: book, source: source("live") };
      } catch {
        return { data: demoOrderBook(symbol), source: source("demo") };
      }
    },
  };
}

const DEPTH_LIMIT = 50;

function source(mode: SourceMetadata["mode"]): SourceMetadata {
  return { provider: "SoDEX", mode, retrievedAt: new Date().toISOString() };
}

function isValidLevel(level: OrderBookLevel): boolean {
  return Number.isFinite(level.price) && level.price > 0 && Number.isFinite(level.quantity) && level.quantity > 0;
}

/**
 * SoDEX returns `{ code: 0, data: { bids: [[price, qty], ...], asks: [...] } }`
 * with the levels as string tuples. Normalize to the engine's numeric level shape
 * and drop anything malformed rather than letting a bad level poison a fill estimate.
 */
function parseLevels(raw: unknown): OrderBookLevel[] | null {
  if (!Array.isArray(raw)) return null;

  const levels: OrderBookLevel[] = [];
  for (const entry of raw) {
    if (!Array.isArray(entry) || entry.length < 2) return null;
    const level = { price: Number(entry[0]), quantity: Number(entry[1]) };
    if (isValidLevel(level)) levels.push(level);
  }
  return levels;
}

function parseOrderBook(raw: unknown, symbol: string): OrderBook | null {
  if (typeof raw !== "object" || raw === null) return null;
  const envelope = raw as Record<string, unknown>;

  if (typeof envelope.code === "number" && envelope.code !== 0) return null;

  const data = envelope.data;
  if (typeof data !== "object" || data === null) return null;
  const payload = data as Record<string, unknown>;

  const bids = parseLevels(payload.bids);
  const asks = parseLevels(payload.asks);
  if (!bids || !asks || (bids.length === 0 && asks.length === 0)) return null;

  return { symbol, bids, asks };
}
