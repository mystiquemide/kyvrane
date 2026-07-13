export type ProviderMode = "live" | "demo" | "unconfigured";

export interface ProviderStatus {
  name: "SoSoValue" | "SoDEX";
  mode: ProviderMode;
  feeds: string;
}

/**
 * A provider is only ever `live` when every credential its adapter needs is present.
 * `demo` means the adapter will fall back to local input. `unconfigured` means nothing is set.
 * Never widen this to report `live` optimistically: the whole product depends on this being honest.
 */
function resolveMode(required: (string | undefined)[]): ProviderMode {
  const present = required.filter((value) => Boolean(value && value.trim())).length;
  if (present === required.length) return "live";
  if (present === 0) return "unconfigured";
  return "demo";
}

export function getProviderStatuses(): ProviderStatus[] {
  return [
    {
      name: "SoSoValue",
      mode: resolveMode([process.env.SOSOVALUE_API_KEY, process.env.SOSOVALUE_API_BASE_URL]),
      feeds: "Market evidence: freshness and contradiction count",
    },
    {
      // SoDEX order-book depth is a public, unauthenticated endpoint. It needs a base URL,
      // not a key, which is why this can run live with no credentials provisioned.
      name: "SoDEX",
      mode: resolveMode([process.env.SODEX_API_BASE_URL]),
      feeds: "Order-book execution: slippage and fill estimate",
    },
  ];
}

export function getServiceStatus(providers: ProviderStatus[]): "ok" | "degraded" {
  return providers.every((provider) => provider.mode === "live") ? "ok" : "degraded";
}
