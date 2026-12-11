# Unit `cursor-say` — Custom cursor + tooltip + magnetics, speech lines, insights tracker, click sounds

Read `docs/SPEC.md` first (architecture, porting rules, three.js alias table, ownership rules). Bundle line numbers
(`L123`) refer to `reference/assets/script.pretty.js`. Heavy unit: no.

## Owned files (only these may be edited; paths ending in `/` are directories you own entirely and may add files to)

- `src/runtime/chrome/cursor.ts`
- `src/runtime/chrome/say.ts`
- `src/runtime/chrome/insights.ts`
- `src/runtime/chrome/clicker.ts`
- `src/runtime/chrome/cursor/`
- `src/styles/units/cursor-say.css`

Every other file is read-only for this unit. Needed changes elsewhere go in your final report.

## Markup

Created from JS (`.cursor`, `.cursor__ball--big/--small`, `.cursor__ball__style--play/--pause`, `.cursor-tooltip`). Attributes read from the page: `data-tooltip-title`, `data-magnetic` (+ `data-magnetic-pull`, `-reach`, `-field`, `data-magnetic-say="a|b"`), `data-cursor-wrap="none"`, `data-hover-say` (header logo: "Say it: a·pe·kón"), `data-tickle-say` (founder portrait), `data-speed-say` (`#products`), `data-insight`, `data-insight-name`, `[data-orb]`.

Original markup: `reference/pages/*.html`.

## CSS

`.cursor*`, `.cursor-tooltip` (`src/styles/original/04-hero-frame-tools.css`, `08-products.css` L3544+ of the original), `html.surface-cursor-light`; plus the styles `AwkCursor.createCursorStyles()` injects (keep injecting them).

The original rules are already in place (verbatim). Put additions in `src/styles/units/cursor-say.css` only when the
original gets the same result another way (for example a rule the original injects from JS should stay injected from JS).

## What it is

### `chrome/cursor.ts` — AwkCursor (L6315–6985, MIT header at L6316)
A ring that follows the pointer with easing and speed-based stretch (`cursorSpeedScale`, `scaleValDivider`,
`cursorBigScale`), morphs to wrap hovered links/buttons (`shapeTarget`, `Tp`/`Ck`/`Pk` shapes: rect or polygon,
L6380–6400; `pk`, L6343: nothing wraps inside `[data-cursor-wrap="none"]`), shows play/pause glyphs over the hero
(`switchCursorStyle("play"|"pause"|"default")`, driven by `chrome/events`), and carries a tooltip
(`setTooltipText`, `tooltipPlacement`; sizes `dk`/`fk`; Greek accent handling `ck`). Magnetic elements
(`[data-magnetic]`, list refreshed every `xk` ms, `magneticPull`) are pulled toward the pointer. `speak`/`say`
(lines near the cursor, used by `chrome/say`), `breathe`, `wobble`. `holdHover()` / `releaseHover()` /
`syncHover()` freeze hover states during page transitions (called from `scroll/navigation`).
`attachCursorEvents` / `reinitializeCursorEvents(container)` on page enter; `onDomAdded` for late elements.
`isTouchDevice` (L6596): no fine hover pointer or width ≤ 768 → **no custom cursor on mobile**.
Dispatches `awk:pointer-under` (the element under a resting pointer after scroll). Exposes `window.setTooltipText`.
The accessibility panel's "Standard cursor" setting hides it (class on `<html>`; see L55650–55670).

### `chrome/say.ts` (L6986–7190)
Short lines spoken through the cursor: `data-hover-say` on hover (once), `data-tickle-say` when the pointer wiggles
over the element (`tickled`), `data-speed-say` when the visitor scrolls fast through a section (`watchSpeed`,
L7181), on `awk:loop` (the page looped), on `awk:insight`, idle/dizzy lines (`checkIdle`, `dizzy`), `once`/`found`
bookkeeping; reacts to `awk:background-wave`; `.letter-roll` text effect for the line.

### `chrome/insights.ts` (L7970–8344)
"Visitor insights": counts wheel/scroll/pointer/hover/click behaviour and which `[data-insight]` items and
`data-insight-name` sections were looked at (`onWheel`, `onScroll`, `onPointer`, `onOver`, `onClick`, `tick`,
`report`), optional persistence in `localStorage["awk-insights"]` (`remembering`, `setRemember`, `forget`, `save`),
`learning`/`setLearning`. Emits `awk:insight`. The accessibility panel (unit `player-tools`) renders `report()`.

### `chrome/clicker.ts` — AwkClicker (L55046–55262, MIT header)
`/sounds/click.ogg` on click (and hover) of `a, button` through Web Audio; no audio set-up until the first user
activation; silent during page transitions, for 2.5 s after one or after a cut, within 1 s of scrolling, and while
`body.loading` (`RA`, L55097); follows the player's mute state. Uses `barba.hooks.before/after` at module level.

## Desktop vs mobile

Cursor: desktop only (fine pointer). Say lines that depend on hover do not happen on touch; speed-say and loop do.
Click sounds work on touch (`touch device support` in the header comment).

## Interactions

Everything here is interaction: hover every kind of target (nav links, text links with arrows, product canvases,
footer email, magnetic "Let's talk", header email with its tooltip "Let's build something ;)"), fast scroll in
products, wiggle over the founder portrait, idle.

## Exports this unit must keep (from `docs/SYMBOLS.md`)

### `src/runtime/chrome/cursor.ts` — unit `cursor-say` — bundle L6315–6985

AwkCursor: custom cursor, tooltip, magnetic, hover shapes

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `rn` | `AwkCursor` | 6984 | variable | yes | boot, chrome/events, chrome/footerEmail, chrome/player, chrome/say, gl/scene, scroll/navigation |

### `src/runtime/chrome/say.ts` — unit `cursor-say` — bundle L6986–7190

speech-bubble lines: hover-say, tickle-say, speed-say, loop, insight

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `uy` | `AwkSay` | 7190 | variable | yes | boot |

### `src/runtime/chrome/insights.ts` — unit `cursor-say` — bundle L7970–8344

insights tracker (awk-insights storage, data-insight)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Fo` | `AwkInsights` | 8344 | variable | yes | boot, chrome/a11y |

### `src/runtime/chrome/clicker.ts` — unit `cursor-say` — bundle L55046–55262

AwkClicker: click/hover sounds

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `fx` | `AwkClicker` | 55262 | variable | yes | boot |

## What this unit imports from other units

| export | bundle | file | bundle line |
|---|---|---|---|
| `AwkAudioPlayer` | `Yn` | `src/runtime/chrome/player.ts` | 7968 |
| `qsaCached` | `Si` | `src/runtime/core/dom.ts` | 6294 |
| `onDomAdded` | `qf` | `src/runtime/core/dom.ts` | 6311 |
| `matchingWithin` | `qx` | `src/runtime/core/dom.ts` | 6314 |
| `EASE_OUT` | `kn` | `src/runtime/core/ease.ts` | 6177 |

Until the owning unit lands these are stubs (no-ops / harmless values). Read the bundle at the given line to see what
the real one does and code against that.

## Check URLs and reference screenshots

- `/` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#services` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#industries` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#about-content` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/apekon-studio` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)

Home also has `state-*.jpg` (arrival, cursor over the orb, nav hover, accessibility panel, shortcuts list; mobile: menu
open). For hash URLs the page lands on the section after the intro; compare with the frame whose scrollY equals the
section top in `sections.json`.

## Done when

The checklist in `docs/SPEC.md` §10 passes for this unit's behaviour on every check URL, desktop 1440x900 and mobile
390x844, and your report lists: what was ported (bundle ranges), what is still approximate, and every change you need
in a file you do not own.
