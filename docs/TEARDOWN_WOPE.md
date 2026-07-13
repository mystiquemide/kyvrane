# Forensic Teardown: wope.com

Extracted 2026-07-12 from the live DOM (computed styles, not eyeballed from screenshots). Target: Wope, an AI SEO research platform.

---

## 1. First impression and strategic positioning

Wope sells "the new era of SEO research" and the entire page is engineered to make an SEO tool feel like a piece of frontier infrastructure. The visual metaphor is a dark horizon: a purple light source sits below the fold and casts a perspective grid upward, so the product screenshot appears to rise out of a glowing plane. That single idea carries the whole page.

Positioning reads as premium-but-accessible. No pricing on the homepage, no feature checklist, no comparison table. The offer is one thing repeated four times: "Unlimited trial for 14 days." They're optimizing for trial starts, not for education.

The audience is SEO agencies and startups (stated explicitly in the footer nav, "Wope for Agencies / Startups"). Enterprise logos (BMW, Amazon, Bayer, MediaMarkt, Delivery Hero, QNB) do the credibility work that copy would otherwise have to do.

Emotional register: calm confidence. Nothing shouts. There are no red urgency badges, no countdown timers, no "limited spots." The restraint is the flex.

---

## 2. Color system

Every value below is a computed `rgb()` pulled from the live page, converted to hex.

### Core palette

| Token | Hex | RGB | Usage | Frequency |
|---|---|---|---|---|
| `base` | `#0A0118` | `rgb(10, 1, 24)` | Page background, near-black with heavy violet bias | 5 elements + body |
| `surface` | `#140B25` | `rgb(20, 11, 37)` | Raised panels, pricing/contact card | 1 |
| `accent` | `#713DFF` | `rgb(113, 61, 255)` | The only saturated fill on the page. Primary CTA | 1 |
| `accent-soft` | `#8562FF` | `rgb(133, 98, 255)` | Glow gradients, ambient light | gradient stops |
| `accent-pale` | `#B7A4FB` | `rgb(183, 164, 251)` | Card edge lighting, top-of-card highlight | 8 |
| `text` | `#FFFFFF` | `rgb(255, 255, 255)` | Headlines, nav, primary body | 448 |
| `text-secondary` | `#D2D0DD` | `rgb(210, 208, 221)` | Footer links, secondary nav | 15 |
| `text-muted` | `#9B96B0` | `rgb(155, 150, 176)` | Body copy, card descriptions, captions | 45 |
| `text-inverse` | `#000000` | `rgb(0, 0, 0)` | Text on the white "Sign up" button | 79 |
| `off-white` | `#F9F8FC` | `rgb(249, 248, 252)` | Solid light button fill | 4 |

The discipline here is worth naming: three text colors, one accent, one background. That's it. There is no green, no red, no yellow, no semantic color layer at all on the marketing site. Every non-neutral pixel is the same violet at different opacities.

### Alpha-layer system (this is the actual system)

Surfaces are not solid colors. They are white at low alpha over the violet base, which is why everything feels like frosted glass sitting on top of a light source.

| Token | Value | Usage |
|---|---|---|
| `surface/1` | `rgba(255,255,255,0.02)` | Faintest panel |
| `surface/2` | `rgba(255,255,255,0.04)` | Standard card fill (6 elements) |
| `surface/3` | `rgba(255,255,255,0.05)` | Hovered/raised card, pill buttons (5 elements) |
| `scrim/heavy` | `rgba(10,1,24,0.72)` | Sticky nav backdrop |
| `scrim/mid` | `rgba(10,1,24,0.5)` | Screenshot fade-out mask |
| `scrim/light` | `rgba(10,1,24,0.2)` | Bottom feather |

### Gradients (5 distinct patterns, all load-bearing)

**Text gradient** (17 instances), every headline is clipped white-to-translucent, so type physically fades as it descends. This is why "New Era of SEO Research" looks lit from above.
```css
background: linear-gradient(#FFFFFF 22.5%, rgba(255,255,255,0.7) 100%);
-webkit-background-clip: text;
color: transparent;
```

**Conic border sweep** (19 instances, the single most-used effect on the site), a rotating highlight on card and button borders, brightest at 0deg, dead from 60deg to 310deg. This is the "premium SaaS card" look.
```css
background: conic-gradient(rgba(255,255,255,0.5) 0deg, rgba(255,255,255,0) 60deg, rgba(255,255,255,0) 310deg, rgba(255,255,255,0.5) 360deg);
```

**Card top-edge light** (8 instances), violet bleeding up from the card's bottom or down from its top edge.
```css
linear-gradient(rgba(183,164,251,0) 0%, rgba(183,164,251,0.5) 100%, rgba(133,98,255,0.5) 100%);
```

**Ambient horizon glow**, the hero's defining element. A radial light source anchored at the horizontal center, positioned *below* the viewport, throwing violet upward.
```css
radial-gradient(47.84% 61.25% at 50% 0%, rgba(113,61,255,0.4) 0%, transparent 100%);
radial-gradient(38.5% 24.47% at 50% 11.59%, rgba(133,102,255,0.08) 0%, transparent 100%);
```

**Inner top-light on buttons**
```css
radial-gradient(107.5% 107.5% at 50% 215%, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 100%);
```

**No semantic color exists.** No success green, no error red. If you're stealing this system for a product with states, you have to invent that layer yourself, and it will be the hardest part to keep on-brand.

---

## 3. Typography system

**Font stack:** `"Inter V", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, ...`

One family. Inter Variable. No display face, no mono, no serif. All the visual differentiation comes from weight, size, and letter-spacing rather than from font mixing.

### Type scale (computed, desktop)

| Role | Size | Weight | Line height | Tracking | Color | Notes |
|---|---|---|---|---|---|---|
| Hero H1 | 72px | 700 | 80px (1.11) | -1.44px (-0.02em) | gradient-clipped | Tight leading, negative tracking |
| Section H2 | 56px | 700 | 64px (1.14) | 0 | gradient-clipped | |
| FAQ question | 24px | 700 | 32px (1.33) | 0 | gradient-clipped | |
| Card title | 20px | 400 | 28px (1.4) | -0.2px | `#FFFFFF` | Note: weight 400, not bold |
| Body / lead | 16px | 400 | 24px (1.5) | -0.16px | `#9B96B0` | |
| Nav link | 16px | 400 | 18.4px (1.15) | 0 | `#FFFFFF` | Unusually tight leading |
| UI / button / label | 14px | 500 | 24px (1.71) | -0.14px | varies | The workhorse |
| Eyebrow ("FAQ") | 14px | 500 | 24px | 1.12px (+0.08em) | `#FFFFFF` | Positive tracking, the only place |

### The rules underneath

1. **Negative tracking scales with size.** Roughly `-0.01em` everywhere, tightening to `-0.02em` at the hero. Large type gets pulled together; small type stays loose.
2. **Two weights only: 400 and 700.** Plus 500 for UI chrome. No 600, no 300.
3. **Card titles are weight 400 at 20px.** Counterintuitive and effective, the card headline doesn't compete with the section headline, so hierarchy holds without needing more sizes.
4. **Eyebrows invert the tracking rule** (+1.12px, uppercase-ish). That contrast is the entire signal that says "this is a label, not content."
5. **Every heading is gradient-clipped.** The heading color is not a color, it's a fill.

---

## 4. Layout and spacing system

### Containers

| Width | Usage |
|---|---|
| `1248px` | Outer page shell / max nav width |
| `1128px` | Primary content container (2 instances) |
| `1200px` | Screenshot frame |
| `984px` | Dominant content container, 5 instances. This is the real one. |
| `624px` | Text column (headline + lead copy) |

The measure discipline matters: prose never exceeds 624px, so lead paragraphs break into 2 lines and never fatigue the reader.

### Breakpoints (non-standard, and deliberately so)

```
(max-width: 1248px)   // desktop → laptop
(min-width: 1248px)   // desktop up
(max-width: 670px)    // → mobile
(max-width: 390px)    // small mobile (iPhone 12/13/14 width)
```

Only **four** media queries on the entire site. No tablet-specific breakpoint. They design desktop and mobile, and let 670–1248 fluidly interpolate. That's a real choice with real cost (the 768–1024 range is a fluid guess) and it drastically shrinks the CSS.

### Spacing scale

Gaps cluster hard on an 4px base:

| Gap | Count | Usage |
|---|---|---|
| `8px` | 16 | Icon-to-label, inline elements. Dominant. |
| `12px` | 6 | Stacked small elements |
| `16px` | 6 | Card internal |
| `20px` | 3 | Card grid |
| `40px` | 1 | Footer columns |

### Vertical rhythm (section padding)

| Value | Usage |
|---|---|
| `196px` | Hero top |
| `124px` | Standard section padding (2 instances) |
| `96px` | |
| `88px` | |
| `80px` | |
| `64px` | Tight section |

Sections breathe at 124px. That is the single most transferable number on this page, most dashboards ship at 48–64px and read as cramped by comparison.

### Radii

| Radius | Count | Usage |
|---|---|---|
| `999px` | 25 | Pills. Every button, badge, and eyebrow. Dominant. |
| `16px` | 11 | Large cards |
| `12px` | 7 | Medium panels |
| `10px` | 6 | Inputs, small controls |

**Everything interactive is a pill. Everything structural is 12–16px.** That's the shape language in one sentence.

---

## 5. Component library

| Component | Spec |
|---|---|
| **Nav** | Sticky, `rgba(10,1,24,0.72)` + backdrop-blur. Logo left, centered links, auth right. Links 16px/400 white. Dropdown on "Resources" only. |
| **Primary button** ("Sign up") | Fill `#F9F8FC`, text `#000`, `border-radius: 999px`, ~14px/500. High-contrast white-on-dark is the loudest thing on the page. |
| **Secondary / ghost button** ("Log in", "Unlimited trial") | Fill `rgba(255,255,255,0.05)`, 1px border `rgba(255,255,255,0.08)`, radius 999px, plus the conic border sweep and the inner radial top-light. |
| **Accent button** | `#713DFF`. Used exactly once. |
| **Bento card** | `rgba(255,255,255,0.04)` fill, ~1px `rgba(255,255,255,0.05)` border, radius 16px, violet edge-light gradient, animated particle field inside. Text block sits at top-left OR bottom-center, the asymmetry is intentional and stops the grid feeling like a table. |
| **Eyebrow pill** | `rgba(255,255,255,0.05)`, radius 999px, 14px/500, +1.12px tracking. |
| **FAQ accordion** | 24px/700 gradient-clipped question, muted answer. Expanded by default on load (all five). |
| **Logo wall** | 6 monochrome enterprise marks at ~40–50% opacity, single row, evenly spaced. |
| **Product screenshot** | Real UI, framed at 1200px, masked with a bottom-to-top scrim so it dissolves into the background instead of ending with a hard edge. |
| **Inline CTA form** | Single domain input + "Try Demo" button fused into one pill. Below it: "No credit card required ✧ 14-days free trial". |
| **Footer** | 4-column link grid + address card in `#140B25` with a decorative map/grid texture. |

---

## 6. Visual hierarchy and user flow

The eye path on load is engineered, not accidental:

1. **Hero H1** at 72px gradient-clipped, dead-center, on the darkest part of the page. Highest contrast object in the viewport.
2. **Lead copy** in `#9B96B0` at 624px measure, deliberately lower contrast, so it reads second.
3. **CTA pill** with its own light source (radial top-light + conic border), the only glowing interactive object.
4. **The glow** below it drags your eye downward into the fold.
5. **Product screenshot** rises out of the glow, proof, delivered exactly when you've been primed to want it.
6. **Logo wall**, credibility, after proof, when skepticism peaks.

Information architecture is a funnel with almost nothing in it: hook → proof → credibility → features (3 cards) → objection handling (FAQ) → close. Six sections. No blog teasers, no testimonials, no team, no integrations grid.

---

## 7. Conversion psychology

| Lever | How they play it |
|---|---|
| **Single offer, repeated** | "Unlimited trial for 14 days" appears 4× (hero, nav-adjacent, final CTA, footer). Never a competing offer. |
| **Risk reversal** | "No credit card required" placed *under* the button, at the exact moment of hesitation. |
| **Authority transfer** | BMW, Amazon, Bayer, MediaMarkt. Placed after the product shot, not before, you see the goods, then you see who trusts them. |
| **Zero-friction demo** | The final CTA is a domain input, not a signup form. You get value before you get a wall. |
| **Objection preemption** | FAQ accordions open by default. Nothing is hidden behind a click. |
| **Scarcity** | None. No urgency, no countdown, no "X spots left." They're betting that calm reads as expensive. |
| **Pricing** | Absent from the homepage. Nav-only. Classic "if you have to ask" positioning. |
| **Copy tone** | Outcome-first ("Outrank Everyone. Starting Now.") not feature-first. |

The weakness: there is no testimonial, no quantified result, no case study. Six logos are asked to do all the trust work, and logos alone are the cheapest form of social proof, anyone can put a logo in a row.

---

## 8. Section-by-section

| # | Section | Height feel | Content | Effect |
|---|---|---|---|---|
| 1 | Sticky nav | 80px | Logo, 4 links, Log in / Sign up | Blurred scrim, always present |
| 2 | Hero | ~600px | H1 72px, lead, one pill CTA | Radial violet horizon + perspective grid |
| 3 | Product shot | ~700px | Real keyword-finder UI at 1200px | Scrim-masked bottom fade |
| 4 | Logo wall | ~200px | 6 enterprise marks | Monochrome, ~45% opacity |
| 5 | Bento features | ~1200px | H2 + 3 asymmetric cards | Particle fields, violet edge-light, staggered text position |
| 6 | FAQ | ~800px | Eyebrow pill + H2 + 5 open accordions | Faint starfield background |
| 7 | Final CTA | ~600px | "Outrank Everyone. Starting Now." + domain input | The horizon glow returns, bookending the page |
| 8 | Footer | ~500px | 4-col nav + address card + socials | `#140B25` card, subtle map texture |

---

## 9. What to steal (with tokens)

**1. The gradient-clipped headline.** Cheapest premium signal on the internet.
```css
.headline { background: linear-gradient(#fff 22.5%, rgba(255,255,255,0.7) 100%);
  -webkit-background-clip: text; color: transparent; }
```

**2. The single light source.** One radial gradient anchored at `50% 0%` (or below the fold), everything else neutral. It gives a flat dark page physical depth for free.

**3. Alpha surfaces, not solid ones.** `rgba(255,255,255,0.04)` over a violet-biased near-black reads as glass. `#1A1A1A` reads as a div.

**4. Pill everything interactive, 12–16px everything structural.** A two-shape language you can enforce in review without argument.

**5. 124px section padding.** Non-negotiable if you want the "expensive" feel.

**6. Negative tracking that scales with size.** `-0.02em` at 72px, `-0.01em` at 16px, `+0.08em` on eyebrows.

**7. Card titles at weight 400.** Lets you keep hierarchy without adding a type size.

**8. Four breakpoints, not six.** 390 / 670 / 1248. Halves your responsive CSS.

**9. Risk reversal *under* the button**, never above it.

**10. Scrim-mask the product screenshot** instead of giving it a hard bottom edge.

### Tailwind token block

```js
colors: {
  base:    '#0A0118',
  surface: '#140B25',
  accent:  { DEFAULT: '#713DFF', soft: '#8562FF', pale: '#B7A4FB' },
  ink:     { DEFAULT: '#FFFFFF', secondary: '#D2D0DD', muted: '#9B96B0' },
},
borderRadius: { pill: '999px', card: '16px', panel: '12px', control: '10px' },
maxWidth: { prose: '624px', content: '984px', wide: '1128px', shell: '1248px' },
spacing:  { section: '124px', 'section-lg': '196px' },
screens:  { sm: '390px', md: '670px', xl: '1248px' },
fontSize: {
  hero: ['72px', { lineHeight: '80px', letterSpacing: '-1.44px', fontWeight: '700' }],
  h2:   ['56px', { lineHeight: '64px', fontWeight: '700' }],
  h3:   ['24px', { lineHeight: '32px', fontWeight: '700' }],
  card: ['20px', { lineHeight: '28px', letterSpacing: '-0.2px', fontWeight: '400' }],
  body: ['16px', { lineHeight: '24px', letterSpacing: '-0.16px' }],
  ui:   ['14px', { lineHeight: '24px', letterSpacing: '-0.14px', fontWeight: '500' }],
},
```

---

## 10. Critical design review

### What's genuinely strong

The color discipline is the best thing here. One accent hue, three text values, and an alpha-surface system does more work than most sites get out of a 40-token palette. The restraint is the product's argument: "we are serious infrastructure."

The single-light-source metaphor is executed all the way down. The hero glow, the card edge-lights, the button inner-radial, the gradient-clipped type, every one of them is the same fiction (light coming from one place) applied at a different scale. That coherence is why it feels designed rather than assembled.

Four breakpoints is a confident engineering call that most teams are too scared to make.

The demo-as-input-field is the smartest conversion decision on the page. You type a domain, you get value, you sign up after you already want it.

### What's actually weak

**The bento cards are decorative, not informative.** Two of the three feature cards are mostly empty space filled with an animated particle field. There is no screenshot, no data, no diagram, just a title, two lines of copy, and ambient sparkle. That's ~1200px of vertical scroll delivering three sentences. On a tool whose entire value is "we show you data," showing no data in the feature section is a real miss.

**Six logos and nothing else.** No testimonial with a name and a face, no "X increased traffic 40%," no case study. Logo walls are the weakest social proof available because they're unverifiable and un-attributable. For an enterprise-priced tool this is under-built.

**Scroll-triggered fade-ins fire late.** Mid-page I hit viewports that were genuinely blank while waiting for reveal animations. If your JS is slow or an observer misses, the user sees an empty black screen. That's a fragile bet.

**No semantic color layer at all.** Beautiful on marketing, unusable in product. The moment you need "error," "warning," or "success," you're inventing outside the system, and violet-adjacent reds are hard.

**Contrast risk.** Body copy at `#9B96B0` on `#0A0118` is around 6.4:1, passes AA for normal text, but the headline gradient bottoming out at `rgba(255,255,255,0.7)` (~10:1 → fine) and the logo wall at ~45% opacity (fails everything) are less defensible. The logo wall is decorative, so it's arguable, but the pattern of "lower the opacity until it looks tasteful" is one accessibility audit away from a rewrite.

**Zero pricing signal on the homepage.** Works if you're already known. If you're not, it's a bounce.

### The one-line verdict

Wope is a masterclass in *atmosphere* and an underachiever in *evidence*. Steal the light system, the type scale, and the spacing rhythm. Do not steal the empty feature cards, and do not steal the logo-wall-only social proof.
