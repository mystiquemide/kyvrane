import type { Metadata } from "next";
import Link from "next/link";

import { PublicPageShell } from "@/components/public/PublicPageShell";
import { ScenarioGallery } from "@/components/scenarios/ScenarioGallery";
import { SCENARIOS } from "@/lib/scenarios/fixtures";

export const metadata: Metadata = {
  title: "Verdict scenarios | Kyvrane",
  description: "Three fixed proposals that deterministically return APPROVE, REVIEW, and BLOCK. Run them yourself.",
};

export default function ScenariosPage() {
  return (
    <PublicPageShell
      eyebrow="Reproducible verdicts"
      title="Same input. Same verdict. Every time."
      summary="Three fixed proposals. One returns APPROVE, one REVIEW, one BLOCK. Run them yourself and watch deterministic policy code decide, not a model."
      updated="POLICY KYVRANE-V1"
    >
      <div className="public-content scenarios-content">
        <section id="scenarios">
          <p className="doc-index">01 / THE THREE VERDICTS</p>
          <h2>Run them and compare.</h2>
          <p>
            Each scenario is a fixed assessment input. The verdict beside it is not a label chosen by hand: it is what the policy
            engine returns, and the test suite asserts it on every commit. Change one number in the proposal and the verdict
            changes with it.
          </p>
          <ScenarioGallery scenarios={SCENARIOS} />
        </section>

        <section id="hash">
          <p className="doc-index">02 / WHAT THE HASH PROVES</p>
          <h2>The receipt is sealed, not fingerprinted.</h2>
          <p>
            Every receipt carries a SHA-256 hash over its canonical content, including the moment it was issued. That seal reveals
            any later change to the receipt. Because the issue time is inside the seal, running the same scenario twice
            produces two different hashes, and that is correct: they are two distinct receipts of two distinct decisions taken at
            two distinct times.
          </p>
          <p>
            The reproducibility guarantee lives in the verdict, not the hash. The same input always yields the same{" "}
            <code>APPROVE</code>, <code>REVIEW</code>, or <code>BLOCK</code> with the same reason codes. The hash proves the
            receipt of that decision has not been tampered with since it was issued. It does not prove a market outcome and it
            does not guarantee profit.
          </p>
        </section>

        <section id="authority">
          <p className="doc-index">03 / WHO DECIDES</p>
          <h2>No model is in this path.</h2>
          <p>
            The engine performs no network calls and consults no AI. It is pure TypeScript over declared thresholds. AI may
            summarize evidence elsewhere in a workflow, but it cannot return <code>APPROVE</code>, <code>REVIEW</code>, or{" "}
            <code>BLOCK</code>, and it cannot authorize capital. That boundary is the product.
          </p>
          <p>
            Provider modes currently feeding the pipeline are published on <Link href="/status">the status page</Link>.
          </p>
        </section>

        <section id="build">
          <p className="doc-index">04 / YOUR TURN</p>
          <h2>Build your own proposal.</h2>
          <p>
            The workspace takes any pair, side, quantity, and expected return, prices execution against it, and returns a receipt
            on the same deterministic path these three scenarios use.
          </p>
          <div className="status-actions">
            <Link className="nav-action" href="/#assessment">
              Open the workspace
            </Link>
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
}
