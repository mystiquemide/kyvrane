import Link from "next/link";

import { PublicPageShell } from "@/components/public/PublicPageShell";

export default function NotFound() {
  return (
    <PublicPageShell
      eyebrow="404"
      title="That route doesn't exist."
      summary="The page you asked for isn't part of Kyvrane. Nothing was assessed and no capital was authorized."
      updated="POLICY KYVRANE-V1"
    >
      <div className="public-content">
        <section>
          <p className="doc-index">WHERE TO GO</p>
          <h2>Try one of these.</h2>
          <div className="definition-list">
            <div>
              <strong>WORKSPACE</strong>
              <p>
                Run a trade proposal through the deterministic policy engine.{" "}
                <Link href="/#assessment">Open the workspace</Link>
              </p>
            </div>
            <div>
              <strong>SCENARIOS</strong>
              <p>
                See APPROVE, REVIEW, and BLOCK returned from fixed inputs. <Link href="/scenarios">View scenarios</Link>
              </p>
            </div>
            <div>
              <strong>DOCS</strong>
              <p>
                The pipeline, the verdicts, and the receipt format. <Link href="/docs">Read the docs</Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
}
