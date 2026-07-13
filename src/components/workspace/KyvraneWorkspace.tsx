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
import { SiteFooter } from "@/components/public/SiteFooter";
import { describeReasonCode } from "@/lib/engine/reason-labels";

const verdictMeta = {
  APPROVE: { label: "Approved", icon: CheckCircle2, className: "verdict-approve" },
  REVIEW: { label: "Review required", icon: TriangleAlert, className: "verdict-review" },
  BLOCK: { label: "Blocked", icon: XCircle, className: "verdict-block" },
} as const;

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
        <a className="brand-lockup" href="#product" aria-label="Kyvrane home"><div className="brand-mark"><ShieldCheck size={18} /></div><div><strong>KYVRANE</strong><span>PRE-EXECUTION FIREWALL</span></div></a>
        <nav className="primary-nav" aria-label="Primary navigation">
          <a href="#method">How it works</a><a href="/scenarios">Scenarios</a><a href="#assessment">Workspace</a><a href="/status">Status</a><a href="/docs">Docs</a>
        </nav>
        <div className="topbar-actions"><a className="nav-login" href="/docs">Read docs</a><a className="nav-action" href="#assessment">Run assessment <ArrowDownRight size={14} /></a></div>
      </header>

      <section className="workspace-hero" id="product">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-copy">
          <div className="hero-status"><span className="status-dot" />SYSTEM OPERATIONAL <span>POLICY KYVRANE-V1</span></div>
          <h1>Every trade must prove itself.</h1>
          <p>Verify market evidence, execution costs, and deterministic policy before AI-assisted capital moves.</p>
          <a className="hero-action" href="#assessment">Run a trade assessment <ArrowDownRight size={15} /></a>
        </div>
        <div className="hero-product" aria-label="Kyvrane proof receipt preview">
          <div className="hero-product-bar"><div><ShieldCheck size={15} /><strong>Proof receipt</strong></div><span>KYVRANE-V1</span></div>
          <div className="hero-product-body">
            <div className="hero-verdict"><CheckCircle2 size={22} /><div><span>DETERMINISTIC VERDICT</span><strong>APPROVED</strong></div><small>ALL CHECKS PASSED</small></div>
            <div className="hero-metrics"><div><span>EXPECTED RETURN</span><strong>2.40%</strong></div><div><span>NET EDGE</span><strong>1.90%</strong></div><div><span>SLIPPAGE</span><strong>0.20%</strong></div><div><span>FEES + IMPACT</span><strong>0.30%</strong></div></div>
            <div className="hero-proof-row"><div><span>EVIDENCE</span><strong>SOSOVALUE · LOCAL INPUT</strong></div><div><span>EXECUTION</span><strong>SODEX · LOCAL INPUT</strong></div><div><span>SHA-256 PROOF</span><strong>83B155C2A5…C110A232</strong></div></div>
            <div className="hero-policy-row"><span>Policy code owns this decision. AI can explain evidence, but it cannot authorize capital.</span><strong>APPROVE</strong></div>
          </div>
        </div>
      </section>

      <section className="method-section" id="method" aria-labelledby="method-title">
        <div className="method-heading">
          <h2 id="method-title">Meet the pre-execution firewall.</h2>
          <p>See the evidence, execution costs, and policy outcome before an AI-assisted proposal can move capital.</p>
        </div>
        <div className="feature-pair">
          <article className="feature-panel evidence-feature">
            <div className="feature-copy"><span>SOSOVALUE EVIDENCE</span><h3>Know what the proposal relies on.</h3><p>Freshness, source mode, and contradictions stay visible before policy evaluation.</p></div>
            <div className="evidence-visual">
              <div className="source-orbit"><Database size={22} /><span>SoSoValue</span><strong>LOCAL INPUT</strong></div>
              <div className="evidence-record"><span>FRESHNESS</span><strong>10 MIN</strong><small>WITHIN POLICY</small></div>
              <div className="evidence-record"><span>CONTRADICTIONS</span><strong>00</strong><small>CLEAR</small></div>
            </div>
          </article>
          <article className="feature-panel execution-feature">
            <div className="execution-visual">
              <div className="execution-header"><span>ETH-USDC · BUY</span><strong>SoDEX · LOCAL INPUT</strong></div>
              <div className="execution-book"><div><span>PRICE</span><span>SIZE</span><span>IMPACT</span></div><div><strong>3,000.00</strong><span>0.40 ETH</span><small>0.04%</small></div><div><strong>3,006.00</strong><span>0.35 ETH</span><small>0.09%</small></div><div><strong>3,012.00</strong><span>0.25 ETH</span><small>0.20%</small></div></div>
              <div className="execution-summary"><div><span>EST. SLIPPAGE</span><strong>0.20%</strong></div><div><span>FEES + IMPACT</span><strong>0.30%</strong></div><div><span>NET EDGE</span><strong>1.90%</strong></div></div>
            </div>
            <div className="feature-copy"><span>SODEX EXECUTION</span><h3>Price the trade you can actually fill.</h3><p>Order-book conditions reduce the expected return to a net executable edge.</p></div>
          </article>
        </div>
        <article className="feature-panel flagship-feature">
          <div className="flagship-flow">
            <div><span>01</span><ShieldCheck size={18} /><strong>POLICY INPUT</strong><small>Declared thresholds</small></div>
            <div><span>02</span><Activity size={18} /><strong>PURE EVALUATION</strong><small>No network or AI calls</small></div>
            <div><span>03</span><CheckCircle2 size={18} /><strong>APPROVE</strong><small>Reason codes recorded</small></div>
            <div><span>04</span><FileCheck2 size={18} /><strong>SHA-256 RECEIPT</strong><small>Content-hashed proof</small></div>
          </div>
          <div className="feature-copy"><span>DETERMINISTIC AUTHORIZATION</span><h3>Policy code owns the verdict.</h3><p>AI can explain evidence, but only deterministic checks can return APPROVE, REVIEW, or BLOCK.</p></div>
        </article>
      </section>

      <div className="workspace-grid" id="assessment">
        <div className="workspace-intro">
          <div><p className="eyebrow">Authorization desk</p><h2>Assess the trade before execution.</h2></div>
          <p>Proposal inputs enter a deterministic policy pipeline. The receipt records the evidence, execution costs, findings, and final verdict.</p>
        </div>
        <section className="panel proposal-panel">
          <div className="panel-header"><div><p className="panel-index">01</p><h2>Trade proposal</h2></div><span className="panel-state"><Activity size={14} />INPUT</span></div>
          <form onSubmit={analyzeTrade} className="trade-form">
            <label><span>Market pair</span><input value={symbol} onChange={(event) => setSymbol(event.target.value)} placeholder="ETH-USDC" required /></label>
            <div className="field-row">
              <label><span>Direction</span><div className="side-switch"><button type="button" className={side === "BUY" ? "active" : ""} onClick={() => setSide("BUY")}><ArrowUpRight size={14} />Buy</button><button type="button" className={side === "SELL" ? "active" : ""} onClick={() => setSide("SELL")}><ArrowDownRight size={14} />Sell</button></div></label>
              <label><span>Quantity</span><input type="number" min="0.000001" step="any" value={quantity} onChange={(event) => setQuantity(event.target.value)} required /></label>
            </div>
            <label><span>Expected gross return</span><div className="suffix-input"><input type="number" step="any" value={expectedReturnPct} onChange={(event) => setExpectedReturnPct(event.target.value)} required /><span>%</span></div></label>

            <div className="policy-card"><div><ShieldCheck size={16} /><span>Active policy</span></div><strong>KYVRANE-V1</strong><p><span>MIN EDGE 1.00%</span><span>MAX SLIPPAGE 0.75%</span></p></div>
            {error && <p className="error-message"><TriangleAlert size={15} />{error}</p>}
            <button className="primary-action" disabled={loading}>{loading ? <LoaderCircle className="spin" size={17} /> : <Play size={16} fill="currentColor" />}{loading ? "Assessing trade" : "Run assessment"}</button>
          </form>
        </section>

        <section className="panel decision-panel">
          <div className="panel-header"><div><p className="panel-index">02</p><h2>Proof receipt</h2></div>{selected ? <button className="icon-button" onClick={copyHash} title="Copy proof hash"><Copy size={16} /></button> : <span className="panel-state"><Fingerprint size={14} />AWAITING PROOF</span>}</div>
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
              <div className="receipt-section"><p className="section-label">Policy findings</p>{selected.decision.reasonCodes.length ? <ul className="findings">{selected.decision.reasonCodes.map((code) => <li key={code}><TriangleAlert size={14} /><span>{describeReasonCode(code)}</span></li>)}</ul> : <div className="clear-state"><CheckCircle2 size={15} />All deterministic checks passed</div>}</div>
              <div className="receipt-section"><p className="section-label">Data provenance</p><div className="source-row">{sources?.evidence?.source ? <SourceBadge provider={sources.evidence.source.provider} mode={sources.evidence.source.mode} /> : <SourceBadge provider="SoSoValue" mode="local input" />}{sources?.slippage?.source ? <SourceBadge provider={sources.slippage.source.provider} mode={sources.slippage.source.mode} /> : <SourceBadge provider="SoDEX" mode="local input" />}</div></div>
              <div className="proof-hash"><Fingerprint size={15} /><div><span>SHA-256 proof</span><code>{shortHash(selected.contentHash)}</code></div><small>{copied ? "Copied" : formatDate(selected.createdAt)}</small></div>
              <button className="secondary-action" onClick={replay} disabled={replaying}>{replaying ? <LoaderCircle className="spin" size={15} /> : <RefreshCw size={15} />}{replaying ? "Replaying" : "Replay receipt"}</button>
            </div>
          )}
        </section>

        <aside className="panel history-panel">
          <div className="panel-header"><div><p className="panel-index">03</p><h2>Audit ledger</h2></div><span className="panel-state"><History size={14} />{history.length.toString().padStart(2, "0")} RECEIPTS</span></div>
          <div className="history-list">{history.length === 0 ? <div className="history-empty"><Database size={22} /><p>Receipts saved in this browser will appear here.</p></div> : history.map((receipt) => {
            const meta = verdictMeta[receipt.decision.verdict];
            return <button key={receipt.id} className={`history-item ${selected?.id === receipt.id ? "selected" : ""}`} onClick={() => setSelected(receipt)}><span className={`history-indicator ${meta.className}`} /><div><strong>{receipt.proposal.symbol}</strong><span>{receipt.proposal.side} · {receipt.proposal.quantity}</span></div><div className="history-meta"><strong>{meta.label}</strong><span><Clock3 size={11} />{formatDate(receipt.createdAt)}</span></div></button>;
          })}</div>
          <div className="history-footer"><FileCheck2 size={14} /><span>Stored locally in this browser</span></div>
        </aside>
      </div>
      <section className="faq-section" aria-labelledby="faq-title">
        <div className="faq-heading"><span>FAQ</span><h2 id="faq-title">Questions before capital moves.</h2><p>Kyvrane is a narrow risk-control layer. These answers define what the current product does and where its authority stops.</p></div>
        <div className="faq-list">
          <details open><summary>Does Kyvrane execute trades?<span>+</span></summary><p>No. Kyvrane evaluates proposals and produces proof receipts. It doesn’t hold funds, connect a wallet, or place orders.</p></details>
          <details open><summary>Can AI approve a trade?<span>+</span></summary><p>No. AI may summarize evidence, but deterministic TypeScript policy code exclusively owns APPROVE, REVIEW, and BLOCK.</p></details>
          <details open><summary>How do I know whether provider data is live?<span>+</span></summary><p>Every provider result includes source metadata. The interface labels configured responses as live and fallback values as local input.</p></details>
          <details open><summary>What does the receipt hash prove?<span>+</span></summary><p>The SHA-256 hash identifies canonical receipt content and reveals later changes. It doesn’t prove a market outcome or guarantee profit.</p></details>
          <details open><summary>Where is receipt history stored?<span>+</span></summary><p>The interface saves history in browser local storage. The server receipt repository is process-local in the current build.</p></details>
        </div>
      </section>

      <section className="closing-cta">
        <div className="closing-mark"><ShieldCheck size={40} /></div>
        <h2>Make the trade prove itself.</h2>
        <p>Run a deterministic assessment before capital moves.</p>
        <a href="#assessment">Open the authorization workspace <ArrowDownRight size={15} /></a>
        <div className="closing-meta"><span>NO CUSTODY</span><span>NO AUTONOMOUS EXECUTION</span><span>AUDITABLE RECEIPTS</span></div>
      </section>
      <SiteFooter />
    </main>
  );
}
