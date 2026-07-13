import { createSoDexAdapter, estimateFill } from "@/lib/adapters/sodex/server";
import { createSoSoValueAdapter } from "@/lib/adapters/sosovalue/server";
import { evaluateTrade } from "@/lib/engine/verdict";
import { createReceipt, receiptStore } from "@/lib/engine/receipt";
import { isTradeAssessmentInput } from "@/lib/schemas/trade-assessment";
import type { EvidenceResult, SlippageResult, TradeAssessmentInput } from "@/types/trade";

/**
 * Sponsor results are consumed in both `live` and `demo` mode. Discarding demo results meant
 * the adapters never ran: no evidence reached the engine and `estimateFill` never executed,
 * so slippage was whatever the caller claimed. Mode travels with the data in `source.mode`
 * and the interface labels it, so demo input is never presented as live.
 */
async function adaptEvidence(symbol: string): Promise<EvidenceResult | null> {
  const result = await createSoSoValueAdapter().getEvidence(symbol);
  if (result.data.length === 0) return null;

  const publishedTimes = result.data
    .map((record) => Date.parse(record.publishedAt))
    .filter(Number.isFinite);
  const newestPublishedAt = publishedTimes.length > 0 ? Math.max(...publishedTimes) : 0;
  const freshnessMinutes = newestPublishedAt > 0
    ? Math.max(0, Math.round((Date.now() - newestPublishedAt) / 60_000))
    : Number.MAX_SAFE_INTEGER;

  return {
    symbol,
    freshnessMinutes,
    contradictionCount: result.data.filter((record) => record.stance === "contradicting").length,
    source: result.source,
  };
}

async function adaptSlippage(
  input: TradeAssessmentInput,
): Promise<SlippageResult | null> {
  const result = await createSoDexAdapter().getOrderBook(input.proposal.symbol);
  const levels = input.proposal.side === "BUY" ? result.data.asks : result.data.bids;
  if (levels.length === 0) return null;

  const fillEstimate = estimateFill(result.data, input.proposal.side, input.proposal.quantity);
  return {
    slippagePct: fillEstimate.slippagePct,
    feesPct: input.execution.feesPct,
    marketImpactPct: input.execution.marketImpactPct,
    fillComplete: fillEstimate.complete,
    unfilledQuantity: fillEstimate.unfilledQuantity,
    source: result.source,
    fillEstimate: {
      filledQuantity: fillEstimate.filledQuantity,
      bestPrice: fillEstimate.bestPrice,
      averageFillPrice: fillEstimate.averageFillPrice,
      notionalUsd: fillEstimate.notionalUsd,
      slippagePct: fillEstimate.slippagePct,
      complete: fillEstimate.complete,
    },
  };
}

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "content-type": "application/json" } });
}

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return json({ verdict: "ERROR", reasonCodes: ["INVALID_JSON"], policyVersion: "error", adapterResults: null, execution: null }, 400);
  }

  if (!isTradeAssessmentInput(input)) {
    return json({ verdict: "ERROR", reasonCodes: ["INVALID_TRADE_ASSESSMENT"], policyVersion: "error", adapterResults: null, execution: null }, 400);
  }

  const tradeInput = input as TradeAssessmentInput;
  const [evidence, slippage] = await Promise.all([
    adaptEvidence(tradeInput.proposal.symbol).catch(() => null),
    adaptSlippage(tradeInput).catch(() => null),
  ]);

  const evaluatedInput: TradeAssessmentInput = {
    ...tradeInput,
    evidence: evidence
      ? { freshnessMinutes: evidence.freshnessMinutes, contradictionCount: evidence.contradictionCount }
      : tradeInput.evidence,
    execution: slippage
      ? {
          slippagePct: slippage.slippagePct,
          feesPct: slippage.feesPct,
          marketImpactPct: slippage.marketImpactPct,
          fillComplete: slippage.fillComplete,
          unfilledQuantity: slippage.unfilledQuantity,
        }
      : tradeInput.execution,
  };
  const decision = evaluateTrade(evaluatedInput);
  const adapterResults = {
    ...(evidence ? { evidence } : {}),
    ...(slippage ? { slippage } : {}),
  };
  const decisionWithSources = { ...decision, adapterResults };
  const receipt = await createReceipt(evaluatedInput, decisionWithSources);
  receiptStore.save(receipt);

  return json({ ...decisionWithSources, receipt });
}
