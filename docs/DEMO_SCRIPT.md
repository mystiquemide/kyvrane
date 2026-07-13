# Kyvrane demo video script

Target: **2:00**. Judges watch dozens of these. The hook has to land in the first 15 seconds, and the strongest moment (a `BLOCK`) has to arrive before 1:20.

Record at 1440x900 or 1920x1080. Browser zoom 100%. Close every other tab.

---

## 0:00 to 0:15, the hook

**Screen:** `/` hero, full screen.

> "An AI agent tells you this trade makes 2.4 percent. Here's the problem: it has no idea what it can actually fill."

Scroll slowly to the product preview so the receipt lands on screen as you finish the line.

---

## 0:15 to 0:40, the real cost of execution

**Screen:** `/#assessment`. ETH-USDC, BUY, quantity 1, expected return 2.4. Click **Run assessment**.

> "Kyvrane prices it against real SoDEX order-book depth. The top of the book only holds four-tenths of an ETH, so the order walks up the ladder. Average fill: 3005 against a best price of 3000."

**Point at the metrics row.**

> "That's 0.17 percent of slippage. Add fees and market impact and the net edge is 1.93, not 2.4. Approved, but it just told you the truth about what it costs."

**Point at the DATA PROVENANCE badges.**

> "And it tells you where every number came from. SoSoValue for the evidence, SoDEX for the depth, both labelled."

---

## 0:40 to 1:00, size changes the answer

**Screen:** `/scenarios`, scenario 02. Click **Run this scenario**.

> "Same 2.4 percent expectation. Five times the size. It eats deeper into the book, pays more slippage, and at fifteen thousand dollars of notional it crosses the manual-review threshold. Same edge, different answer. Review, not approve."

---

## 1:00 to 1:25, the money shot

**Screen:** `/scenarios`, scenario 03. Click **Run this scenario**.

> "Now a trade an agent would happily take. 0.2 percent expected return. Positive, right?"

**Beat. Let the red BLOCK banner land.**

> "Once you price execution, the net edge is negative. This trade loses money before it's placed. Kyvrane blocks it, records the reason code, and seals it in a SHA-256 receipt."

This is the moment the demo is for. Do not rush it. Let the red sit on screen for a full second.

---

## 1:25 to 1:45, the hard rule

**Screen:** `/scenarios`, scroll to "No model is in this path."

> "And here's the part that matters. There is no AI in the authorization path. AI can summarize evidence, but only deterministic policy code returns approve, review, or block. Same input, same verdict, every time. That's why you can audit it."

---

## 1:45 to 2:00, honesty and close

**Screen:** `/status`.

> "Sponsor credentials aren't provisioned yet, so this runs on seeded demo data, and Kyvrane says so, on its own status page, on every receipt. The verdict is still real. The moment the keys land, the same code path goes live."

**Screen:** back to `/` hero.

> "Kyvrane. Every trade must prove itself."

---

## Recording checklist

- [ ] `npm run build && npm run start` (production, not dev, so there is no dev overlay)
- [ ] Clear `localStorage` so the audit ledger starts empty
- [ ] Hide bookmarks bar, close other tabs, disable notifications
- [ ] Cursor movements slow and deliberate; never hunt for a button on camera
- [ ] Let the `BLOCK` banner breathe for a full second
- [ ] No dead air while a request runs; the assessment is fast, so keep talking
- [ ] Export 1080p, under 100 MB

## What to cut if you run long

Cut the 0:40 to 1:00 `REVIEW` scenario first. The `APPROVE` to `BLOCK` contrast is the argument. `REVIEW` is a nice-to-have.

Never cut the `BLOCK`, and never cut the "no model in the authorization path" line. Those two are the submission.
