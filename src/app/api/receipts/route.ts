import { receiptStore } from "@/lib/engine/receipt";

export async function GET() {
  return Response.json({ receipts: receiptStore.list() });
}
