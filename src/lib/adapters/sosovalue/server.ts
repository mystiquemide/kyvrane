import type { EvidenceRecord } from "./index";
import type { SourceMetadata } from "../types";
import { demoEvidence } from "./demo";

type EvidenceResponse = { data: EvidenceRecord[]; source: SourceMetadata };

export interface SoSoValueAdapterLike {
  getEvidence(symbol: string): Promise<EvidenceResponse>;
}

const buildSource = (mode: SourceMetadata["mode"]): SourceMetadata => ({
  provider: "SoSoValue",
  mode,
  retrievedAt: new Date().toISOString(),
});

export { buildSource };

const STANCES = new Set<EvidenceRecord["stance"]>(["supporting", "contradicting", "neutral"]);

function normalizeEvidence(raw: unknown): EvidenceRecord[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw.map((record): EvidenceRecord => {
    const object = record as Record<string, unknown>;
    if (
      typeof object.title !== "string" ||
      typeof object.publishedAt !== "string" ||
      typeof object.stance === "undefined" ||
      !STANCES.has(object.stance as EvidenceRecord["stance"])
    ) {
      throw new Error("Invalid EvidenceRecord shape");
    }
    return {
      title: object.title,
      publishedAt: object.publishedAt,
      stance: object.stance as EvidenceRecord["stance"],
    };
  });
}

export function createSoSoValueAdapter(): SoSoValueAdapterLike {
  return {
    async getEvidence(symbol: string): Promise<EvidenceResponse> {
      const apiKey = process.env.SOSOVALUE_API_KEY;
      const baseUrl = process.env.SOSOVALUE_API_BASE_URL;

      if (!apiKey || !baseUrl) {
        return { data: demoEvidence(symbol), source: buildSource("demo") };
      }

      const target = `${baseUrl.replace(/\/$/, "")}/evidence?symbol=${encodeURIComponent(symbol)}`;
      const response = await fetch(target, {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`SoSoValue API error ${response.status}: ${text}`);
      }

      const raw = await response.json();
      const data = normalizeEvidence(raw);
      return { data, source: buildSource("live") };
    },
  };
}
