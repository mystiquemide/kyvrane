import type { Metadata } from "next";

import { PublicPageShell } from "@/components/public/PublicPageShell";

export const metadata: Metadata = { title: "Terms | Kyvrane", description: "Terms for using Kyvrane trade assessment software and proof receipts." };

export default function TermsPage() {
  return (
    <PublicPageShell eyebrow="Terms of use" title="Assessment software, not execution authority." summary="These terms describe the limits and responsibilities attached to the current Kyvrane product." updated="JUL 12, 2026">
      <aside className="public-index" aria-label="On this page"><p>ON THIS PAGE</p><a href="#service">Service</a><a href="#no-advice">No advice</a><a href="#responsibility">Responsibility</a><a href="#receipts">Receipts</a><a href="#availability">Availability</a><a href="#liability">Liability</a><a href="#changes">Changes</a></aside>
      <article className="public-content legal-content">
        <section id="service"><p className="doc-index">01 · SERVICE</p><h2>What Kyvrane provides.</h2><p>Kyvrane is pre-execution assessment software. It evaluates submitted trade assumptions against evidence, execution estimates, and deterministic policies. The current product doesn’t hold assets, connect to a user wallet, place orders, or guarantee that any trade will execute as assessed.</p></section>
        <section id="no-advice"><p className="doc-index">02 · NO FINANCIAL ADVICE</p><h2>Receipts aren’t recommendations.</h2><p>Kyvrane outputs are informational risk-control results based on supplied and available data. They aren’t investment, financial, legal, tax, or accounting advice. An <code>APPROVE</code> verdict means declared policy checks passed. It doesn’t mean a trade is safe, profitable, suitable, or recommended.</p></section>
        <section id="responsibility"><p className="doc-index">03 · USER RESPONSIBILITY</p><h2>You control every capital decision.</h2><p>You’re responsible for verifying inputs, provider mode, market conditions, policy settings, legal restrictions, and execution details before acting. Don’t use Kyvrane as the sole basis for moving capital. Don’t submit unlawful content, probe the service abusively, or attempt to expose credentials or disrupt other users.</p></section>
        <section id="receipts"><p className="doc-index">04 · RECEIPTS</p><h2>Proof of assessment, not proof of outcome.</h2><p>A content hash can show whether recorded receipt content has changed. It doesn’t prove that provider data was complete, that a later market matched the assessment, that an order executed, or that a trade produced any particular result.</p></section>
        <section id="availability"><p className="doc-index">05 · AVAILABILITY</p><h2>The service may change or stop.</h2><p>Provider APIs, local storage, process memory, hosting, and network access can fail or become unavailable. Kyvrane may change thresholds, features, routes, integrations, or availability as the product develops. Source mode labels should be checked on every assessment.</p></section>
        <section id="liability"><p className="doc-index">06 · RISK AND LIABILITY</p><h2>Trading remains risky.</h2><p>Crypto markets can move quickly and may involve loss of all committed capital. To the extent allowed by applicable law, the product is provided without guarantees of availability, accuracy, fitness, profitability, or error-free operation. Don’t use the service where these terms or local law don’t permit it.</p></section>
        <section id="changes"><p className="doc-index">07 · CHANGES</p><h2>Current product draft.</h2><p>These terms may change as Kyvrane adds deployment, accounts, custody, execution, or commercial services. Continued use after a published update means the updated terms govern later use. This is a professional product draft and hasn’t been represented as lawyer-reviewed advice.</p></section>
      </article>
    </PublicPageShell>
  );
}
