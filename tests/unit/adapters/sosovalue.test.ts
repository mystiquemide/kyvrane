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

  it("authenticates with x-soso-api-key, not an Authorization bearer token", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { list: [{ title: "ETH inflows", release_time: Date.now() }] } }),
      text: async () => "",
    } as Response);
    global.fetch = fetchMock;

    await createSoSoValueAdapter().getEvidence("ETH-USDC");

    const init = fetchMock.mock.calls[0][1] as RequestInit;
    const headers = init.headers as Record<string, string>;
    expect(headers["x-soso-api-key"]).toBe(API_KEY);
    expect(headers.Authorization).toBeUndefined();
    expect(String(fetchMock.mock.calls[0][0])).toContain("/news/pick");
  });

  it("maps SoSoValue news items into evidence records", async () => {
    const releaseTime = Date.now() - 5 * 60_000;
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { list: [{ title: "ETH spot inflows positive", release_time: releaseTime }] } }),
      text: async () => "",
    } as Response);

    const result = await createSoSoValueAdapter().getEvidence("ETH-USDC");

    expect(result.source.mode).toBe("live");
    expect(result.data[0].title).toBe("ETH spot inflows positive");
    expect(Date.parse(result.data[0].publishedAt)).toBe(releaseTime);
    // SoSoValue news carries no sentiment field, so a stance is never invented.
    expect(result.data[0].stance).toBe("neutral");
  });

  /**
   * Design change, made deliberately. These used to throw. Throwing left the analyze route
   * with no evidence provenance at all, so a receipt silently fell back to the caller's own
   * claimed evidence with no indication the sponsor had failed.
   *
   * A failure now degrades to demo data that is labelled `demo`. The receipt says plainly
   * that the evidence did not come from the live provider, which is more honest than
   * dropping the provenance entirely.
   */
  it("degrades to demo-labelled evidence on an API error", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 502,
      text: async () => "Bad Gateway",
      json: async () => ({}),
    } as Response);

    const result = await createSoSoValueAdapter().getEvidence("ETH-USDC");

    expect(result.source.mode).toBe("demo");
    expect(result.data.length).toBeGreaterThan(0);
  });

  it("degrades to demo-labelled evidence on a network error", async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error("Network timeout"));

    const result = await createSoSoValueAdapter().getEvidence("ETH-USDC");

    expect(result.source.mode).toBe("demo");
    expect(result.source.provider).toBe("SoSoValue");
  });

  it("degrades to demo rather than reporting an empty live evidence set", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { list: [] } }),
      text: async () => "",
    } as Response);

    const result = await createSoSoValueAdapter().getEvidence("ETH-USDC");

    // An empty live list would mean zero evidence reached the engine, which is the exact
    // failure this whole adapter exists to prevent.
    expect(result.source.mode).toBe("demo");
    expect(result.data.length).toBeGreaterThan(0);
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
