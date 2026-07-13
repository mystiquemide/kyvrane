import type { Metadata } from "next";

import { PublicPageShell } from "@/components/public/PublicPageShell";

export const metadata: Metadata = { title: "Privacy | Kyvrane", description: "How Kyvrane handles trade inputs, receipts, provider requests, and browser-local data." };

export default function PrivacyPage() {
  return (
    <PublicPageShell eyebrow="Privacy notice" title="Your assessment data stays legible." summary="This notice describes the data handled by the current Kyvrane product and where that data is stored." updated="JUL 12, 2026">
      <aside className="public-index" aria-label="On this page"><p>ON THIS PAGE</p><a href="#scope">Scope</a><a href="#data">Data handled</a><a href="#storage">Storage</a><a href="#providers">Providers</a><a href="#security">Security</a><a href="#choices">Your choices</a><a href="#changes">Changes</a></aside>
      <article className="public-content legal-content">
        <section id="scope"><p className="doc-index">01 · SCOPE</p><h2>What this notice covers.</h2><p>This notice covers the Kyvrane web application and its trade assessment APIs. Kyvrane currently operates without user accounts, custody, payment processing, or autonomous trade execution.</p></section>
        <section id="data"><p className="doc-index">02 · DATA HANDLED</p><h2>Inputs and technical records.</h2><p>When you run an assessment, Kyvrane handles the market symbol, trade direction, quantity, expected return, configured policy inputs, execution assumptions, evidence values, and the resulting receipt. Hosting infrastructure may also process ordinary request information such as timestamps, IP addresses, user agents, and error logs.</p></section>
        <section id="storage"><p className="doc-index">03 · STORAGE</p><h2>Browser-local and process-local data.</h2><p>The interface stores receipt history in your browser’s local storage under <code>kyvrane.receipts.v1</code>. You can remove it by clearing site data in your browser. The server receipt store is held in application memory for the current build and may reset when the server restarts or redeploys.</p></section>
        <section id="providers"><p className="doc-index">04 · PROVIDERS</p><h2>Market data requests stay server-side.</h2><p>Kyvrane’s server may request market evidence from SoSoValue and execution conditions from SoDEX when those integrations are configured. Provider credentials stay on the server. Those services may process request details under their own terms and privacy notices.</p></section>
        <section id="security"><p className="doc-index">05 · SECURITY</p><h2>Controls and limits.</h2><p>Kyvrane separates browser code, server API routes, provider adapters, and deterministic policy code. No security method eliminates all risk, so don’t submit private keys, seed phrases, exchange credentials, personal data, or other secrets in trade fields.</p></section>
        <section id="choices"><p className="doc-index">06 · YOUR CHOICES</p><h2>Control your local history.</h2><p>You can use the product without creating an account, stop submitting assessments at any time, and clear locally stored receipts through your browser. Requests about a hosted deployment should use the repository’s public issue tracker until a dedicated support channel is published.</p></section>
        <section id="changes"><p className="doc-index">07 · CHANGES</p><h2>Updates to this notice.</h2><p>This notice may change as storage, hosting, accounts, analytics, or provider integrations change. The date at the top shows the latest published revision. This is a product privacy draft and hasn’t been represented as lawyer-reviewed advice.</p></section>
      </article>
    </PublicPageShell>
  );
}
