import type { ReactNode } from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { SiteFooter } from "@/components/public/SiteFooter";

interface PublicPageShellProps {
  eyebrow: string;
  title: string;
  summary: string;
  updated: string;
  children: ReactNode;
}

export function PublicPageShell({ eyebrow, title, summary, updated, children }: PublicPageShellProps) {
  return (
    <main className="public-shell">
      <header className="public-nav">
        <Link className="brand-lockup" href="/" aria-label="Kyvrane home"><div className="brand-mark"><ShieldCheck size={18} /></div><div><strong>KYVRANE</strong><span>PRE-EXECUTION FIREWALL</span></div></Link>
        <nav aria-label="Public page navigation"><Link href="/scenarios">Scenarios</Link><Link href="/status">Status</Link><Link href="/docs">Docs</Link><Link href="/terms">Terms</Link></nav>
        <Link className="nav-action" href="/#assessment"><ArrowLeft size={14} />Open workspace</Link>
      </header>
      <section className="public-hero">
        <div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1></div>
        <div><p>{summary}</p><span>LAST UPDATED {updated}</span></div>
      </section>
      <div className="public-layout">{children}</div>
      <SiteFooter />
    </main>
  );
}
