import { afterEach, describe, expect, it } from "vitest";

import { getProviderStatuses, getServiceStatus } from "../../src/lib/providers/status";

const KEYS = ["SOSOVALUE_API_KEY", "SOSOVALUE_API_BASE_URL", "SODEX_API_BASE_URL"] as const;

function clearProviderEnv() {
  for (const key of KEYS) delete process.env[key];
}

afterEach(clearProviderEnv);

describe("getProviderStatuses", () => {
  it("reports SoSoValue as unconfigured when neither key nor base url is set", () => {
    clearProviderEnv();
    const sosovalue = getProviderStatuses().find((provider) => provider.name === "SoSoValue");
    expect(sosovalue?.mode).toBe("unconfigured");
  });

  it("reports SoSoValue as demo when only one of key or base url is set", () => {
    clearProviderEnv();
    process.env.SOSOVALUE_API_KEY = "test-key";
    const sosovalue = getProviderStatuses().find((provider) => provider.name === "SoSoValue");
    expect(sosovalue?.mode).toBe("demo");
  });

  it("reports SoSoValue as live only when key and base url are both set", () => {
    clearProviderEnv();
    process.env.SOSOVALUE_API_KEY = "test-key";
    process.env.SOSOVALUE_API_BASE_URL = "https://example.test";
    const sosovalue = getProviderStatuses().find((provider) => provider.name === "SoSoValue");
    expect(sosovalue?.mode).toBe("live");
  });

  it("reports SoDEX as unconfigured without a base url and live with one", () => {
    clearProviderEnv();
    expect(getProviderStatuses().find((provider) => provider.name === "SoDEX")?.mode).toBe("unconfigured");
    process.env.SODEX_API_BASE_URL = "https://example.test";
    expect(getProviderStatuses().find((provider) => provider.name === "SoDEX")?.mode).toBe("live");
  });

  it("never reports a provider as live when its credentials are absent", () => {
    clearProviderEnv();
    for (const provider of getProviderStatuses()) {
      expect(provider.mode).not.toBe("live");
    }
  });

  it("describes what each provider feeds the pipeline", () => {
    clearProviderEnv();
    for (const provider of getProviderStatuses()) {
      expect(provider.feeds.length).toBeGreaterThan(0);
    }
  });
});

describe("getServiceStatus", () => {
  it("is degraded when any provider is not live", () => {
    clearProviderEnv();
    expect(getServiceStatus(getProviderStatuses())).toBe("degraded");
  });

  it("is ok only when every provider is live", () => {
    clearProviderEnv();
    process.env.SOSOVALUE_API_KEY = "test-key";
    process.env.SOSOVALUE_API_BASE_URL = "https://example.test";
    process.env.SODEX_API_BASE_URL = "https://example.test";
    expect(getServiceStatus(getProviderStatuses())).toBe("ok");
  });
});
