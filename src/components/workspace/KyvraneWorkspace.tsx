"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Copy,
  Database,
  FileCheck2,
  Fingerprint,
  History,
  LoaderCircle,
  Play,
  RefreshCw,
  ShieldCheck,
  TriangleAlert,
  XCircle,
} from "lucide-react";

import {
  buildAssessmentPayload,
  mergeReceiptHistory,
  parseReceiptHistory,
  RECEIPT_HISTORY_KEY,
  type StoredReceipt,
} from "@/lib/client/receipt-history";

const verdictMeta = {
  APPROVE: { label: "Approved", icon: CheckCircle2, className: "verdict-approve" },
  REVIEW: { label: "Review required", icon: TriangleAlert, className: "verdict-review" },
  BLOCK: { label: "Blocked", icon: XCircle, className: "verdict-block" },
} as const;

const reasonLabels: Record<string, string> = {
  NET_EDGE_BELOW_MINIMUM: "Net executable edge is below policy minimum",
  SLIPPAGE_ABOVE_MAXIMUM: "Estimated slippage exceeds policy maximum",
  EVIDENCE_TOO_OLD: "Market evidence is outside the freshness window",
  EVIDENCE_REVIEW_REQUIRED: "Market evidence requires manual review",
  CONTRADICTION_LIMIT_EXCEEDED: "Evidence contradictions exceed policy tolerance",
  MANUAL_REVIEW_NOTIONAL_REACHED: "Trade notional requires manual review",
  MAXIMUM_TRADE_NOTIONAL_EXCEEDED: "Trade notional exceeds policy maximum",
};

const HISTORY_EVENT = "kyvrane-history-updated";

function subscribeToHistory(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(HISTORY_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(HISTORY_EVENT, callback);
  };
}

function getHistorySnapshot() {
  return window.localStorage.getItem(RECEIPT_HISTORY_KEY) ?? "[]";
}

function getServerHistorySnapshot() {
  return "[]";
}

function shortHash(hash: string) {
  return `${hash.slice(0, 10)}…${hash.slice(-8)}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

function SourceBadge({ provider, mode }: { provider: string; mode: string }) {
  return <span className={`source-badge ${mode === "live" ? "source-live" : "source-local"}`}><span />{provider} · {mode}</span>;
}

export function KyvraneWorkspace() {
  const [symbol, setSymbol] = useState("ETH-USDC");
  const [side, setSide] = useState<"BUY" | "SELL">("BUY");
  const [quantity, setQuantity] = useState("1");
  const [expectedReturnPct, setExpectedReturnPct] = useState("2.4");
  const historySnapshot = useSyncExternalStore(subscribeToHistory, getHistorySnapshot, getServerHistorySnapshot);
  const history = useMemo(() => parseReceiptHistory(historySnapshot), [historySnapshot]);
  const [selectedReceipt, setSelected] = useState<StoredReceipt | null>(null);
  const selected = selectedReceipt ?? history[0] ?? null;
  const [loading, setLoading] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const counts = useMemo(() => ({
    approved: history.filter((receipt) => receipt.decision.verdict === "APPROVE").length,
    blocked: history.filter((receipt) => receipt.decision.verdict === "BLOCK").length,
  }), [history]);

  async function analyzeTrade(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const payload = buildAssessmentPayload({ symbol, side, quantity, expectedReturnPct });
      const response = await fetch("/api/trades/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await response.json();
      if (!response.ok || !body.receipt) throw new Error("ANALYSIS_FAILED");
      const next = mergeReceiptHistory(history, body.receipt as StoredReceipt);
      window.localStorage.setItem(RECEIPT_HISTORY_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(HISTORY_EVENT));
      setSelected(body.receipt);
    } catch {
      setError("Kyvrane could not complete this assessment. Check the trade values and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function replay() {
    if (!selected) return;
    setReplaying(true);
    setError("");
    try {
      const response = await fetch(`/api/receipts/${selected.id}/replay`, { method: "POST" });
      if (!response.ok) throw new Error("REPLAY_FAILED");
      const body = await response.json();
      setSelected({ ...selected, decision: body.replay.decision });
    } catch {
      setError("This receipt is no longer available for server replay. Its local proof remains unchanged.");
    } finally {
      setReplaying(false);
    }
  }

  async function copyHash() {
    if (!selected) return;
    await navigator.clipboard.writeText(selected.contentHash);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  const verdict = selected ? verdictMeta[selected.decision.verdict] : null;
  const VerdictIcon = verdict?.icon;
  const sources = selected?.decision.adapterResults;

  return (
    <main className="workspace-shell">
      <header className="topbar">
        <div className="brand-lockup"><div className="brand-mark"><ShieldCheck size={18} /></div><div><strong>KYVRANE</strong><span>PRE-EXECUTION FIREWALL</span></div></div>
        <div className="system-state"><span className="status-dot" />SYSTEM OPERATIONAL</div>
      </header>

      <section className="workspace-heading">
        <div><p className="eyebrow">Risk workspace</p><h1>Trade authorization</h1><p>Verify execution conditions and policy compliance before capital moves.</p></div>
        <div className="summary-strip">
          <div><span>Receipts</span><strong>{history.length.toString().padStart(2, "0")}</strong></div>
          <div><span>Approved</span><strong>{counts.approved.toString().padStart(2, "0")}</strong></div>
          <div><span>Blocked</span><strong>{counts.blocked.toString().padStart(2, "0")}</strong></div>
        </div>
      </section>

      <div className="workspace-grid">
        <section className="panel proposal-panel">
          <div className="panel-header"><div><p className="panel-index">01</p><h2>Trade proposal</h2></div><Activity size={18} /></div>
          <form onSubmit={analyzeTrade} className="trade-form">
            <label><span>Market</span><input value={symbol} onChange={(event) => setSymbol(event.target.value)} placeholder="ETH-USDC" required /></label>
            <div className="field-row">
              <label><span>Direction</span><div className="side-switch"><button type="button" className={side === "BUY" ? "active" : ""} onClick={() => setSide("BUY")}><ArrowUpRight size={14} />Buy</button><button type="button" className={side === "SELL" ? "active" : ""} onClick={() => setSide("SELL")}><ArrowDownRight size={14} />Sell</button></div></label>
              <label><span>Quantity</span><input type="number" min="0.000001" step="any" value={quantity} onChange={(event) => setQuantity(event.target.value)} required /></label>
            </div>
            <label><span>Expected return</span><div className="suffix-input"><input type="number" step="any" value={expectedReturnPct} onChange={(event) => setExpectedReturnPct(event.target.value)} required /><span>%</span></div></label>

            <div className="policy-card"><div><ShieldCheck size={16} /><span>Policy</span></div><strong>KYVRANE-V1</strong><p>1.00% min edge · 0.75% max slippage</p></div>
            {error && <p className="error-message"><TriangleAlert size={15} />{error}</p>}
            <button className="primary-action" disabled={loading}>{loading ? <LoaderCircle className="spin" size={17} /> : <Play size={16} fill="currentColor" />}{loading ? "Assessing trade" : "Run assessment"}</button>
          </form>
        </section>

        <section className="panel decision-panel">
          <div className="panel-header"><div><p className="panel-index">02</p><h2>Proof receipt</h2></div>{selected && <button className="icon-button" onClick={copyHash} title="Copy proof hash"><Copy size={16} /></button>}</div>
          {!selected || !verdict || !VerdictIcon ? (
            <div className="empty-state"><div><Fingerprint size={30} /></div><h3>No assessment selected</h3><p>Submit a trade proposal to generate a deterministic proof receipt.</p></div>
          ) : (
            <div className="receipt-view">
              <div className={`verdict-banner ${verdict.className}`}><VerdictIcon size={24} /><div><span>Decision</span><strong>{verdict.label}</strong></div><small>{selected.policyVersion}</small></div>
              <div className="metric-grid">
                <div><span>Expected return</span><strong>{selected.decision.execution.expectedReturnPct.toFixed(2)}%</strong></div>
                <div><span>Net edge</span><strong>{selected.decision.execution.netExecutableEdgePct.toFixed(2)}%</strong></div>
                <div><span>Slippage</span><strong>{selected.decision.execution.slippagePct.toFixed(2)}%</strong></div>
                <div><span>Fees + impact</span><strong>{(selected.decision.execution.feesPct + selected.decision.execution.marketImpactPct).toFixed(2)}%</strong></div>
              </div>
              <div className="receipt-section"><p className="section-label">Policy findings</p>{selected.decision.reasonCodes.length ? <ul className="findings">{selected.decision.reasonCodes.map((code) => <li key={code}><TriangleAlert size={14} /><span>{reasonLabels[code] ?? code.replaceAll("_", " ")}</span></li>)}</ul> : <div className="clear-state"><CheckCircle2 size={15} />All deterministic checks passed</div>}</div>
              <div className="receipt-section"><p className="section-label">Data provenance</p><div className="source-row">{sources?.evidence?.source ? <SourceBadge provider={sources.evidence.source.provider} mode={sources.evidence.source.mode} /> : <SourceBadge provider="SoSoValue" mode="local input" />}{sources?.slippage?.source ? <SourceBadge provider={sources.slippage.source.provider} mode={sources.slippage.source.mode} /> : <SourceBadge provider="SoDEX" mode="local input" />}</div></div>
              <div className="proof-hash"><Fingerprint size={15} /><div><span>SHA-256 proof</span><code>{shortHash(selected.contentHash)}</code></div><small>{copied ? "Copied" : formatDate(selected.createdAt)}</small></div>
              <button className="secondary-action" onClick={replay} disabled={replaying}>{replaying ? <LoaderCircle className="spin" size={15} /> : <RefreshCw size={15} />}{replaying ? "Replaying" : "Replay receipt"}</button>
            </div>
          )}
        </section>

        <aside className="panel history-panel">
          <div className="panel-header"><div><p className="panel-index">03</p><h2>Receipt history</h2></div><History size={18} /></div>
          <div className="history-list">{history.length === 0 ? <div className="history-empty"><Database size={22} /><p>Receipts saved in this browser will appear here.</p></div> : history.map((receipt) => {
            const meta = verdictMeta[receipt.decision.verdict];
            return <button key={receipt.id} className={`history-item ${selected?.id === receipt.id ? "selected" : ""}`} onClick={() => setSelected(receipt)}><span className={`history-indicator ${meta.className}`} /><div><strong>{receipt.proposal.symbol}</strong><span>{receipt.proposal.side} · {receipt.proposal.quantity}</span></div><div className="history-meta"><strong>{meta.label}</strong><span><Clock3 size={11} />{formatDate(receipt.createdAt)}</span></div></button>;
          })}</div>
          <div className="history-footer"><FileCheck2 size={14} /><span>Stored locally in this browser</span></div>
        </aside>
      </div>
    </main>
  );
}
