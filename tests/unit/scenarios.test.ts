import { describe, expect, it } from "vitest";

import { SCENARIOS } from "../../src/lib/scenarios/fixtures";
import { evaluateTrade } from "../../src/lib/engine/verdict";
import { createReceipt } from "../../src/lib/engine/receipt";

describe("verdict scenarios", () => {
  it("covers all three verdicts", () => {
    expect(SCENARIOS.map((scenario) => scenario.expectedVerdict).sort()).toEqual(["APPROVE", "BLOCK", "REVIEW"]);
  });

  it.each(SCENARIOS)("$id deterministically returns $expectedVerdict", (scenario) => {
    const decision = evaluateTrade(scenario.input);
    expect(decision.verdict).toBe(scenario.expectedVerdict);
  });

  it.each(SCENARIOS)("$id records the reason codes it claims to demonstrate", (scenario) => {
    const decision = evaluateTrade(scenario.input);
    for (const code of scenario.expectedReasonCodes) {
      expect(decision.reasonCodes).toContain(code);
    }
  });

  it("APPROVE scenario carries no reason codes", () => {
    const approve = SCENARIOS.find((scenario) => scenario.expectedVerdict === "APPROVE");
    expect(approve).toBeDefined();
    expect(evaluateTrade(approve!.input).reasonCodes).toEqual([]);
  });

  it("returns the same verdict and reason codes every run, which is the reproducibility guarantee", () => {
    for (const scenario of SCENARIOS) {
      const first = evaluateTrade(scenario.input);
      const second = evaluateTrade(scenario.input);
      expect(second.verdict).toBe(first.verdict);
      expect(second.reasonCodes).toEqual(first.reasonCodes);
    }
  });

  /**
   * The content hash seals the whole receipt, issue time included. It is tamper evidence,
   * not an input fingerprint, so two runs of the same scenario legitimately differ.
   * Do not claim "same input, same hash" anywhere in the product.
   */
  it("seals identical content issued at the same instant to the same hash", async () => {
    const scenario = SCENARIOS[0];
    const at = "2026-07-13T00:00:00.000Z";
    const first = await createReceipt(scenario.input, evaluateTrade(scenario.input), at);
    const second = await createReceipt(scenario.input, evaluateTrade(scenario.input), at);
    expect(first.contentHash).toBe(second.contentHash);
  });

  it("changes the hash when the issue time changes", async () => {
    const scenario = SCENARIOS[0];
    const decision = evaluateTrade(scenario.input);
    const first = await createReceipt(scenario.input, decision, "2026-07-13T00:00:00.000Z");
    const second = await createReceipt(scenario.input, decision, "2026-07-13T00:00:01.000Z");
    expect(first.contentHash).not.toBe(second.contentHash);
  });

  it("produces different hashes for different scenarios issued at the same instant", async () => {
    const at = "2026-07-13T00:00:00.000Z";
    const hashes = await Promise.all(
      SCENARIOS.map(async (scenario) => (await createReceipt(scenario.input, evaluateTrade(scenario.input), at)).contentHash),
    );
    expect(new Set(hashes).size).toBe(SCENARIOS.length);
  });
});
