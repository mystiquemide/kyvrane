import { evaluateTrade } from "@/lib/engine/verdict";
import type { TradeAssessmentInput } from "@/types/trade";
export async function POST(request: Request) {
  const input = (await request.json()) as TradeAssessmentInput;
  return Response.json(evaluateTrade(input));
}
