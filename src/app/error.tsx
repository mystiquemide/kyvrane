"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, TriangleAlert } from "lucide-react";

/**
 * A crash here must never look like a verdict. It says nothing was authorized,
 * because nothing was.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[kyvrane] unhandled error", error);
  }, [error]);

  return (
    <main className="public-shell">
      <section className="public-hero">
        <div>
          <p className="eyebrow">Something broke</p>
          <h1>No verdict was issued.</h1>
        </div>
        <div>
          <p>
            Kyvrane hit an unexpected error and stopped. No trade was assessed, no receipt was written, and no capital was
            authorized. Nothing was decided on incomplete information.
          </p>
          <span>{error.digest ? `REFERENCE ${error.digest}` : "NO REFERENCE AVAILABLE"}</span>
        </div>
      </section>
      <div className="public-layout">
        <div className="public-content">
          <section>
            <p className="doc-index">WHAT TO DO</p>
            <h2>Try the assessment again.</h2>
            <p>
              The policy engine is deterministic and holds no state between requests, so retrying a proposal is safe and will
              produce the same verdict for the same input.
            </p>
            <div className="status-actions">
              <button className="nav-action" onClick={reset}>
                <RefreshCw size={15} />
                Retry
              </button>
              <Link className="nav-action" href="/">
                <TriangleAlert size={15} />
                Back to the workspace
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
