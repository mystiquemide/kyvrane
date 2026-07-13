# Design System

Institutional trust surface built on a single light source. Derived from a forensic teardown of wope.com (see `docs/TEARDOWN_WOPE.md`), retuned for a product that authorizes capital.

The governing idea: one violet light source lights the whole page. Everything else is neutral. The only saturated colors in the workspace are verdicts, so a verdict can never be mistaken for decoration.

## Color

| Token | Hex | Role |
|---|---|---|
| `--bg` | `#0A0118` | Page background, violet-biased near-black |
| `--surface` | `#140B25` | Raised panels, product chrome |
| `--surface-deep` | `#100720` | Card interiors |
| `--surface-sunk` | `#0D051B` | Inputs, code, recessed wells |
| `--structure` | `#713DFF` | Structural accent. Never a verdict. |
| `--structure-soft` | `#8562FF` | Glow gradients |
| `--structure-pale` | `#B7A4FB` | Eyebrows, icons, edge lighting |
| `--text` | `#FFFFFF` | Headlines, primary |
| `--text-secondary` | `#D2D0DD` | Nav, footer links |
| `--muted` | `#9B96B0` | Body copy |
| `--faint` | `#777188` | Metadata, mono captions |

Surfaces are alpha over the base, not solid fills: `--fill-1` `.02`, `--fill-2` `.04`, `--fill-3` `.08` white.

## Verdict colors (safety-critical)

| Verdict | Hex |
|---|---|
| `APPROVE` | `#50C878` |
| `REVIEW` | `#F2B84B` |
| `BLOCK` | `#EE6259` |

These are the only saturated hues permitted inside the workspace. `--structure` violet is structural and must never encode a verdict. A `BLOCK` must scream, not blend.

## Typography

One family (Geist Sans), mono (Geist Mono) for data and metadata only.

| Role | Size / line | Weight | Tracking |
|---|---|---|---|
| Hero | 72 / 80 | 700 | -0.02em |
| Section | 56 / 64 | 700 | -0.04em |
| Card title | 32 / 40 | 700 | -0.035em |
| FAQ | 24 / 32 | 700 | 0 |
| Lead | 20 / 28 | 400 | -0.2px |
| Body | 16 / 24 | 400 | -0.16px |
| UI | 14 / 24 | 500 | -0.14px |
| Eyebrow | 10 mono | 600 | +0.15em uppercase |

Negative tracking scales with size. Eyebrows invert it with positive tracking. All marketing headlines are gradient-clipped (`#FFF` 22.5% to `rgba(255,255,255,.7)`), never a flat color.

## Layout

Containers: `1248px` shell, `1128px` wide, `984px` content, `624px` prose. Prose never exceeds 624px.

Section rhythm is `124px`. Spacing scale is 4px-based, clustering on 8 / 12 / 16 / 20.

Radii: `999px` for anything interactive (buttons, pills, badges), `16px` cards, `12px` panels, `10px` controls. Two shapes, no exceptions.

Breakpoints: `1248` / `980` / `670` / `390`. Four only. No tablet-specific breakpoint.

## Rules

- One light source. Glows emanate from the horizon (below content), never from random elements.
- Alpha surfaces, never solid grey fills.
- Gradient-clipped headlines in marketing. Flat white in the workspace.
- Verdict color is the loudest thing on any screen that contains a verdict.
- Mark provider data `live` or `demo`. Never imply fallback data is live.
- No mascots, no placeholder analytics, no decorative crypto imagery, no emoji.
