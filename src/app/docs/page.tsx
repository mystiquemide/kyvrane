import type { Metadata } from "next";

import { PublicPageShell } from "@/components/public/PublicPageShell";

export const metadata: Metadata = {
  title: "Documentation | Kyvrane",
  description: "How Kyvrane evaluates trade proposals and produces deterministic proof receipts.",
};

export default function DocsPage() {
  return (
    <PublicPageShell eyebrow="Product documentation" title="How Kyvrane proves a trade." summary="A practical reference for the assessment pipeline, deterministic verdicts, provider modes, receipt model, and server API." updated="JUL 12, 2026">
      <aside className="public-index" aria-label="On this page"><p>ON THIS PAGE</p><a href="#overview">Overview</a><a href="#pipeline">Pipeline</a><a href="#verdicts">Verdicts</a><a href="#provenance">Provenance</a><a href="#receipts">Receipts</a><a href="#api">API routes</a><a href="#run">Run locally</a></aside>
      <article className="public-content">
        <section id="overview"><p className="doc-index">01 · OVERVIEW</p><h2>Pre-execution control before capital moves.</h2><p>Kyvrane accepts an AI-assisted trade proposal, verifies market evidence and execution conditions, applies deterministic risk policies, and returns an auditable receipt. It doesn’t hold funds, place trades, generate strategies, or authorize capital through an AI model.</p></section>
        <section id="pipeline"><p className="doc-index">02 · PIPELINE</p><h2>One ordered assessment path.</h2><ol><li><strong>Proposal</strong><span>Symbol, side, quantity, and expected gross return enter the server API.</span></li><li><strong>Evidence</strong><span>SoSoValue data is normalized when a configured live response is available.</span></li><li><strong>Execution</strong><span>SoDEX order-book conditions are converted into estimated fill and slippage.</span></li><li><strong>Policy</strong><span>Pure TypeScript checks calculate the verdict and reason codes.</span></li><li><strong>Receipt</strong><span>Canonical inputs and output are recorded with a deterministic SHA-256 content hash.</span></li></ol></section>
        <section id="verdicts"><p className="doc-index">03 · VERDICTS</p><h2>Policy code owns the decision.</h2><div className="definition-list"><div><strong>APPROVE</strong><p>All deterministic limits pass.</p></div><div><strong>REVIEW</strong><p>A declared review threshold requires human attention.</p></div><div><strong>BLOCK</strong><p>One or more blocking limits fail.</p></div></div><p>AI may summarize evidence, but it can’t return or override an authorization verdict.</p></section>
        <section id="provenance"><p className="doc-index">04 · PROVENANCE</p><h2>Source mode stays visible.</h2><p>Provider adapters expose source metadata. The interface labels configured provider responses as <code>live</code>. When live data isn’t available, the assessment uses declared local input values and labels them <code>local input</code>. Local input must never be presented as live provider data.</p></section>
        <section id="receipts"><p className="doc-index">05 · RECEIPTS</p><h2>Every result is addressable and replayable.</h2><p>A receipt records the proposal, normalized assessment input, execution calculation, reason codes, provider metadata, policy version, verdict, and creation time. Server receipts are process-local in the current build. The interface also saves receipt history in the user’s browser under <code>kyvrane.receipts.v1</code>.</p></section>
        <section id="api"><p className="doc-index">06 · API ROUTES</p><h2>Server orchestration boundaries.</h2><div className="route-list"><div><code>POST /api/trades/analyze</code><span>Evaluate a validated trade assessment.</span></div><div><code>GET /api/receipts</code><span>List process-local receipts newest first.</span></div><div><code>GET /api/receipts/:id</code><span>Retrieve one receipt.</span></div><div><code>POST /api/receipts/:id/replay</code><span>Reevaluate captured inputs.</span></div><div><code>GET /api/health</code><span>Read application health.</span></div></div></section>
        <section id="run"><p className="doc-index">07 · RUN LOCALLY</p><h2>Verify the repository.</h2><pre><code>{`npm install\nnpm run dev\nnpm run verify`}</code></pre><p>Keep <code>SOSOVALUE_API_KEY</code> in server-side environment configuration. Don’t commit credentials, tokens, wallets, or private keys.</p></section>
      </article>
    </PublicPageShell>
  );
}
