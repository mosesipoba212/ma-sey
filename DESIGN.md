# MA SEY — Design System

Collection 01 · concept build · v0.1 (for designer sign-off)

Direction: low variance, medium-low motion, low density. Minimalist, not brutalist.
Reference points: Jil Sander and Helmut Lang (restraint, clinical white), Zara (editorial grid, oversized type over image).
The photos do the talking. The interface is a white wall, a hairline and a label.

---

## 1. Principles

1. **White wall, hairline, label.** Every screen is paper-white space, 1px hairlines and tiny spaced capitals. Nothing else competes with the photographs.
2. **One gesture per screen.** Each page gets one signature moment: the dress form on Home, the full-bleed spread on Lookbook, the gallery on Product. Everything else stays still.
3. **Steel ball as punctuation.** The steel ball (her fastening) is the only "ornament". It marks the active state, the bag count and the end of a section. It is never decoration for its own sake.
4. **Honest placeholders.** Anything not confirmed by the designer is shown as `£—` or `TBC` in the mute colour, never invented.

### Banned
Gradients on UI surfaces · glassmorphism / backdrop blur · drop shadows on cards · rounded corners (radius 0 everywhere, except true circles such as the steel ball) · pill buttons · emoji · stock icon sets · custom cursor · bounce / spring / elastic easing · parallax on scroll · auto-playing video · generic hero copy ("Elevate your style").

*Exception:* the steel ball and the wooden stand (in the dress-form SVG and the 3D scene) use real material shading, because they depict physical materials. They are illustration, not UI. The 3D hero adds a very fine film grain inside its canvas; nothing else on the site uses post-processing.

---

## 2. Colour tokens

| Token | Hex | Use |
|---|---|---|
| `paper` | `#FBFBFA` | Page background (studio wall) |
| `ice` | `#E9ECEE` | Image placeholders, the details band, hover fill |
| `label` | `#D9DDE0` | Woven-label background |
| `ivory` | `#F1EFEA` | Dress-form body, colour swatch "ivory" |
| `steel` | `#8D9296` | Decoration only (dividers on ice, the ball's mid-tone). **Never text.** |
| `mute` | `#626669` | Secondary text, placeholders, captions (≥ 4.5:1 on paper and on ice) |
| `ink` | `#111111` | Primary text, black leather, primary button |
| `line` | `rgba(17,17,17,.12)` | Hairlines |
| `line-strong` | `rgba(17,17,17,.32)` | Input underline at rest, focus rings on ink |
| `wood` | `#C89863` | Tripod stand (SVG only) |
| `error` | `#8A1C1C` | Form errors only (text plus an icon-free message) |

Colour swatches for products: ice `#E4E8EA`, ivory `#F1EFEA`, black `#111111`, grey marl `#B8BCBF`. Each has a 1px `line-strong` ring, so pale swatches stay visible on paper.

Contrast (WCAG AA): ink/paper 18.2:1 · mute/paper 5.3:1 · mute/ice 4.6:1 · label text `#2A2C2E` on label 10.3:1 · paper on ink 18.2:1.

Single light theme. The brand is a white studio, so there is no dark mode. `color-scheme: light`.

---

## 3. Typography

- **Sans: Jost** (300 / 400 / 500), self-hosted with `next/font`. Geometric and thin, the closest free match to the Seravek ExtraLight logo.
- **Serif italic: Cormorant Garamond** (300 italic). Used *only* for look names and one-line editorial captions. Never body copy, never buttons.
- The logo is always the SVG (`/logo/ma-sey-logo-tight.svg`, `currentColor`). It is never set in type.

| Token | Size (mobile → desktop) | Weight | Tracking | Line height | Use |
|---|---|---|---|---|---|
| `display` | clamp(48px, 10vw, 140px) | 300 | 0.02em | 0.95 | "Be the first", 404 numeral |
| `h1` | clamp(36px, 6vw, 80px) | 300 | 0.02em | 1.0 | Page titles (Collection 01, Lookbook) |
| `h2` | clamp(26px, 3.6vw, 44px) | 300 | 0.01em | 1.1 | Product name, section heads |
| `lead` | clamp(19px, 2.2vw, 28px) | 300 | 0 | 1.45 | Editorial paragraphs (max 32ch) |
| `body` | 15px | 300 | 0.01em | 1.65 | Running text (max 62ch) |
| `small` | 13px | 400 | 0.01em | 1.5 | Accordion content, legal |
| `caps` | 12px → 11px (from 760px) | 400 | 0.28em | 1.6 | Labels, nav, buttons (uppercase) |
| `caps-sm` | 11px → 10px (from 760px) | 500 | 0.32em | 1.6 | Meta only (look numbers on images). Never for anything you need to read |
| `serif` | 15–22px | 300 italic | 0 | 1.3 | Look names |

Numbers use `font-variant-numeric: tabular-nums` in the bag, the size guide and prices.

---

## 4. Spacing and layout

Base unit 4px. Scale: `1=4 · 2=8 · 3=12 · 4=16 · 6=24 · 8=32 · 12=48 · 16=64 · 24=96 · 32=128 · 40=160`.

- **Gutter** (page side padding): 16px below 760px, 28px from 760px, 40px from 1440px.
- **Section rhythm:** 96px vertical on mobile, 128–160px on desktop. Space is the design, so err larger.
- **Grid:** 12 columns, 4px gap for image grids (the contact-sheet feel), 24px gap for text layouts.
- **Max width:** none for image grids (full-bleed to the gutter); 1440px for text-led pages; 62ch for reading text.
- **Breakpoints:** `sm 480 · md 760 · lg 1024 · xl 1440 · 2xl 1920`. Tested from 360px.
- **Image ratio:** 3:4 for every product and look image (matches the photography). Placeholder fill `ice`.
- **Hit targets:** 44×44px minimum, including tiny caps links (padding provides the target).
- **Header:** 64px tall (mobile 56px). It sits on solid `paper`, with a hairline below once the page scrolls. The concept's gradient fade is removed.

---

## 5. Motion presets

Every animation must be slow, subtle and purposeful. Nothing moves without a reason.

| Token | Value | Use |
|---|---|---|
| `ease-quiet` | `cubic-bezier(.2,.7,.2,1)` | Default for everything (long, soft ease-out) |
| `ease-linear` | `linear` | Marquee only |
| `dur-fast` | 200ms | Colour and opacity feedback (buttons, focus) |
| `dur-base` | 400ms | Underline draw, accordion, swatch selection |
| `dur-slow` | 700ms | Image crossfade on hover, drawer slide |
| `dur-reveal` | 1000ms | Scroll reveal (opacity 0→1, translateY 24px→0, once only) |
| `dur-look` | 1100ms | Dress-form look change |

Presets:
- **reveal**: fade plus 24px rise, plays once when 15% of the element is visible. Stagger 80ms, at most 6 items.
- **crossfade**: second image fades in over 700ms, with a 1.03 scale on the primary. Hover-capable pointers only (`@media (hover:hover)`).
- **underline**: a 1px line draws left to right under links over 400ms.
- **drawer**: the bag slides in from the right over 700ms `ease-quiet`, and the overlay fades to `rgba(17,17,17,.24)`.
- **sway**: the woven label rotates ±0.6° over 8s (halved from the concept). Header only.
- **form-turn**: the dress form follows the pointer with rotateY ±14° and rotateX ±3°, through a 600ms transition.
- **marquee**: 48s per loop, pauses on hover and focus.

**Reduced motion** (`prefers-reduced-motion: reduce`): no transforms, sway, marquee, auto-rotation or form-turn. Crossfades become instant swaps. Reveals render visible. Smooth scroll is off.

**Auto-rotation** of the dress-form looks (every 6s) stops permanently on any hover, focus or click in the hero, and pauses while the hero is off-screen or the tab is hidden.

---

## 6. Signature components

### Woven label (logo)
A `label`-coloured rectangle with a faint 1px vertical weave (a repeating hairline pattern, not a gradient), padding 7×18px, holding the SVG logo at 9px high in `#2A2C2E`. It sways in the header. On the 404 page and in the footer it is static.

### Giant wordmark
The logo SVG at `min(118vw, 1500px)`, `ink` at 6% opacity, centred behind the hero and offset 8% upwards. `aria-hidden`.

### Dress form
An inline SVG: an ivory torso on a wooden tripod. It has **six** outfit layers, one per look (the concept had three), each a simplified flat of that look. Look switcher at bottom right: `01 · serif name`, with the active one in `ink` and marked by a 6px steel ball. Under it, a "Shop look →" link to `/lookbook#look-0N`.
- **Measurements:** dashed hairlines with `BUST · WAIST · HIP` in `caps-sm`. They appear on hover, and through a "Show measurements" toggle for keyboard and touch. Values come from `data/products.ts` (`formMeasurements`) and are marked TBC.

### 3D hero (home only)
The SVG form is the base layer. After first paint, on a device with a real GPU and without reduced motion, a React Three Fiber scene loads (`components/home/three/`) and crossfades in over it. The canvas is transparent: the studio wall, brick and giant wordmark behind it are the page's own HTML.
- **Form:** linen-covered torso (procedural, bust 84 / waist 64 / hip 90 cm), turned wooden neck cap, pale oak tripod. The torso turns on the pole; the tripod stays still.
- **Garments:** one `<Garment look>` per look. It loads `/public/models/<look-id>.glb` if the designer supplies one, otherwise the procedural shells (leather with a fine pebble grain, marl knit). Steel balls are instanced mirror steel and are the only clickable detail.
- **Light:** one key softbox, fill, rim, a studio environment of light panels (no downloaded HDR), a soft contact shadow.
- **Motion:** the camera dollies in while the form rises out of its shadow; the first look drapes on (1.2s). Changing looks lifts the current one away in a noise dissolve, bottom to top, while the next settles from above. Auto-turn once every 40s; drag turns it. The camera follows the pointer by a few centimetres. Scrolling out of the hero pulls the camera back and slides the form left (the one scroll-linked movement on the site).
- **Details:** hover shows dashed bust/waist/hip rings with caps labels; clicking a steel ball moves the camera to a close-up with a caption (Esc or click returns). Keyboard users get the same close-ups through hidden "Close-up" buttons that appear on focus.
- **Fallbacks:** no WebGL, a software renderer, reduced motion or any runtime error → the SVG form. Slow frames → pixel ratio 1 and no grain.

### Steel ball
A CSS circle with a radial highlight that follows the pointer (as in the concept). Sizes: 6px (active marker), 8px (bag count dot), up to 46% (details band). In the details band, three small balls drift on pointer move at 0.3× pointer speed.

### Contact sheet
A 3-column grid with 4px gaps (2 columns below 760px); columns 2 and 5 drop 60px on desktop for the contact-sheet stagger. Each frame is 3:4 on `ice`, with the second photo crossfading in on hover. Caption: `LOOK 0N` (caps) and the serif name, rising in on hover (always visible on touch).

### Buttons
- **Primary:** an `ink` block, `paper` caps text, 52px tall, full width on mobile. Hover: background `#2A2C2E`. Disabled: `ice` background with `mute` text.
- **Secondary:** a 1px `ink` border on transparent; hover fills `ink`.
- **Text link:** caps with the underline preset.
- No radius, no shadow, no icons except ×, +, −, ← and →, drawn as 1px SVG strokes.

### Inputs
Underline only (1px `line-strong`, `ink` on focus), caps placeholder in `mute`, 48px tall. Errors sit below in `small` `error` text and are linked with `aria-describedby`.

### Size selector
A row of square 48px cells with a 1px `line` border. The selected cell gets a 1px `ink` border plus a 6px steel ball above the label. Unavailable sizes are struck through with a hairline and get `aria-disabled`.

### Accordion
Native `<details>`/`<summary>`, separated by hairlines, with a +/− stroke glyph on the right.

### Modal and drawer
Native `<dialog>` (focus is trapped and returned, and Esc closes it). Square, `paper`, hairline border, no shadow; the overlay is ink at 24%.

### Focus
`outline: 1px solid ink; outline-offset: 4px` on every interactive element (`:focus-visible`). On `ink` surfaces it is `paper`. Never removed.

---

## 7. Voice

Short, declarative and lower-key. Sentence case in body text, CAPS only for labels. No exclamation marks. Words such as "Bag" (not cart), "Pieces", "Looks", "Atelier".
Placeholder copy is set in `mute` and prefixed `[TBC — designer]`, so it cannot be mistaken for final copy.

---

## 8. Tailwind mapping

The tokens above live once, in `app/globals.css` as a Tailwind v4 `@theme` block (`--color-paper`, `--text-caps`, `--ease-quiet`, `--spacing`, …), so utilities such as `bg-paper`, `text-mute`, `ease-quiet` and `duration-slow` come straight from this file. No hex values in components.
