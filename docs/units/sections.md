# Unit `sections` — Section behaviour: reveals, hero, statement scene, about, services, products stack, industries, founder name, triangle buttons; all page markup

Read `docs/SPEC.md` first (architecture, porting rules, three.js alias table, ownership rules). Bundle line numbers
(`L123`) refer to `reference/assets/script.pretty.js`. Heavy unit: no.

## Owned files (only these may be edited; paths ending in `/` are directories you own entirely and may add files to)

- `src/runtime/sections/`
- `src/runtime/chrome/triangleButton.ts`
- `src/components/home/`
- `src/components/studio/`
- `src/components/tamplo/`
- `src/components/writerspec/`
- `src/components/legal/`
- `src/styles/units/sections.css`

Every other file is read-only for this unit. Needed changes elsewhere go in your final report.

## Markup

All of `src/components/{home,studio,tamplo,writerspec,legal}/*.tsx` — generated 1:1 from `reference/pages/*.html` by a converter. **First job: diff each rendered page against its reference HTML** (tag order, classes, attributes, text, whitespace between inline elements: `{" "}` was kept inside p/h*/a/span/li and dropped between block children) and fix any drift.

Original markup: `reference/pages/*.html`.

## CSS

`.hero*`, `.studio-hero`, `.studio-description*`, `.home-section*`, `.section-label`, `.text-link*`, `.services*`, `.service*`, `.home-contact*`, `.studio-*`, `.feature*`, `.tamplo-*`, `.home-products`, `.products__intro`, `.product-stack`, `.product-stage`, `.product-panel*`, `.home-about`, `.about__*`, `.about-steps*`, `.about-step*`, `.home-industries`, `.founder__*` (name/story), `.scroll-word`, `.mask-word*`, `.triangle-face`, `.triangle-cover`, `.privacy-policy*`, `.subpage-content`, `.pre-footer-spacer*`, `@keyframes scroll-tail/scroll-buffer`, `@supports (animation-timeline: view())` (files `04`–`11` in `src/styles/original/`).

The original rules are already in place (verbatim). Put additions in `src/styles/units/sections.css` only when the
original gets the same result another way (for example a rule the original injects from JS should stay injected from JS).

## What it is

### `sections/reveal.ts` — `utils/awkAnimations.js` (L44841–45237)
- `isReducedMotion()`, `clamp01`, tween presets (`kG`, `DG`, `TEXT_HIDDEN`, `TEXT_SHOWN`, staggers L44843–44856).
- `Lf` (L44857): splits text into `.mask-word > .mask-word__inner` words (keeps inline elements and nbsp).
- `playHeroArrive(container)` (bundle `Yw`, L44921): `.hero__title` (or `h1`) words rise out of their masks,
  `.hero__location` fades; fires `awk:play` on `[data-play="arrive"]`; returns the gsap timeline (callers add
  `.delay()`).
- The reveal system (`initReveals(root)`, bundle `i9`, L45203; `ZG`, L44991–45139 builds one section's reveal):
  for every `.home-section, .footer` — headings (`.home-section__heading:not([data-reveal="none"])`,
  `[data-reveal="mask"]`) by masked words; `[data-reveal="image"]`; fades (`.section-label`, `.text-link`,
  `.home-section__copy > p`, `[data-reveal="fade"]`); rows (`[data-reveal="row"]`, `--row`); groups
  (`[data-reveal="group"]`); triangles (`[data-reveal="triangles"]` → the element's `_awkTriangleReveal`).
  Sections reveal when their top passes 95% of the viewport (`YG`), reset when fully off screen (`QG`:
  `dataset.reveal = "reset"`), `data-revealing`, `_awkReveal`, `_awkFinishReveal`, `_awkSettleRows`, `_awkRevealHold`,
  `data-reveal-line` on the footer. `resetSectionReveal(el)` (`t9`), `settleRevealsAbove(y)` (`n9`) for cuts.
- `initParallax()` (bundle `s9`; `[data-parallax]`).
- (`[data-reveal="text"]` on the legal pages is handled in `core/page.ts`, shared.)

### `sections/statement.ts` (L51522–51589, read in full while planning)
The only two ScrollTriggers of the site. `.studio-description`: pinned for 2.55 viewports (2.8 below 900px), the
sentence fades/blurs in after a pause (0.4), holds, fades out (blur 10px → 0 → 10px), autoscroll stop placed at the
moment it is fully in; `filter: invert(1)` in CSS makes the section a negative of the background.
`.pre-footer-spacer`: pinned for one viewport. `getStatementProgress()` (bundle `LW`) is read by the scene.

### `sections/aboutFounder.ts` (L45576–45675)
`QP` (L45576–45652): `.home-about` (`.about__pin`: `--p`, `--np`, `--lit` — the paragraph lights up word by word:
`.scroll-word`, see `x9` in industries region L45554) and `.founder__stage` (`.founder__pin`, `.founder__portrait`,
`.founder__name`: `--p`, `--reveal-from/--reveal-to`), orb-reveal bookkeeping (`data-orb-reveal`), autoscroll stops
set to computed positions (`setAutoscrollStopAt*`). `w9`: splits `.founder__first/.founder__last` into
`.founder__char` (`--i`, `data-split`). `initAboutFounder()` (bundle `S9`).

### `sections/services.ts` (L45676–45885)
`.services`: the row nearest the reading line is `.is-active`; the big counter `.services__digits` slides to its
number (`--pos`), `.services__ticks span` mark it; each `.service__body` is wrapped in a `.service__fold` that opens
(`--fold-h`, `--open`), hover "peek" on fine pointers (`A9`); `.services__aside` enter (`--enter`).
`createLineSwap(root, [elements])` (bundle `nL`, L45828–45885) → `{ update(key, visible, apply, …), destroy() }`:
the shared "text rolls out, changes, rolls in" helper used by the frame's section label and the player.
Also used on the product pages (4 rows) — same code.

### `sections/productStack.ts` (L45238–45452)
`.product-stack > .product-stage > .product-panel × 3`: cards stacked and sticky; scrolling moves through them
(`--i`, `--cards`, `--card-at`, `--depth`, `--arrive`, `.is-screen`, `.is-ready`), the head row
(`.product-panel__name/__status` wrapped in `…-line` spans) and text rows animate (`--row`), focus stops
(`[data-focus-stop]`: keyboard focus scrolls the card into place, `initFocusStops`, bundle `g9`), `ub = "4rem"`.
Works with `matrixOf` (scene) and the surfaces (`createSurfaceLayer`, `createPageSurface`). `updateProductStack()`
(bundle `sf`) is called from `updateFrame` on every scroll.

### `sections/industries.ts` (L45453–45575)
`.about-steps` pinned (`.about-steps__pin`), `.about-steps__track` of `.about-step`s moving with scroll (`--p`,
`--i`, `--k`), the active one `.is-active`, `.is-seen`, `.is-instant`; counter `.about-steps__counter` built from JS
(`.about-steps__digits`, `.about-steps__total`, `.about-steps__current`); client names wrapped per line
(`.about-step__client-line`); rail `.about-steps__rail span`; last step is the CTA ("Don't see your industry? Let's
talk.", magnetic, triangles).

### `chrome/triangleButton.ts` (L54668–54801)
`[data-triangle-button]`: the element's background is a small triangle sheet (`createSheet` from `chrome/sheet`,
unit `header-frame`) that floods in on hover/reveal (`_awkTriangleReveal`, `_awkTriangleSettle`,
`data-triangle-hidden`, `data-triangle-ready`, `.triangle-face`, `.triangle-cover`, `data-triangle-glint`), with
masked words. `initTriangleButtons(root)` (bundle `dx`).

## Desktop vs mobile

The main switch is 900px (pins, stack and steps change layout; several effects are CSS scroll-driven below 900px:
`@supports (animation-timeline: view())`, `@keyframes scroll-tail/scroll-buffer`) plus `hover: hover` peeks. The
hero copy drifts on narrow screens (in `core/page.ts`). Compare the whole scroll sequence on both devices.

## Interactions

Hover on service rows, text links (arrow), triangle buttons, industry steps; keyboard focus through products and
steps; scroll scrubbing everywhere.

## Product and legal pages

They reuse the same code (`.services` on studio/writerspec, `.feature-list` rows, `.home-contact`,
`[data-reveal]`, `.studio-next`). After the home sections work, walk `/apekon-studio`, `/tamplo`, `/writerspec`,
`/privacy-policy`, `/terms-of-use` at both sizes against `reference/shots/<device>/<page>/`.

## Exports this unit must keep (from `docs/SYMBOLS.md`)

### `src/runtime/sections/reveal.ts` — unit `sections` — bundle L44841–45237

awkAnimations.js: reduce-motion flags, mask words, reveal system, parallax

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `cn` | `isReducedMotion` | 44841 | variable | yes | intro/loader, sections/aboutFounder, sections/industries, sections/productStack, sections/services, visuals/chromeText, visuals/founderPortrait, visuals/productVisuals |
| `Ds` | `clamp01` | 44842 | variable | yes | intro/loader, sections/aboutFounder, sections/industries, sections/productStack |
| `XP` | `TEXT_HIDDEN` | 44850 | variable | yes | core/page |
| `UG` | `TEXT_SHOWN` | 44851 | variable | yes | core/page |
| `BG` | `TEXT_STAGGER` | 44852 | variable | yes | core/page |
| `GG` | `FRAME_SCROLL_SCREENS` | 44855 | variable | yes | core/page |
| `Yw` | `playHeroArrive` | 44921 | function | yes | intro/intro, scroll/navigation |
| `t9` | `resetSectionReveal` | 45181 | function | yes | scroll/navigation |
| `n9` | `settleRevealsAbove` | 45186 | function | yes | scroll/navigation |
| `i9` | `initReveals` | 45203 | function | yes | core/page |
| `s9` | `initParallax` | 45230 | function | yes | core/page |

### `src/runtime/sections/productStack.ts` — unit `sections` — bundle L45238–45452

home products stack/stage cards

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `sf` | `updateProductStack` | 45351 | function | yes | core/page |
| `g9` | `initFocusStops` | 45412 | function | yes | core/page |
| `v9` | `initProductStack` | 45434 | function | yes | core/page |

### `src/runtime/sections/industries.ts` — unit `sections` — bundle L45453–45575

about-steps (industries) pin + counter, scroll-word

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `y9` | `initIndustries` | 45546 | function | yes | core/page |

### `src/runtime/sections/aboutFounder.ts` — unit `sections` — bundle L45576–45675

about pin / founder stage scroll progress, founder name split

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `S9` | `initAboutFounder` | 45668 | function | yes | core/page |

### `src/runtime/sections/services.ts` — unit `sections` — bundle L45676–45885

services list: active row, folds, counter, ticks

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `P9` | `initServices` | 45810 | function | yes | core/page |
| `nL` | `createLineSwap` | 45828 | function | yes | chrome/sectionIndicator, core/page |

### `src/runtime/sections/statement.ts` — unit `sections` — bundle L51522–51589

studio-description + pre-footer-spacer scroll scenes (FT)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `CL` | `STATEMENT_BLUR_PX` | 51524 | variable | yes | gl/scene |
| `LW` | `getStatementProgress` | 51527 | function | yes | gl/scene |
| `FT` | `initStatementScenes` | 51530 | function | yes | boot |

### `src/runtime/chrome/triangleButton.ts` — unit `sections` — bundle L54668–54801

data-triangle-button reveal/hover

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `dx` | `initTriangleButtons` | 54799 | function | yes | boot, scroll/scrollButton |

## What this unit imports from other units

| export | bundle | file | bundle line |
|---|---|---|---|
| `createSheet` | `lI` | `src/runtime/chrome/sheet.ts` | 54360 |
| `qsaCached` | `Si` | `src/runtime/core/dom.ts` | 6294 |
| `EASE_OUT` | `kn` | `src/runtime/core/ease.ts` | 6177 |
| `EASE_IN` | `ch` | `src/runtime/core/ease.ts` | 6178 |
| `scrollShiftOf` | `hl` | `src/runtime/core/scroll.ts` | 43938 |
| `scrollShiftAt` | `ZH` | `src/runtime/core/scroll.ts` | 43947 |
| `matrixOf` | `zf` | `src/runtime/gl/scene.ts` | 52880 |
| `createSurfaceLayer` | `Xw` | `src/runtime/gl/surfaceShader.ts` | 44627 |
| `createPageSurface` | `qP` | `src/runtime/gl/surfaceShader.ts` | 44691 |
| `setAutoscrollStopAt` | `Mh` | `src/runtime/scroll/autoscroll.ts` | 44077 |
| `setAutoscrollStopAtRaw` | `FP` | `src/runtime/scroll/autoscroll.ts` | 44085 |

Until the owning unit lands these are stubs (no-ops / harmless values). Read the bundle at the given line to see what
the real one does and code against that.

## Check URLs and reference screenshots

- `/` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#about` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#services` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#products` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#industries` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#about-content` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/apekon-studio` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/tamplo` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/writerspec` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/privacy-policy` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/terms-of-use` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)

Home also has `state-*.jpg` (arrival, cursor over the orb, nav hover, accessibility panel, shortcuts list; mobile: menu
open). For hash URLs the page lands on the section after the intro; compare with the frame whose scrollY equals the
section top in `sections.json`.

## Done when

The checklist in `docs/SPEC.md` §10 passes for this unit's behaviour on every check URL, desktop 1440x900 and mobile
390x844, and your report lists: what was ported (bundle ranges), what is still approximate, and every change you need
in a file you do not own.
