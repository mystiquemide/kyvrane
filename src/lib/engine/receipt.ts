import { evaluateTrade } from "@/lib/engine/verdict";
import type { DecisionResult, TradeAssessmentInput } from "@/types/trade";

export interface TradeProofReceipt {
  id: string;
  contentHash: string;
  createdAt: string;
  assessment: TradeAssessmentInput;
  proposal: TradeAssessmentInput["proposal"];
  evidence: TradeAssessmentInput["evidence"];
  policyVersion: string;
  decision: DecisionResult;
}

export interface ReceiptReplay {
  originalReceiptId: string;
  replayedAt: string;
  decision: DecisionResult;
}

function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, entry]) => `${JSON.stringify(key)}:${canonicalJson(entry)}`);
    return `{${entries.join(",")}}`;
  }
  return JSON.stringify(value);
}

async function sha256(value: unknown): Promise<string> {
  const bytes = new TextEncoder().encode(canonicalJson(value));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child);
  }
  return value;
}

function snapshot<T>(value: T): T {
  return structuredClone(value);
}

export async function createReceipt(
  input: TradeAssessmentInput,
  decision: DecisionResult,
  createdAt = new Date().toISOString(),
): Promise<TradeProofReceipt> {
  const assessment = snapshot(input);
  const decisionSnapshot = snapshot(decision);
  const contentHash = await sha256({ createdAt, assessment, decision: decisionSnapshot });

  return deepFreeze({
    id: crypto.randomUUID(),
    contentHash,
    createdAt,
    assessment,
    proposal: assessment.proposal,
    evidence: assessment.evidence,
    policyVersion: decisionSnapshot.policyVersion,
    decision: decisionSnapshot,
  });
}

class ReceiptStore {
  private readonly receipts = new Map<string, TradeProofReceipt>();

  save(receipt: TradeProofReceipt): TradeProofReceipt {
    if (this.receipts.has(receipt.id)) throw new Error("RECEIPT_ALREADY_EXISTS");
    const stored = deepFreeze(snapshot(receipt));
    this.receipts.set(stored.id, stored);
    return stored;
  }

  get(id: string): TradeProofReceipt | null {
    const receipt = this.receipts.get(id);
    return receipt ? deepFreeze(snapshot(receipt)) : null;
  }

  list(): TradeProofReceipt[] {
    return Array.from(this.receipts.values())
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
      .map((receipt) => deepFreeze(snapshot(receipt)));
  }

  async replay(id: string): Promise<ReceiptReplay> {
    const receipt = this.receipts.get(id);
    if (!receipt) throw new Error("RECEIPT_NOT_FOUND");
    const decision = evaluateTrade(receipt.assessment);
    return deepFreeze({
      originalReceiptId: id,
      replayedAt: new Date().toISOString(),
      decision: snapshot({ ...decision, adapterResults: receipt.decision.adapterResults }),
    });
  }

  clear(): void {
    this.receipts.clear();
  }
}

const globalReceipts = globalThis as typeof globalThis & { __kyvraneReceiptStore?: ReceiptStore };
export const receiptStore = globalReceipts.__kyvraneReceiptStore ??= new ReceiptStore();
