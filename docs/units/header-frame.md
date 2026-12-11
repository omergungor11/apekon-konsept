# Unit `header-frame` — Header, nav, menu sheet, wordmark, section indicator, page emblem, surface contrast, copy email, global events

Read `docs/SPEC.md` first (architecture, porting rules, three.js alias table, ownership rules). Bundle line numbers
(`L123`) refer to `reference/assets/script.pretty.js`. Heavy unit: no.

## Owned files (only these may be edited; paths ending in `/` are directories you own entirely and may add files to)

- `src/runtime/chrome/wordmark.ts`
- `src/runtime/chrome/sectionIndicator.ts`
- `src/runtime/chrome/backToTop.ts`
- `src/runtime/chrome/letterRoll.ts`
- `src/runtime/chrome/sheet.ts`
- `src/runtime/chrome/headerNav.ts`
- `src/runtime/chrome/surfaceContrast.ts`
- `src/runtime/chrome/events.ts`
- `src/runtime/chrome/footerEmail.ts`
- `src/components/chrome/Header.tsx`
- `src/components/chrome/FrameBottom.tsx`
- `src/components/chrome/Footer.tsx`
- `src/components/chrome/AwwwardsBadge.tsx`
- `src/styles/units/header-frame.css`

Every other file is read-only for this unit. Needed changes elsewhere go in your final report.

## Markup

`src/components/chrome/Header.tsx` (`header.header`: `.header__logo` with the 6-track wordmark SVG, `nav#site-nav.header__nav` with `.header__nav-list`, `.header__nav-email`, `.header__nav-social`, `.header__actions`: `.header__email[data-copy-email][data-magnetic]`, `.header__menu-toggle`), `FrameBottom.tsx` (`.page-emblem`, `.frame__section`, `.frame__player`, `.page-tools`), `Footer.tsx`, `AwwwardsBadge.tsx` (`#awwwards[data-surface-light][data-cursor-wrap="none"]`).

Original markup: `reference/pages/*.html`.

## CSS

`.frame*`, `.header*`, `html.menu-mode ...`, `.letter-roll*`, `@keyframes header-wordmark-language`, `@keyframes letter-roll`, `.nav-collapsed`, `[data-triangle-button]`, `.page-emblem*`, `.footer*`, `html.surface-top-light`, `html.surface-bottom-light` (`src/styles/original/02-frame-header.css`, `04-hero-frame-tools.css`, `05-footer-canvas-legal.css`, `07-surfaces-menu.css`, `11-nav-tail.css`).

The original rules are already in place (verbatim). Put additions in `src/styles/units/header-frame.css` only when the
original gets the same result another way (for example a rule the original injects from JS should stay injected from JS).

## What it is

- **`chrome/wordmark.ts`** — AwkWordmark (bundle `ql`/`Nf`, L50653–50704). The logo SVG has six letter tracks
  (`.header__wordmark-track`, `--i`), each with three stacked glyphs (Latin, Greek, Latin): `play()` rolls the word
  "apekón" ↔ "απεικόν" (`.is-animating`, `@keyframes header-wordmark-language`), `schedule()` replays at random
  intervals unless reduced motion. Over white surfaces the reference shows the Greek form — verify how/when.
- **`chrome/letterRoll.ts`** (L53637–53692). `[data-letter-roll]` links are split into `.letter-roll__char` >
  `.letter-roll__track` > two `.letter-roll__line` and roll on hover (`.is-rolling` for 600 ms + 35 ms per char).
  `initLetterRolls(root)` (bundle `wA`). Exports `LETTER_ROLL_MS`, `LETTER_ROLL_STAGGER_MS` (used by the loader).
- **`chrome/headerNav.ts`** (bundle `o7`, L56246–56357). Menu mode below 1024px (`html.menu-mode`, set before paint by
  the head script and kept in sync here), the nav folding/compacting while scrolling and over `[data-nav-compact]`
  (the product stage) — `.is-folding`, `.is-rolling`, `--d`, `html.nav-collapsed`, `.header__menu-text` roll.
- **`chrome/sheet.ts`** (bundle `lI`, L54343–54667). `createSheet(element, { color, screenGrid, openSeconds, answer })`
  → `{ open({x, y}), close(), openSeconds, closeSeconds }`: a canvas of triangles that floods outward from a point
  to become the sheet's background, and back. Used for the mobile menu (from `chrome/events`, colour from a graphite
  surface layer or `#121212`), triangle buttons (`chrome/triangleButton`, unit `sections`) and, check, the
  accessibility panel/shortcuts sheets.
- **`chrome/events.ts`** (bundle `y7`, L56582–56844, already read in full while planning). Global listeners:
  pointer → `onPointerMove`/`onPointerRelease` (scene); resize → `onResize`; click on a link to the current page →
  scroll/cut to top; **click on the hero (`[data-orb]`) or the empty footer toggles the music** and shows the mute
  button; cursor style play/pause + tooltip "Click to play" / "Click or press M to play" over those areas;
  **horizontal drag > 50px on the hero = next/previous song**; `#backToTopButton`; **menu toggle** (class
  `header__nav--active`, `header__menu-toggle--active`, body overflow, `lenis.stop()/start()`, sheet open from the
  toggle's centre, `menuMuffle` tween on the player, `.is-current` nav item from the section in view or
  `data-nav-section`, `.is-pressed`, touch-scroll guard inside the nav list); **anchor clicks** in capture phase
  (same-page hash → `cutTo` or `scrollToTarget` with `landingOffset`; other-page hash → `goToPageTarget`; skip
  link focus); load → `ScrollTrigger.refresh()` + `lenis.resize()`. The module-level `Fm`/`FA`/`Om` drag state
  (L56500–56502) belongs here. `isMobileUA` comes from `@/runtime/core/config`.
- **`chrome/sectionIndicator.ts`** — `components/awkSectionIndicator.js` (L50705–50778). `.frame__section` bottom
  left: number + label of the section in view, taken from each section's `.section-label` (`<span>01</span>Point of
  view`) or `data-section-label`, stored as `data-frame-section-label/-number`; text swaps with `createLineSwap`
  (from `sections/services`); `.page-emblem.is-founder` inside `[data-emblem="founder"]` (the emblem becomes the
  founder's signature mark). `initSectionIndicator(root)` (bundle `tx`).
- **`chrome/backToTop.ts`** — AwkBackToTop (L51250–51371, MIT header). The page emblem as "Back to top"
  (`BackToTop()`, also called by the scroll loop), injected styles, show/hide on scroll.
- **`chrome/surfaceContrast.ts`** (L56358–56455). Decides whether the frame (header, bottom row, cursor tooltip) is
  over a light surface: `html.surface-top-light`, `surface-bottom-light`, `surface-cursor-light`, per-item
  `[data-surface-own]`; dark islands `[data-surface-dark], .awk-sheet`; light islands `[data-surface-light]`;
  accounts for the lens bend (`LENS_BEND`) and the reveal edge (`TRIANGLE_REVEAL_EDGE_PX`). `initSurfaceContrast()`
  (bundle `m7`), `initFollowsLink()` (bundle `g7`: `[data-follows-link]` click → the linked element).
- **`chrome/footerEmail.ts`** (L48113–48159). `.footer__email, [data-copy-email]`: click copies `hi@apekon.com`,
  shows `.is-copied` / `.footer__copied` "Copied" for 2600 ms, tooltip text swap, `awk:insight`.
  `setFooterYear()` (bundle `aL`: `.footer__year`), `initCopyEmail()` (bundle `VV`).

## Desktop vs mobile

Desktop ≥1024px: vertical nav list top right, header email button, no menu button. Below 1024px: `html.menu-mode` —
"Menu" button, full-screen nav sheet with large links, email and social links
(`reference/shots/mobile/home/state-menu-open.jpg`). Frame inset 20px (40→20 above 1440px).

## Interactions

Nav hover roll, nav click (cut/scroll to section; from a product page: page transition then land on the section),
menu open/close (toggle, link click, Escape via shortcuts), copy email, page emblem click, hero click/drag for
music, Awwwards badge link.

## Exports this unit must keep (from `docs/SYMBOLS.md`)

### `src/runtime/chrome/footerEmail.ts` — unit `header-frame` — bundle L48113–48159

copy email, footer year

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `aL` | `setFooterYear` | 48145 | function | yes | core/page |
| `VV` | `initCopyEmail` | 48151 | function | yes | boot |

### `src/runtime/chrome/wordmark.ts` — unit `header-frame` — bundle L50653–50704

header wordmark roll (Nf)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Nf` | `AwkWordmark` | 50698 | variable | yes | boot, intro/intro, scroll/navigation |

### `src/runtime/chrome/sectionIndicator.ts` — unit `header-frame` — bundle L50705–50778

awkSectionIndicator.js: frame__section label/number, page-emblem founder state

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `tx` | `initSectionIndicator` | 50746 | function | yes | boot, scroll/navigation |

### `src/runtime/chrome/backToTop.ts` — unit `header-frame` — bundle L51250–51371

AwkBackToTop: page emblem

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `T0` | `AwkBackToTop` | 51371 | variable | yes | boot, scroll/loop |

### `src/runtime/chrome/letterRoll.ts` — unit `header-frame` — bundle L53637–53692

data-letter-roll

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Hv` | `LETTER_ROLL_MS` | 53637 | variable | yes | chrome/headerNav, intro/loader |
| `v1` | `LETTER_ROLL_STAGGER_MS` | 53638 | variable | yes | chrome/headerNav, intro/loader |
| `wA` | `initLetterRolls` | 53678 | function | yes | boot |

### `src/runtime/chrome/sheet.ts` — unit `header-frame` — bundle L54343–54667

lI: triangle-grid sheet opener (menu overlay, panels)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `lI` | `createSheet` | 54360 | function | yes | chrome/events, chrome/triangleButton |

### `src/runtime/chrome/headerNav.ts` — unit `header-frame` — bundle L56246–56357

header nav compact/fold/menu-mode

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `o7` | `initHeaderNav` | 56252 | function | yes | boot |

### `src/runtime/chrome/surfaceContrast.ts` — unit `header-frame` — bundle L56358–56455

frame colours over light/dark surfaces, data-follows-link

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `m7` | `initSurfaceContrast` | 56424 | function | yes | boot |
| `g7` | `initFollowsLink` | 56445 | function | yes | boot |

### `src/runtime/chrome/events.ts` — unit `header-frame` — bundle L56582–56844

y7: orb click/drag music, anchor clicks, menu toggle

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `y7` | `initEventListeners` | 56582 | function | yes | boot |

## What this unit imports from other units

| export | bundle | file | bundle line |
|---|---|---|---|
| `isMobileUA` | `tc` | `src/runtime/boot.ts` | 56456 |
| `x_wr` | `wr` | `src/runtime/boot.ts` | 56496 |
| `x_Fm` | `Fm` | `src/runtime/boot.ts` | 56500 |
| `x_FA` | `FA` | `src/runtime/boot.ts` | 56501 |
| `x_Om` | `Om` | `src/runtime/boot.ts` | 56502 |
| `AwkCursor` | `rn` | `src/runtime/chrome/cursor.ts` | 6984 |
| `shortcutsEnabled` | `hI` | `src/runtime/chrome/shortcuts.ts` | 55986 |
| `AwkVolume` | `ec` | `src/runtime/chrome/volume.ts` | 56245 |
| `onDomAdded` | `qf` | `src/runtime/core/dom.ts` | 6311 |
| `EASE_OUT` | `kn` | `src/runtime/core/ease.ts` | 6177 |
| `lenis` | `Mn` | `src/runtime/core/scroll.ts` | 43864 |
| `deferUntilRevealed` | `wL` | `src/runtime/core/tasks.ts` | 50185 |
| `LENS_BEND` | `Uw` | `src/runtime/gl/lens.ts` | 40275 |
| `onPointerMove` | `BT` | `src/runtime/gl/scene.ts` | 51595 |
| `onPointerRelease` | `zT` | `src/runtime/gl/scene.ts` | 51607 |
| `ORB_TOOLTIP_OFF` | `OL` | `src/runtime/gl/scene.ts` | 51832 |
| `requestDeviceOrientation` | `lx` | `src/runtime/gl/scene.ts` | 51911 |
| `onResize` | `Dq` | `src/runtime/gl/scene.ts` | 53101 |
| `onScroll` | `Ac` | `src/runtime/gl/scene.ts` | 53116 |
| `getRenderer` | `mr` | `src/runtime/gl/scene.ts` | 53251 |
| `getEnvironment` | `Wq` | `src/runtime/gl/scene.ts` | 53384 |
| `stirBackground` | `fA` | `src/runtime/gl/scene.ts` | 53390 |
| `TRIANGLE_REVEAL_EDGE_PX` | `Gy` | `src/runtime/gl/surfaceShader.ts` | 44221 |
| `isSurfaceShaderReady` | `RG` | `src/runtime/gl/surfaceShader.ts` | 44581 |
| `createSurfaceLayer` | `Xw` | `src/runtime/gl/surfaceShader.ts` | 44627 |
| `landingOffset` | `e1` | `src/runtime/scroll/navigation.ts` | 50784 |
| `focusTarget` | `SL` | `src/runtime/scroll/navigation.ts` | 50802 |
| `holdLanding` | `ML` | `src/runtime/scroll/navigation.ts` | 50838 |
| `cutTo` | `Ka` | `src/runtime/scroll/navigation.ts` | 50873 |
| `goToPageTarget` | `pW` | `src/runtime/scroll/navigation.ts` | 50972 |
| `scrollToTarget` | `Cd` | `src/runtime/scroll/scrollTo.ts` | 54298 |
| `createLineSwap` | `nL` | `src/runtime/sections/services.ts` | 45828 |

Until the owning unit lands these are stubs (no-ops / harmless values). Read the bundle at the given line to see what
the real one does and code against that.

## Check URLs and reference screenshots

- `/` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#about` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#services` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#footer` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/tamplo` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/terms-of-use` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)

Home also has `state-*.jpg` (arrival, cursor over the orb, nav hover, accessibility panel, shortcuts list; mobile: menu
open). For hash URLs the page lands on the section after the intro; compare with the frame whose scrollY equals the
section top in `sections.json`.

## Done when

The checklist in `docs/SPEC.md` §10 passes for this unit's behaviour on every check URL, desktop 1440x900 and mobile
390x844, and your report lists: what was ported (bundle ranges), what is still approximate, and every change you need
in a file you do not own.
