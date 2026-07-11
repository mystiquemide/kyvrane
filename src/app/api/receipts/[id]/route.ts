import { receiptStore } from "@/lib/engine/receipt";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const receipt = receiptStore.get(id);
  if (!receipt) return Response.json({ error: "RECEIPT_NOT_FOUND" }, { status: 404 });
  return Response.json({ receipt });
}
