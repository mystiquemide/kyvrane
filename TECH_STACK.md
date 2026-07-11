# Technical Stack

- Next.js 16 App Router, React 19, TypeScript
- Tailwind CSS 4
- Vitest for deterministic engine and adapter contracts
- Vercel deployment
- Server-only SoSoValue authentication
- SoDEX public data first; signed testnet execution later
- Browser-local receipt history for the MVP

## Boundaries
API routes orchestrate. Provider adapters own HTTP and authentication. The decision engine is pure TypeScript with no network or AI calls. UI components never call sponsor APIs directly.
