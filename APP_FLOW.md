# Application Flow

1. User or agent submits a trade proposal.
2. SoSoValue supplies timestamped market evidence.
3. SoDEX supplies order-book execution conditions.
4. Kyvrane calculates net executable edge.
5. Deterministic policies evaluate edge, slippage, evidence age, contradictions, and exposure.
6. Engine returns `APPROVE`, `REVIEW`, or `BLOCK` with reason codes.
7. A Trade Proof Receipt records inputs, sources, calculations, policy version, verdict, and time.
8. Receipt history supports audit and replay.

Fallback datasets are isolated and always labelled `DEMO DATA`.
