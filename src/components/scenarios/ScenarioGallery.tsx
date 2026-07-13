"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Fingerprint,
  LoaderCircle,
  Play,
  TriangleAlert,
  XCircle,
} from "lucide-react";

import type { Scenario } from "@/lib/scenarios/fixtures";
import { describeReasonCode } from "@/lib/engine/reason-labels";
import type { StoredReceipt } from "@/lib/client/receipt-history";

const verdictMeta = {
  APPROVE: { label: "Approved", icon: CheckCircle2, className: "verdict-approve" },
  REVIEW: { label: "Review required", icon: TriangleAlert, className: "verdict-review" },
  BLOCK: { label: "Blocked", icon: XCircle, className: "verdict-block" },
} as const;

type RunState =
  | { status: "idle" }
  | { status: "running" }
  | { status: "done"; receipt: StoredReceipt }
  | { status: "error" };

function shortHash(hash: string) {
  return `${hash.slice(0, 10)}…${hash.slice(-8)}`;
}

export function ScenarioGallery({ scenarios }: { scenarios: Scenario[] }) {
  const [runs, setRuns] = useState<Record<string, RunState>>({});

  async function run(scenario: Scenario) {
    setRuns((current) => ({ ...current, [scenario.id]: { status: "running" } }));
    try {
      const response = await fetch("/api/trades/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(scenario.input),
      });
      const body = await response.json();
      if (!response.ok || !body.receipt) throw new Error("ANALYSIS_FAILED");
      setRuns((current) => ({ ...current, [scenario.id]: { status: "done", receipt: body.receipt } }));
    } catch {
      setRuns((current) => ({ ...current, [scenario.id]: { status: "error" } }));
    }
  }

  return (
    <div className="scenario-list">
      {scenarios.map((scenario) => {
        const state = runs[scenario.id] ?? { status: "idle" };
        const expected = verdictMeta[scenario.expectedVerdict];
        const ExpectedIcon = expected.icon;
        const receipt = state.status === "done" ? state.receipt : null;
        const actual = receipt ? verdictMeta[receipt.decision.verdict] : null;
        const ActualIcon = actual?.icon;

        return (
          <article key={scenario.id} className="scenario-card">
            <div className="scenario-head">
              <span className="scenario-index">{scenario.index}</span>
              <span className={`scenario-expected ${expected.className}`}>
                <ExpectedIcon size={13} />
                {scenario.expectedVerdict}
              </span>
            </div>

            <h3>{scenario.title}</h3>
            <p className="scenario-demonstrates">{scenario.demonstrates}</p>

            <div className="scenario-inputs">
              <div>
                <span>PAIR</span>
                <strong>{scenario.input.proposal.symbol}</strong>
              </div>
              <div>
                <span>SIDE</span>
                <strong>{scenario.input.proposal.side}</strong>
              </div>
              <div>
                <span>QUANTITY</span>
                <strong>{scenario.input.proposal.quantity}</strong>
              </div>
              <div>
                <span>EXP. RETURN</span>
                <strong>{scenario.input.proposal.expectedReturnPct.toFixed(2)}%</strong>
              </div>
            </div>

            <button className="primary-action" onClick={() => run(scenario)} disabled={state.status === "running"}>
              {state.status === "running" ? <LoaderCircle className="spin" size={16} /> : <Play size={15} fill="currentColor" />}
              {state.status === "running" ? "Running" : state.status === "done" ? "Run again" : "Run this scenario"}
            </button>

            {state.status === "error" && (
              <p className="error-message">
                <TriangleAlert size={15} />
                This scenario could not be evaluated. The policy engine is unreachable.
              </p>
            )}

            {receipt && actual && ActualIcon && (
              <div className="scenario-result">
                <div className={`verdict-banner ${actual.className}`}>
                  <ActualIcon size={22} />
                  <div>
                    <span>Decision</span>
                    <strong>{actual.label}</strong>
                  </div>
                  <small>{receipt.policyVersion}</small>
                </div>

                <div className="scenario-metrics">
                  <div>
                    <span>Expected return</span>
                    <strong>{receipt.decision.execution.expectedReturnPct.toFixed(2)}%</strong>
                  </div>
                  <div>
                    <span>Net edge</span>
                    <strong>{receipt.decision.execution.netExecutableEdgePct.toFixed(2)}%</strong>
                  </div>
                </div>

                {receipt.decision.reasonCodes.length > 0 ? (
                  <ul className="findings">
                    {receipt.decision.reasonCodes.map((code) => (
                      <li key={code}>
                        <TriangleAlert size={14} />
                        <span>{describeReasonCode(code)}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="clear-state">
                    <CheckCircle2 size={15} />
                    All deterministic checks passed
                  </div>
                )}

                <div className="proof-hash">
                  <Fingerprint size={15} />
                  <div>
                    <span>SHA-256 proof</span>
                    <code>{shortHash(receipt.contentHash)}</code>
                  </div>
                </div>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
