import { ExternalLink, ShieldCheck } from "lucide-react";
import Link from "next/link";

const repositoryUrl = "https://github.com/mystiquemide/kyvrane";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <span><ShieldCheck size={15} />KYVRANE</span>
        <p>Deterministic pre-execution control for AI-assisted crypto trades.</p>
      </div>
      <nav aria-label="Footer navigation">
        <Link href="/">Product</Link>
        <Link href="/scenarios">Scenarios</Link>
        <Link href="/status">Status</Link>
        <Link href="/docs">Docs</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <a href={repositoryUrl} target="_blank" rel="noreferrer">GitHub <ExternalLink size={11} /></a>
      </nav>
      <p className="footer-meta">POLICY KYVRANE-V1 · RECEIPTS SHA-256</p>
    </footer>
  );
}
