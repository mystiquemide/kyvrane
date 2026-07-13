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
const PAGE_SIZE = 20;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** Pull the item array out of whichever envelope the response arrived in. */
function extractItems(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  if (!isRecord(raw)) return [];

  for (const candidate of [raw.data, raw.list, raw.items]) {
    if (Array.isArray(candidate)) return candidate;
    if (isRecord(candidate) && Array.isArray(candidate.list)) return candidate.list;
  }
  return [];
}

/**
 * SoSoValue news items carry `title`, `release_time` (epoch ms), and `matched_currencies`,
 * but no sentiment field. There is nothing in the payload from which a supporting or
 * contradicting stance can be honestly derived, so live items are recorded as `neutral`.
 *
 * This is a deliberate, conservative choice: inventing a stance would let a fabricated
 * "contradiction" gate real capital. Freshness is the signal SoSoValue genuinely provides,
 * and freshness is what policy consumes from it.
 */
function fromNewsItem(object: Record<string, unknown>, symbol: string): EvidenceRecord | null {
  const title = object.title;
  const releaseTime = object.release_time ?? object.releaseTime;
  if (typeof title !== "string") return null;

  const millis = typeof releaseTime === "number" ? releaseTime : Number(releaseTime);
  if (!Number.isFinite(millis) || millis <= 0) return null;

  const matched = object.matched_currencies ?? object.matchedCurrencies;
  if (Array.isArray(matched) && matched.length > 0) {
    const base = symbol.split(/[-/_]/)[0]?.toUpperCase();
    const mentions = matched.some((entry) => {
      const text = isRecord(entry) ? String(entry.currency ?? entry.symbol ?? entry.name ?? "") : String(entry);
      return base ? text.toUpperCase().includes(base) : false;
    });
    if (!mentions) return null;
  }

  return { title, publishedAt: new Date(millis).toISOString(), stance: "neutral" };
}

function normalizeEvidence(raw: unknown, symbol: string): EvidenceRecord[] {
  const records: EvidenceRecord[] = [];

  for (const item of extractItems(raw)) {
    if (!isRecord(item)) continue;

    // Already in the engine's shape (used by contract tests and any pre-normalized source).
    if (
      typeof item.title === "string" &&
      typeof item.publishedAt === "string" &&
      STANCES.has(item.stance as EvidenceRecord["stance"])
    ) {
      records.push({
        title: item.title,
        publishedAt: item.publishedAt,
        stance: item.stance as EvidenceRecord["stance"],
      });
      continue;
    }

    const mapped = fromNewsItem(item, symbol);
    if (mapped) records.push(mapped);
  }

  return records;
}

export function createSoSoValueAdapter(): SoSoValueAdapterLike {
  return {
    async getEvidence(symbol: string): Promise<EvidenceResponse> {
      const apiKey = process.env.SOSOVALUE_API_KEY;
      const baseUrl = process.env.SOSOVALUE_API_BASE_URL;

      if (!apiKey || !baseUrl) {
        return { data: demoEvidence(symbol), source: buildSource("demo") };
      }

      // Featured news feed. SoSoValue authenticates with `x-soso-api-key`,
      // NOT an Authorization bearer token.
      // GET {base}/news/pick?page=1&page_size=20
      const target = `${baseUrl.replace(/\/$/, "")}/news/pick?page=1&page_size=${PAGE_SIZE}`;

      try {
        const response = await fetch(target, {
          headers: {
            "x-soso-api-key": apiKey,
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          return { data: demoEvidence(symbol), source: buildSource("demo") };
        }

        const raw = await response.json();
        const data = normalizeEvidence(raw, symbol);
        if (data.length === 0) {
          return { data: demoEvidence(symbol), source: buildSource("demo") };
        }

        return { data, source: buildSource("live") };
      } catch {
        // A sponsor outage degrades to demo, labelled demo. It never fakes live data.
        return { data: demoEvidence(symbol), source: buildSource("demo") };
      }
    },
  };
}
