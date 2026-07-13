import type { Metadata } from "next";
import Link from "next/link";
import { CircleDot, ShieldCheck, TriangleAlert } from "lucide-react";

import { PublicPageShell } from "@/components/public/PublicPageShell";
import { getProviderStatuses, getServiceStatus, type ProviderMode } from "@/lib/providers/status";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "System status | Kyvrane",
  description: "Which providers Kyvrane is running on right now, and whether their data is live or demo.",
};

const MODE_COPY: Record<ProviderMode, { label: string; className: string; meaning: string }> = {
  live: {
    label: "LIVE",
    className: "mode-live",
    meaning: "Responding with configured provider data.",
  },
  demo: {
    label: "DEMO",
    className: "mode-demo",
    meaning: "Partially configured. The adapter falls back to local input.",
  },
  unconfigured: {
    label: "UNCONFIGURED",
    className: "mode-unconfigured",
    meaning: "No credentials set. The adapter uses local input.",
  },
};

export default function StatusPage() {
  const providers = getProviderStatuses();
  const service = getServiceStatus(providers);
  const checkedAt = new Date().toISOString().replace("T", " ").slice(0, 19);

  return (
    <PublicPageShell
      eyebrow="System status"
      title="What Kyvrane is running on."
      summary="Provider modes are reported exactly as they are. Fallback data is labelled demo and never presented as live."
      updated={`${checkedAt} UTC`}
    >
      <div className="public-content status-content">
        <section id="service">
          <p className="doc-index">01 / SERVICE</p>
          <h2>{service === "ok" ? "All providers live." : "Running on fallback data."}</h2>
          <p>
            {service === "ok"
              ? "Every configured provider is responding with live data. Verdicts are evaluated against current market conditions."
              : "At least one provider is not configured with live credentials, so its adapter is serving local input. Verdicts below are still deterministic and receipts are still hash-sealed. What changes is the freshness and origin of the inputs, not the integrity of the decision."}
          </p>
        </section>

        <section id="providers">
          <p className="doc-index">02 / PROVIDERS</p>
          <h2>Provider modes</h2>
          <div className="status-list">
            {providers.map((provider) => {
              const mode = MODE_COPY[provider.mode];
              return (
                <div key={provider.name} className="status-row">
                  <div className="status-row-head">
                    <strong>{provider.name}</strong>
                    <span className={`mode-badge ${mode.className}`}>
                      <CircleDot size={11} />
                      {mode.label}
                    </span>
                  </div>
                  <span className="status-feeds">{provider.feeds}</span>
                  <span className="status-meaning">{mode.meaning}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section id="honesty">
          <p className="doc-index">03 / WHAT DEMO MODE DOES NOT CHANGE</p>
          <h2>Demo data still produces a real verdict.</h2>
          <p>
            The policy engine is pure. It performs no network calls and consults no model. Given the same assessment input it
            returns the same <code>APPROVE</code>, <code>REVIEW</code>, or <code>BLOCK</code> with the same reason codes, whether
            that input arrived from a live provider or from local fallback. A receipt issued in demo mode is a real receipt of a
            real decision over the data it was given. It is not evidence about the live market.
          </p>
          <p>
            The distinction Kyvrane refuses to blur: demo data can be stale or synthetic, and the interface says so on every
            receipt via its provenance badges. Nothing here upgrades fallback input into a live market claim.
          </p>
        </section>

        <section id="policy">
          <p className="doc-index">04 / ACTIVE POLICY</p>
          <h2>Thresholds in force</h2>
          <div className="definition-list">
            <div>
              <strong>KYVRANE-V1</strong>
              <p>Active policy version. Deterministic TypeScript, no AI in the authorization path.</p>
            </div>
            <div>
              <strong>MIN NET EDGE 1.00%</strong>
              <p>Net executable edge below this is blocked.</p>
            </div>
            <div>
              <strong>MAX SLIPPAGE 0.75%</strong>
              <p>Estimated slippage above this is blocked.</p>
            </div>
          </div>
          <p>
            The full pipeline and every reason code are documented in <Link href="/docs#verdicts">the verdict reference</Link>.
          </p>
        </section>

        <section id="run">
          <p className="doc-index">05 / VERIFY IT</p>
          <h2>Run an assessment against current conditions.</h2>
          <p>
            The workspace evaluates a proposal against the modes shown above and returns a hash-sealed receipt. Every receipt
            carries the provenance of the data it used.
          </p>
          <div className="status-actions">
            <Link className="nav-action" href="/#assessment">
              <ShieldCheck size={15} />
              Open the workspace
            </Link>
            <Link className="nav-action" href="/scenarios">
              <TriangleAlert size={15} />
              See the three verdicts
            </Link>
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
}
