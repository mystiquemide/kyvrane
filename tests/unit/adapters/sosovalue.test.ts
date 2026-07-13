import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  buildSource,
  createSoSoValueAdapter,
} from "@/lib/adapters/sosovalue/server";
import type { SourceMetadata } from "@/lib/adapters/types";

const API_KEY = "test-sosovalue-key";
const BASE_URL = "https://nucleus.sosovalue.com";

describe("createSoSoValueAdapter", () => {
  beforeEach(() => {
    process.env.SOSOVALUE_API_KEY = API_KEY;
    process.env.SOSOVALUE_API_BASE_URL = BASE_URL;
  });

  afterEach(() => {
    delete process.env.SOSOVALUE_API_KEY;
    delete process.env.SOSOVALUE_API_BASE_URL;
  });

  it("returns seeded demo evidence when credentials are missing", async () => {
    delete process.env.SOSOVALUE_API_KEY;
    delete process.env.SOSOVALUE_API_BASE_URL;

    const result = await createSoSoValueAdapter().getEvidence("ETH-USDC");

    // An empty list here meant no evidence ever reached the policy engine.
    expect(result.data.length).toBeGreaterThan(0);
    expect(result.source.provider).toBe("SoSoValue");
    expect(result.source.mode).toBe("demo");
    expect(typeof result.source.retrievedAt).toBe("string");
  });

  it("maps live API responses into normalized evidence records", async () => {
    const fixture = [
      { title: "Bullish on ETH", publishedAt: "2026-07-11T15:00:00Z", stance: "supporting" },
    ];

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => fixture,
      text: async () => "",
    } as Response);

    const adapter = createSoSoValueAdapter();
    const result = await adapter.getEvidence("ETH-USDC");

    expect(result.data).toEqual([
      expect.objectContaining({ title: "Bullish on ETH", stance: "supporting" }),
    ]);
    expect(result.source.mode).toBe("live");
    expect(typeof result.source.retrievedAt).toBe("string");
  });

  it("returns an empty data array when the API body is not an array", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ items: [] }),
      text: async () => "",
    } as Response);

    const adapter = createSoSoValueAdapter();
    const result = await adapter.getEvidence("ETH-USDC");

    expect(result.data).toEqual([]);
    expect(result.source.mode).toBe("live");
  });

  it("throws on invalid evidence record shapes instead of returning partial data", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ title: "Missing stance" }],
      text: async () => "",
    } as Response);

    const adapter = createSoSoValueAdapter();

    await expect(adapter.getEvidence("ETH-USDC")).rejects.toThrow("Invalid EvidenceRecord shape");
  });

  it("surfaces API errors while preserving status and body text", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 502,
      text: async () => "Bad Gateway",
      json: async () => ({}),
    } as Response);

    const adapter = createSoSoValueAdapter();

    await expect(adapter.getEvidence("ETH-USDC")).rejects.toThrow("SoSoValue API error 502: Bad Gateway");
  });

  it("propagates network errors instead of silently returning demo data", async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error("Network timeout"));

    const adapter = createSoSoValueAdapter();

    await expect(adapter.getEvidence("ETH-USDC")).rejects.toThrow("Network timeout");
  });

  it("returns an empty body when credentials are present and the API succeeds", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
      text: async () => "",
    } as Response);

    const adapter = createSoSoValueAdapter();
    const result = await adapter.getEvidence("ETH-USDC");

    expect(result.data).toEqual([]);
    expect(result.source.mode).toBe("live");
    expect(result.source.provider).toBe("SoSoValue");
  });
});

describe("buildSource helper", () => {
  it("returns live metadata with stable shape", () => {
    const metadata = buildSource("live");

    expect<SourceMetadata>(metadata).toEqual({
      provider: "SoSoValue",
      mode: "live",
      retrievedAt: expect.any(String),
    });
  });

  it("returns demo metadata with stable shape", () => {
    const metadata = buildSource("demo");

    expect<SourceMetadata>(metadata).toEqual({
      provider: "SoSoValue",
      mode: "demo",
      retrievedAt: expect.any(String),
    });
  });
});
