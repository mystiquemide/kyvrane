# Kyvrane Agent Rules

Before editing, read `LESSONS.md`, `progress.txt`, `PRD.md`, `TECH_STACK.md`, `APP_FLOW.md`, and `memory.md`.

- Plan before changing behavior; stay within the approved phase.
- Use test-first development for production behavior.
- Deterministic code exclusively owns `APPROVE`, `REVIEW`, and `BLOCK`.
- AI may summarize evidence but cannot authorize capital.
- Keep `SOSOVALUE_API_KEY` server-side. Never commit secrets, `.env`, wallets, tokens, or private keys.
- Mark provider data as `live` or `demo`; never imply fallback data is live.
- Update human project state in `memory.md` and `progress.txt` when phases change. The hook updates only the generated section.
- Run `npm run verify` before every commit.
- Every commit includes `Co-authored-by: MystiqueMide <splashmediahub@gmail.com>`.
- Push every accepted change and leave the branch clean.
