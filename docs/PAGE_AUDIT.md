# Kyvrane Page Planning & Product Audit

Audited 2026-07-12 against the live build (`npm run build`, 9 routes). Route surface, nav graph, component inventory, and API surface were discovered from source, not assumed.

---

## Phase 1: Product Audit

### Pages that exist

| Route | Status | Notes |
|---|---|---|
| `/` | **Complete** | Landing + workspace in one page. Hero, product preview, method (3 feature panels), authorization workspace, FAQ, closing CTA, footer. Verified end-to-end: submitting a proposal returns a real receipt with SHA-256 hash, and `BLOCK` renders correctly. |
| `/docs` | **Complete** | 7 sections: overview, pipeline, verdicts, provenance, receipts, api, run. Sticky index. |
| `/privacy` | **Complete** | Legal shell, sectioned. |
| `/terms` | **Complete** | Legal shell, sectioned. |

### API surface

| Route | Status | Consumed by UI? |
|---|---|---|
| `POST /api/trades/analyze` | Complete | Yes |
| `POST /api/receipts/[id]/replay` | Complete | Yes |
| `GET /api/receipts/[id]` | Complete | No |
| `GET /api/receipts` | Complete | **No** |
| `GET /api/health` | **Stale** | **No** |

### Pages that are missing

| Missing page | Severity | Why it matters |
|---|---|---|
| `/status` | **High** | `PRD.md` lists **"public status"** inside the MVP scope. It does not exist. `GET /api/health` is the backing endpoint and nothing renders it. This is a stated MVP requirement shipping unbuilt. |
| `/scenarios` (or verdict gallery) | **High** | `PRD.md` lists **"reproducible verdict scenarios"** in the MVP. There is no route. Today the landing page hardcodes a single `APPROVED` receipt, so a judge cannot see `REVIEW` or `BLOCK` without hand-crafting inputs. This is the same "no evidence" weakness I flagged in the Wope teardown, and Kyvrane currently repeats it. |
| `not-found.tsx` | **Medium** | No custom 404. Next.js falls back to its default page, which is unstyled white and shatters the design system on any bad link. |
| `sitemap.ts` / `robots.ts` | **Low** | Absent. |

### Metadata gaps

`src/app/layout.tsx` sets only `title` and `description`. Missing: `metadataBase`, OpenGraph, Twitter card, and icons. A link posted to a judging Discord or X renders as a bare grey rectangle. For a hackathon submission that is a cheap, high-leverage miss.

### Dead code

`src/components/integration-status/IntegrationStatus.tsx` is **orphaned**, exported, never imported anywhere in `src/`. It also duplicates the `SourceBadge` already living inside `KyvraneWorkspace.tsx`, and it is styled with raw Tailwind (`border-white/15`) that predates and contradicts the current design system. Delete it or wire it into `/status`.

### Stale data

`GET /api/health` returns `phase: "foundation"`. `progress.txt` says the current phase is **"Deployment readiness."** The health endpoint has been lying since the foundation phase ended.

---

## Phase 2: Implementation Mapping

### Priority 1, `/status` (closes a stated MVP gap)

**Purpose:** Show, publicly and honestly, whether Kyvrane's evidence and execution providers are live or running on fallback data.

**Components:** `PublicPageShell` (exists), `IntegrationStatus` (exists, orphaned, adopt it here), a status row list.

**Data:** Extend `GET /api/health` to report per-provider mode.

```ts
{
  service: "kyvrane",
  status: "ok" | "degraded",
  phase: "deployment-readiness",   // read from a single source, stop hardcoding
  providers: [
    { name: "SoSoValue", mode: "live" | "demo" | "unconfigured", checkedAt: ISO8601 },
    { name: "SoDEX",     mode: "live" | "demo" | "unconfigured", checkedAt: ISO8601 }
  ],
  policyVersion: "KYVRANE-V1"
}
```

**States to cover:** all providers live; one degraded to demo; provider unconfigured (no API key); health fetch fails entirely.

**Critical constraint from `AGENTS.md`:** mark provider data `live` or `demo`, and never imply fallback data is live. This page is where that rule is most visible, so it must be exactly right. `progress.txt` currently records "Live sponsor API endpoint access has not been verified" as a blocker, the status page must be able to say "demo" without embarrassment rather than pretend.

### Priority 2, `/scenarios` (closes the second MVP gap, and it is the judging lever)

**Purpose:** Three pre-seeded, reproducible proposals that deterministically return `APPROVE`, `REVIEW`, and `BLOCK`. One click each. This turns "trust me, the policy engine works" into "here, watch it work."

**Components:** reuse the receipt view from `KyvraneWorkspace`, plus a scenario picker.

**Data:** hardcoded proposal fixtures fed through the existing `POST /api/trades/analyze`. No new engine code. The determinism guarantee means the same input always yields the same verdict and the same content hash, which is the whole point and should be stated on the page.

**States:** each of the three verdicts; hash shown for each; a "run it yourself" link into `#assessment`.

**Why this matters most:** the deterministic engine is Kyvrane's entire differentiator and it is currently invisible unless a visitor does homework. Three buttons make the core claim self-evident in ten seconds.

### Priority 3, `not-found.tsx`, metadata, `sitemap.ts`, `robots.ts`

Cheap. An afternoon combined. The 404 should use `PublicPageShell` so it inherits the design system for free.

### Priority 4, server receipt history

`GET /api/receipts` exists and nothing calls it. The audit ledger is browser-`localStorage` only, which `/docs` and the FAQ already disclose honestly. Either wire the server list into the ledger as a second source, or delete the endpoint. Right now it is an unused API surface that implies a capability the UI does not deliver.

---

## Phase 3: Content Wireframing

### `/status`

**Hero**
- Eyebrow: `SYSTEM STATUS`
- H1: "What Kyvrane is running on right now."
- Sub: "Provider modes are reported as they are. Fallback data is labelled demo, never live."
- Meta: `LAST CHECKED {timestamp}`

**Section, Providers**
A row per provider. Each row shows: provider name, mode badge (`LIVE` green / `DEMO` amber / `UNCONFIGURED` grey), what it feeds (SoSoValue → market evidence; SoDEX → order-book execution), and last check time.

**Section, What demo mode changes**
Plain statement: verdicts remain deterministic and receipts remain hash-verifiable in demo mode. What changes is the freshness and origin of the inputs, not the integrity of the decision. Say this directly; it is the honest and the stronger position.

**Section, Policy**
Active policy version, min edge, max slippage. Links to `/docs#verdicts`.

**Final CTA**
"Run an assessment against current conditions." → `/#assessment`

---

### `/scenarios`

**Hero**
- Eyebrow: `REPRODUCIBLE VERDICTS`
- H1: "Same input. Same verdict. Every time."
- Sub: "Three proposals, three deterministic outcomes. Run them yourself and compare the hash."

**Section, The three scenarios**

| Card | Proposal | Expected verdict | What it demonstrates |
|---|---|---|---|
| 01 | ETH-USDC, BUY, healthy edge | `APPROVE` | Clean path: net edge clears the policy minimum |
| 02 | Notional at the manual-review threshold | `REVIEW` | Size triggers a human gate, not a rejection |
| 03 | Expected return below cost of execution | `BLOCK` | Net edge goes negative once slippage, fees, and impact are priced in |

Each card: the input values, a Run button, and on completion the verdict banner, the reason codes, and the SHA-256 hash.

**Section, Why the hash matters**

Correction to an earlier draft of this audit: "run scenario 01 twice and you get the same hash" is **false**, and the shipped page must not say it. `createReceipt` hashes `{ createdAt, assessment, decision }`, so the issue time is inside the seal and two runs of the same scenario legitimately produce two different hashes. A test now pins this behaviour in both directions.

The true claims, and the ones the page makes:
- Reproducibility lives in the **verdict**. The same input always returns the same `APPROVE` / `REVIEW` / `BLOCK` with the same reason codes.
- The hash is **tamper evidence** over the issued receipt, not a fingerprint of the inputs.
- It does not prove a market outcome and does not guarantee profit.

**Final CTA**
"Build your own proposal." → `/#assessment`

---

### `not-found.tsx`

- H1: "That route doesn't exist."
- Sub: "The page you asked for isn't part of Kyvrane."
- Links: Workspace, Docs, Status.

---

## Copy rules applied

No "revolutionary," no "seamless," no "powered by AI," no invented metrics, no fake testimonials, no logo wall Kyvrane hasn't earned. Every claim on every page above is one the codebase can currently back. Where it can't, live provider access is still unverified per `progress.txt`, the page says demo and means it.

---

## Summary

The four shipped pages are genuinely complete and the workspace works end to end. The gaps are not polish items: **two named MVP deliverables from `PRD.md` (`public status`, `reproducible verdict scenarios`) have no route at all.** Everything else on this list is small. Those two are the work.
