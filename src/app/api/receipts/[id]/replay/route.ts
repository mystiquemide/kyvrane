import { receiptStore } from "@/lib/engine/receipt";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  try {
    const replay = await receiptStore.replay(id);
    return Response.json({ replay });
  } catch (error) {
    if (error instanceof Error && error.message === "RECEIPT_NOT_FOUND") {
      return Response.json({ error: "RECEIPT_NOT_FOUND" }, { status: 404 });
    }
    throw error;
  }
}
