/**
 * SoDEX lists synthetic spot markets in `vBASE_vQUOTE` notation (vETH_vUSDC).
 * Kyvrane talks in `BASE-QUOTE`. This is the only place that knows the difference.
 */
export function toSodexSymbol(symbol: string): string {
  const raw = symbol.trim();
  if (/^v[A-Za-z0-9]+_v[A-Za-z0-9]+$/.test(raw)) return raw;

  const [base, quote] = raw.toUpperCase().split(/[-/_]/);
  if (!base || !quote) return raw;

  return `v${base}_v${quote}`;
}
