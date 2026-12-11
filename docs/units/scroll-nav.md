# Unit `scroll-nav` — Autoscroll ("Take the tour"), scroll button, scroll loop, anchors/cuts, page transitions, router shim

Read `docs/SPEC.md` first (architecture, porting rules, three.js alias table, ownership rules). Bundle line numbers
(`L123`) refer to `reference/assets/script.pretty.js`. Heavy unit: no.

## Owned files (only these may be edited; paths ending in `/` are directories you own entirely and may add files to)

- `src/runtime/scroll/`
- `src/runtime/core/router.ts`
- `src/styles/units/scroll-nav.css`

Every other file is read-only for this unit. Needed changes elsewhere go in your final report.

## Markup

`button.scroll-down-btn` is created from JS after `.frame` (template L54860–54880). Attributes read from the pages: `data-autoscroll-stop="seconds"`, `-ease="cinematic|quart|expo|linear|inOutSine|inOutCubic|inSine|flow|steady"`, `-hold="seconds"`, `-exit="match"`, `-pace="factor"`, `-wait`, `-invite`, `-offset`, `-stop-at` (written by section code), `data-scroll-next`, `data-scroll-position`, `data-scroll-loop`, `data-scroll-loop-next/-prev`, `data-land`, `data-land-screens`, `data-cut`, `data-tour-replay`, `data-focus-target`.

Original markup: `reference/pages/*.html`.

## CSS

`.scroll-down-btn*`, `@keyframes scroll-arrow-cycle` (`src/styles/original/04-hero-frame-tools.css`, `07-surfaces-menu.css`) + the block `$X.addStyles()` injects (L54812–54855, keep injecting); `html:has([data-scroll-loop])`, `.barba-container*`, `[data-focus-target]:focus`.

The original rules are already in place (verbatim). Put additions in `src/styles/units/scroll-nav.css` only when the
original gets the same result another way (for example a rule the original injects from JS should stay injected from JS).

## What it is

### `scroll/autoscroll.ts` (L43978–44209, read in full while planning)
The engine behind "Take the tour". State: running (`Fr`), stopping (`ao`), ramp (`Wr`), pace (`Ed`), position (`ds`),
current leg (`Zn`), hold (`$o`), countdown (`Dv`). Each **stop** is an element with `data-autoscroll-stop`; its value
is the seconds the leg to it takes (default `min(4, 1.3 + 0.6 * distance / vh)`), ±12% random (`IP`). A leg eases
with `data-autoscroll-ease` (table `Uy`; `cinematic` = cubic-bezier(0.5, 0, 0.1, 1) solved numerically by `iG`;
`flow`/`steady` = cubic Hermite `wE` matching entry speed), blended toward linear when `data-autoscroll-exit="match"`
so it leaves at the next leg's speed. After a leg: hold `data-autoscroll-hold` seconds, then the next stop. With no
stop ahead: free run at `0.35 * vh * pace` px/s (pace from the `[data-autoscroll-pace]` section under the viewport
centre, eased), until the page end. `toggle` (`ob`), start with a 3 s countdown (`aG({delay})`, `uG`), stop on any
wheel/touchstart/keydown/pointerdown not on the button (`dG`), listeners (`hG`). `setAutoscrollStopAt(el, y)` /
`setAutoscrollStopAtRaw(el, y)` let section code pin a stop to a computed scroll position.
Also here: `scrollFlow` (bundle `Wn`, a spring following scroll velocity, read by the scene's bend and the surface
shaders through `getScrollFlow()`), `EDGE_ARC_SPAN`.

### `scroll/scrollButton.ts` (L54802–55045)
Bottom-centre button: an arrow that cycles, or play/pause glyph + rolling words. States: default "Scroll for me"
(tooltip), `.is-inviting` "Take the tour" (on `[data-autoscroll-invite]`, i.e. the home hero), `.is-autoscrolling`
(pause glyph, "Stop"), `.is-counting` "Starting in 3…", `.is-replay` at the page end "Take the tour again"
(`replay()`: cut to top, then start with the countdown), `.is-leaving`. Click behaviour (`activate`, L54880–54960):
while not touring, a click scrolls to the **next section** (`data-scroll-next`, `data-scroll-position="middle"`,
`scrollToTarget`) or starts the tour, depending on where the page is — read it. It is a triangle button
(`data-triangle-button`, `data-triangle-glint`), calls `initTriangleButtons(parent)`. `window.awkScrollButton`.

### `scroll/scrollTo.ts` (L54295–54342)
`scrollToTarget({ target, options: { offset, duration, position, onComplete }, isMobile, lenis, scrollBehavior })`.

### `scroll/loop.ts` (L51372–51521, read in full while planning)
On `[data-scroll-loop]` pages, at the very bottom (or top) further wheel pushes accumulate (`push`, decaying after
450 ms with a 0.35 s time constant); at 500 units the page **loops**: on home, bottom → cut to top (and top → bottom);
on product pages → `barba.go(data-scroll-loop-next|prev)`. Touch: a drag of 40% of the viewport height. Keys:
PageDown/End/ArrowDown/Space at the bottom, PageUp/Home/ArrowUp at the top. `loopBottomProgress()` /
`loopTopProgress()` (0..1) feed the scene (the light "bleeds" up / the orb sinks as you push). Emits `awk:loop`.
Uses `guardWheel()` from `core/scroll` to swallow the gesture's inertia after the jump.

### `scroll/navigation.ts` (L50779–51249, read in full while planning)
`landingOffset(target)` (bundle `e1`: `[data-land]` sticky stages), `jumpToTarget`, `holdLanding` (keeps the target
in place for 1.5 s while late layout shifts settle), `focusTarget`, `cutTo(target | y, { always })` (bundle `Ka`:
jumps longer than 2 viewports fade the page out 0.35 s, shrink the orb, jump, fade in 0.7 s, chrome leaves/enters;
audio dips; `awk:cut-landed`), chrome leave/enter choreography (`EL`, `sx`: header items stagger -10px, bottom items
+10px), `goToPageTarget(path, hash)`, and `initNavigation()` (bundle `vW`): `beforeLeave` / `beforeEnter` /
`afterEnter` hooks and the `page` transition (leave: container fades up -40px in 0.35 s, footer emblem leaves, orb
shrinks 0.6 s; enter: container fades in, surfaces rise 120px over 1.2 s, orb regrows 1.3 s on pages with
`[data-orb]`, player volume/tone per page), scroll memory per path for back/forward, queued navigation while a
transition runs. `setAfterEnter(fn)` (bundle `gW`).

### `core/router.ts` — the Barba replacement (foundation version exists; you own it now)
Read its header. It already runs the hook sequence around `window.__awkNext.push()` and waits for the `awk:route`
event that `RuntimeProvider` fires. Make it solid: rapid clicks, a navigation to the current path, hash targets,
back/forward (popstate arrives after Next has swapped the page — make the result look like the original as far as
possible and document the gap), the old container being removed by React (the original hides it and Barba removes
it — callers hold references such as `s.from` in the loop), `next.html === ""`, timeouts. `RuntimeProvider.tsx` is
shared: report changes you need there.

## Desktop vs mobile

`isMobile` only changes `scrollToTarget`'s behaviour (check `kX`/`EA`). Loop by touch drag on mobile. The button sits
at `bottom: 1.2rem`; check it against the mobile frame row.

## Interactions

Button click/tap/hover (tooltip, triangle glint), tour with countdown and stop-on-input, loop by wheel/touch/keys,
nav anchors (short scroll vs cut), page links, back/forward, deep link with hash.

## Exports this unit must keep (from `docs/SYMBOLS.md`)

### `src/runtime/scroll/autoscroll.ts` — unit `scroll-nav` — bundle L43978–44209

autoscroll engine: stops, pace, ease, hold, wait/invite

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Mh` | `setAutoscrollStopAt` | 44077 | function | yes | sections/aboutFounder, sections/industries, sections/productStack, sections/services |
| `FP` | `setAutoscrollStopAtRaw` | 44085 | function | yes | gl/scene, sections/aboutFounder |
| `Fv` | `stopAutoscroll` | 44137 | function | yes | boot |
| `UP` | `EDGE_ARC_SPAN` | 44191 | variable | yes | gl/scene, gl/surfaceShader |
| `Wn` | `scrollFlow` | 44193 | variable | yes | gl/surfaceShader |
| `vG` | `getScrollFlow` | 44207 | function | yes | gl/scene |

### `src/runtime/scroll/navigation.ts` — unit `scroll-nav` — bundle L50779–51249

anchor landing, cut jumps (Ka), page transitions (vW), chrome leave/enter

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `e1` | `landingOffset` | 50784 | function | yes | chrome/events |
| `SL` | `focusTarget` | 50802 | function | yes | chrome/events |
| `t1` | `jumpToTarget` | 50815 | function | yes | intro/intro |
| `ML` | `holdLanding` | 50838 | function | yes | chrome/events |
| `Ka` | `cutTo` | 50873 | function | yes | chrome/backToTop, chrome/events, scroll/loop, scroll/scrollButton |
| `pW` | `goToPageTarget` | 50972 | function | yes | chrome/events |
| `gW` | `setAfterEnter` | 51023 | function | yes | boot |
| `vW` | `initNavigation` | 51026 | function | yes | boot |

### `src/runtime/scroll/loop.ts` — unit `scroll-nav` — bundle L51372–51521

scroll loop at page end/top (data-scroll-loop)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `AW` | `loopBottomProgress` | 51492 | function | yes | gl/scene |
| `RW` | `loopTopProgress` | 51495 | function | yes | gl/scene |
| `PW` | `initScrollLoop` | 51507 | function | yes | boot |

### `src/runtime/scroll/scrollTo.ts` — unit `scroll-nav` — bundle L54295–54342

Cd scrollTo helper

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Cd` | `scrollToTarget` | 54298 | function | yes | chrome/events, scroll/scrollButton |

### `src/runtime/scroll/scrollButton.ts` — unit `scroll-nav` — bundle L54802–55045

scroll-down / autoscroll button ($X, KX)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `KX` | `createScrollButton` | 55043 | function | yes | boot |

## What this unit imports from other units

| export | bundle | file | bundle line |
|---|---|---|---|
| `AwkBackToTop` | `T0` | `src/runtime/chrome/backToTop.ts` | 51371 |
| `AwkCursor` | `rn` | `src/runtime/chrome/cursor.ts` | 6984 |
| `AwkAudioPlayer` | `Yn` | `src/runtime/chrome/player.ts` | 7968 |
| `initSectionIndicator` | `tx` | `src/runtime/chrome/sectionIndicator.ts` | 50746 |
| `initTriangleButtons` | `dx` | `src/runtime/chrome/triangleButton.ts` | 54799 |
| `AwkWordmark` | `Nf` | `src/runtime/chrome/wordmark.ts` | 50698 |
| `EASE_OUT` | `kn` | `src/runtime/core/ease.ts` | 6177 |
| `EASE_IN` | `ch` | `src/runtime/core/ease.ts` | 6178 |
| `CSS_EASE_OUT` | `ry` | `src/runtime/core/ease.ts` | 6180 |
| `CSS_EASE_IN` | `iC` | `src/runtime/core/ease.ts` | 6181 |
| `initPage` | `pL` | `src/runtime/core/page.ts` | 48530 |
| `guardWheel` | `RP` | `src/runtime/core/scroll.ts` | 43851 |
| `scrollShiftOf` | `hl` | `src/runtime/core/scroll.ts` | 43938 |
| `getOrb` | `Au` | `src/runtime/gl/scene.ts` | 53282 |
| `shrinkOrb` | `eI` | `src/runtime/gl/scene.ts` | 53322 |
| `finishOrbShrink` | `dA` | `src/runtime/gl/scene.ts` | 53338 |
| `holdBackgroundWave` | `tI` | `src/runtime/gl/scene.ts` | 53416 |
| `growOrb` | `p1` | `src/runtime/gl/scene.ts` | 53421 |
| `cancelOrbGrow` | `m1` | `src/runtime/gl/scene.ts` | 53505 |
| `fadeOrbIn` | `sX` | `src/runtime/gl/scene.ts` | 53509 |
| `holdBackgroundScroll` | `aX` | `src/runtime/gl/scene.ts` | 53561 |
| `releaseBackgroundScroll` | `yA` | `src/runtime/gl/scene.ts` | 53564 |
| `rebaseBackgroundScroll` | `rI` | `src/runtime/gl/scene.ts` | 53567 |
| `resetOrb` | `lX` | `src/runtime/gl/scene.ts` | 53570 |
| `holdScrollVolume` | `Ru` | `src/runtime/gl/scene.ts` | 53574 |
| `releaseScrollVolume` | `Cu` | `src/runtime/gl/scene.ts` | 53577 |
| `isScrollVolumeHeld` | `cX` | `src/runtime/gl/scene.ts` | 53580 |
| `playHeroArrive` | `Yw` | `src/runtime/sections/reveal.ts` | 44921 |
| `resetSectionReveal` | `t9` | `src/runtime/sections/reveal.ts` | 45181 |
| `settleRevealsAbove` | `n9` | `src/runtime/sections/reveal.ts` | 45186 |
| `releaseChromeText` | `NV` | `src/runtime/visuals/chromeText.ts` | 48103 |
| `AwkFooterEmblem` | `S0` | `src/runtime/visuals/footerEmblem.ts` | 50652 |
| `releaseFounderPortrait` | `yV` | `src/runtime/visuals/founderPortrait.ts` | 47752 |
| `releaseVisuals` | `lV` | `src/runtime/visuals/productVisuals.ts` | 47112 |

Until the owning unit lands these are stubs (no-ops / harmless values). Read the bundle at the given line to see what
the real one does and code against that.

## Check URLs and reference screenshots

- `/` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#services` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#products` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#footer` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/apekon-studio` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/writerspec` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)

Home also has `state-*.jpg` (arrival, cursor over the orb, nav hover, accessibility panel, shortcuts list; mobile: menu
open). For hash URLs the page lands on the section after the intro; compare with the frame whose scrollY equals the
section top in `sections.json`.

## Done when

The checklist in `docs/SPEC.md` §10 passes for this unit's behaviour on every check URL, desktop 1440x900 and mobile
390x844, and your report lists: what was ported (bundle ranges), what is still approximate, and every change you need
in a file you do not own.
