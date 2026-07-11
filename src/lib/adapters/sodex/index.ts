import type { ProviderResult } from "../types";
export interface OrderBookLevel { price: number; quantity: number }
export interface OrderBook { symbol: string; bids: OrderBookLevel[]; asks: OrderBookLevel[] }
export interface SoDexAdapter { getOrderBook(symbol: string): Promise<ProviderResult<OrderBook>> }
