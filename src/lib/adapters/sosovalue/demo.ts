import type { EvidenceRecord } from "./index";

/**
 * Seeded SoSoValue evidence used when no SoSoValue credentials are configured.
 *
 * Without this the adapter returned an empty list, the analyze route discarded it, and no
 * evidence ever reached the policy engine. Everything derived from these records is labelled
 * `demo` and must never be presented as live market intelligence.
 *
 * Timestamps are relative to now so freshness is meaningful rather than permanently stale.
 * The set carries no contradictions, so a clean proposal is judged on its execution economics
 * rather than being incidentally gated by seeded evidence.
 */
const MINUTE = 60_000;

export function demoEvidence(symbol: string): EvidenceRecord[] {
  const now = Date.now();
  const at = (minutesAgo: number) => new Date(now - minutesAgo * MINUTE).toISOString();

  return [
    {
      title: `${symbol} spot inflows positive across the last session`,
      publishedAt: at(10),
      stance: "supporting",
    },
    {
      title: `${symbol} funding rate neutral, no crowding signal`,
      publishedAt: at(18),
      stance: "neutral",
    },
    {
      title: `${symbol} order-book depth steady at the top of book`,
      publishedAt: at(24),
      stance: "supporting",
    },
  ];
}
