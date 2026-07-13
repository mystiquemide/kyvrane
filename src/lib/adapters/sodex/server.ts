import type { ProviderResult, SourceMetadata } from "../types";
import type { OrderBook, OrderBookLevel, SoDexAdapter } from "./index";
import type { TradeProposal } from "@/types/trade";
import { demoOrderBook } from "./demo";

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

      const target = `${baseUrl.replace(/\/$/, "")}/orderbook?symbol=${encodeURIComponent(symbol)}`;
      const response = await fetch(target, { headers: { Accept: "application/json" } });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`SoDEX API error ${response.status}: ${text}`);
      }

      const raw = await response.json();
      if (!isOrderBook(raw)) {
        throw new Error("Invalid SoDEX order book shape");
      }
      if (raw.symbol !== symbol) {
        throw new Error(`SoDEX order book symbol mismatch: requested ${symbol}, received ${raw.symbol}`);
      }

      return { data: raw, source: source("live") };
    },
  };
}

function source(mode: SourceMetadata["mode"]): SourceMetadata {
  return { provider: "SoDEX", mode, retrievedAt: new Date().toISOString() };
}

function isValidLevel(level: OrderBookLevel): boolean {
  return Number.isFinite(level.price) && level.price > 0 && Number.isFinite(level.quantity) && level.quantity > 0;
}

function isOrderBook(raw: unknown): raw is OrderBook {
  if (typeof raw !== "object" || raw === null) return false;
  const value = raw as Record<string, unknown>;
  return (
    typeof value.symbol === "string" &&
    Array.isArray(value.bids) &&
    Array.isArray(value.asks) &&
    value.bids.every((level) => typeof level === "object" && level !== null && isValidLevel(level as OrderBookLevel)) &&
    value.asks.every((level) => typeof level === "object" && level !== null && isValidLevel(level as OrderBookLevel))
  );
}
