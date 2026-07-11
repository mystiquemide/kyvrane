import { evaluateTrade } from "@/lib/engine/verdict";
import { isTradeAssessmentInput } from "@/lib/schemas/trade-assessment";

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return Response.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  if (!isTradeAssessmentInput(input)) {
    return Response.json({ error: "INVALID_TRADE_ASSESSMENT" }, { status: 400 });
  }

  return Response.json(evaluateTrade(input));
}
