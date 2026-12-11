# SYMBOLS — bundle name → runtime export

Generated from a scope analysis of `reference/assets/script.pretty.js` (the prettified original bundle; line numbers below refer to it).
Every top-level bundle symbol that is read from another module is listed. **Cross-unit = yes** rows are a contract: the export name and file must not change.
Unit-internal rows (cross-unit = no) are suggestions; the owning unit may restructure them.


## `src/runtime/boot.ts` — unit `foundation` — bundle L56456–56581

config (af), boot order (b7)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `tc` | `isMobileUA` | 56456 | variable | yes | chrome/events |
| `wr` | `x_wr` | 56496 | variable | yes | chrome/events |
| `Fm` | `x_Fm` | 56500 | variable | yes | chrome/events |
| `FA` | `x_FA` | 56501 | variable | yes | chrome/events |
| `Om` | `x_Om` | 56502 | variable | yes | chrome/events |

## `src/runtime/chrome/a11y.ts` — unit `player-tools` — bundle L55371–55964

AwkAccessibilityWidget

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `U0` | `AwkAccessibilityWidget` | 55964 | variable | yes | boot, chrome/shortcuts |

## `src/runtime/chrome/backToTop.ts` — unit `header-frame` — bundle L51250–51371

AwkBackToTop: page emblem

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `T0` | `AwkBackToTop` | 51371 | variable | yes | boot, scroll/loop |

## `src/runtime/chrome/clicker.ts` — unit `cursor-say` — bundle L55046–55262

AwkClicker: click/hover sounds

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `fx` | `AwkClicker` | 55262 | variable | yes | boot |

## `src/runtime/chrome/cursor.ts` — unit `cursor-say` — bundle L6315–6985

AwkCursor: custom cursor, tooltip, magnetic, hover shapes

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `rn` | `AwkCursor` | 6984 | variable | yes | boot, chrome/events, chrome/footerEmail, chrome/player, chrome/say, gl/scene, scroll/navigation |

## `src/runtime/chrome/events.ts` — unit `header-frame` — bundle L56582–56844

y7: orb click/drag music, anchor clicks, menu toggle

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `y7` | `initEventListeners` | 56582 | function | yes | boot |

## `src/runtime/chrome/footerEmail.ts` — unit `header-frame` — bundle L48113–48159

copy email, footer year

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `aL` | `setFooterYear` | 48145 | function | yes | core/page |
| `VV` | `initCopyEmail` | 48151 | function | yes | boot |

## `src/runtime/chrome/headerNav.ts` — unit `header-frame` — bundle L56246–56357

header nav compact/fold/menu-mode

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `o7` | `initHeaderNav` | 56252 | function | yes | boot |

## `src/runtime/chrome/insights.ts` — unit `cursor-say` — bundle L7970–8344

insights tracker (awk-insights storage, data-insight)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Fo` | `AwkInsights` | 8344 | variable | yes | boot, chrome/a11y |

## `src/runtime/chrome/letterRoll.ts` — unit `header-frame` — bundle L53637–53692

data-letter-roll

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Hv` | `LETTER_ROLL_MS` | 53637 | variable | yes | chrome/headerNav, intro/loader |
| `v1` | `LETTER_ROLL_STAGGER_MS` | 53638 | variable | yes | chrome/headerNav, intro/loader |
| `wA` | `initLetterRolls` | 53678 | function | yes | boot |

## `src/runtime/chrome/player.ts` — unit `player-tools` — bundle L7191–7969

AwkAudioPlayer: music player, ticker, playlist, mic/upload, analyser

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Yn` | `AwkAudioPlayer` | 7968 | variable | yes | boot, chrome/clicker, chrome/insights, chrome/shortcuts, chrome/volume, gl/scene, scroll/navigation, scroll/scrollButton |

## `src/runtime/chrome/say.ts` — unit `cursor-say` — bundle L6986–7190

speech-bubble lines: hover-say, tickle-say, speed-say, loop, insight

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `uy` | `AwkSay` | 7190 | variable | yes | boot |

## `src/runtime/chrome/sectionIndicator.ts` — unit `header-frame` — bundle L50705–50778

awkSectionIndicator.js: frame__section label/number, page-emblem founder state

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `tx` | `initSectionIndicator` | 50746 | function | yes | boot, scroll/navigation |

## `src/runtime/chrome/sheet.ts` — unit `header-frame` — bundle L54343–54667

lI: triangle-grid sheet opener (menu overlay, panels)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `lI` | `createSheet` | 54360 | function | yes | chrome/events, chrome/triangleButton |

## `src/runtime/chrome/shortcuts.ts` — unit `player-tools` — bundle L55965–56125

AwkShortcuts

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `hI` | `shortcutsEnabled` | 55986 | function | yes | chrome/events |
| `B0` | `AwkShortcuts` | 56125 | variable | yes | boot |

## `src/runtime/chrome/surfaceContrast.ts` — unit `header-frame` — bundle L56358–56455

frame colours over light/dark surfaces, data-follows-link

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `m7` | `initSurfaceContrast` | 56424 | function | yes | boot |
| `g7` | `initFollowsLink` | 56445 | function | yes | boot |

## `src/runtime/chrome/triangleButton.ts` — unit `sections` — bundle L54668–54801

data-triangle-button reveal/hover

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `dx` | `initTriangleButtons` | 54799 | function | yes | boot, scroll/scrollButton |

## `src/runtime/chrome/volume.ts` — unit `player-tools` — bundle L56126–56245

AwkVolume

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `ec` | `AwkVolume` | 56245 | variable | yes | boot, chrome/events |

## `src/runtime/chrome/wordmark.ts` — unit `header-frame` — bundle L50653–50704

header wordmark roll (Nf)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Nf` | `AwkWordmark` | 50698 | variable | yes | boot, intro/intro, scroll/navigation |

## `src/runtime/core/dom.ts` — unit `foundation` — bundle L6265–6314

cached querySelectorAll (Si), mutation watcher (qf), qx

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Si` | `qsaCached` | 6294 | function | yes | chrome/say, core/page, core/scroll, gl/scene, sections/aboutFounder, sections/industries, sections/productStack, sections/reveal, sections/services |
| `qf` | `onDomAdded` | 6311 | function | yes | chrome/a11y, chrome/clicker, chrome/cursor, chrome/surfaceContrast, visuals/footerEmblem |
| `qx` | `matchingWithin` | 6314 | variable | yes | chrome/a11y, chrome/clicker, chrome/cursor |

## `src/runtime/core/ease.ts` — unit `foundation` — bundle L6177–6181

eases

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `kn` | `EASE_OUT` | 6177 | variable | yes | chrome/cursor, chrome/events, gl/scene, intro/intro, scroll/navigation, sections/reveal |
| `ch` | `EASE_IN` | 6178 | variable | yes | scroll/navigation, sections/reveal |
| `ok` | `EASE_IN_OUT` | 6179 | variable | yes | intro/intro |
| `ry` | `CSS_EASE_OUT` | 6180 | variable | yes | intro/loader, scroll/scrollButton |
| `iC` | `CSS_EASE_IN` | 6181 | variable | yes | scroll/scrollButton, visuals/footerEmblem |

## `src/runtime/core/page.ts` — unit `foundation` — bundle L48442–48567

page lifecycle: initPage (pL), frame inset + hero scroll (Zw), reveal=text observer, player motion sync

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Zw` | `updateFrame` | 48496 | function | yes | chrome/volume, gl/scene |
| `pL` | `initPage` | 48530 | function | yes | boot, scroll/navigation |

## `src/runtime/core/scroll.ts` — unit `foundation` — bundle L43843–43977

Lenis instance (Mn), scroll buffer/tail (PP, hl, ZH, QH)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `RP` | `guardWheel` | 43851 | function | yes | scroll/loop |
| `Mn` | `lenis` | 43864 | variable | yes | boot, chrome/events, gl/scene |
| `hl` | `scrollShiftOf` | 43938 | function | yes | scroll/autoscroll, scroll/navigation, sections/aboutFounder |
| `ZH` | `scrollShiftAt` | 43947 | function | yes | sections/aboutFounder |
| `QH` | `initScrollBuffers` | 43970 | function | no | boot |

## `src/runtime/core/tasks.ts` — unit `foundation` — bundle L50183–50200

tasks deferred until the page is revealed (wL, k6)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `wL` | `deferUntilRevealed` | 50185 | function | yes | chrome/events, visuals/footerEmblem |
| `k6` | `flushDeferredTasks` | 50192 | function | yes | intro/loader |

## `src/runtime/gl/backgroundWaves.ts` — unit `gl-surfaces` — bundle L42735–43099

awkShaderBackground.js: fullscreen background shader + waves

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `bc` | `WAVE_SPEED` | 42740 | variable | yes | gl/scene |
| `eg` | `BACKGROUND_SHADER_PATCHES` | 42766 | variable | yes | gl/scene, gl/surfaceShader |
| `EH` | `POST_FRAGMENT` | 42815 | variable | yes | gl/scene |
| `tl` | `FULLSCREEN_VERTEX` | 42817 | variable | yes | gl/scene |
| `TH` | `POST_DEBUG` | 42818 | variable | yes | gl/scene |
| `DH` | `createShaderBackground` | 42830 | function | yes | gl/scene |

## `src/runtime/gl/bendCopy.ts` — unit `gl-surfaces` — bundle L48160–48441

awkBendCopy.js: text copies drawn on bent sheets

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `e6` | `initBendCopies` | 48427 | function | yes | core/page |

## `src/runtime/gl/lens.ts` — unit `gl-scene` — bundle L40275–40340

lens bend/edge blur GLSL chunks + frozen clock (fP)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Uw` | `LENS_BEND` | 40275 | variable | yes | chrome/surfaceContrast |
| `kv` | `LENS_BEND_GLSL` | 40280 | variable | yes | gl/scene, intro/loader |
| `Bw` | `LENS_EDGE_BLUR_GLSL` | 40297 | variable | yes | gl/scene, intro/loader |
| `fP` | `sceneSeconds` | 40336 | function | yes | gl/scene, intro/loader |

## `src/runtime/gl/scene.ts` — unit `gl-scene` — bundle L51590–53583

awkThreeScene.js: renderer, orb, env, particles, orb reveal, bend, onScroll (Ac)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `BT` | `onPointerMove` | 51595 | function | yes | chrome/events |
| `zT` | `onPointerRelease` | 51607 | function | yes | chrome/events |
| `kW` | `setSceneConfig` | 51635 | function | yes | boot |
| `OL` | `ORB_TOOLTIP_OFF` | 51832 | variable | yes | chrome/events |
| `zs` | `viewport` | 51848 | variable | yes | boot |
| `lx` | `requestDeviceOrientation` | 51911 | function | yes | chrome/events |
| `lq` | `initSceneLoading` | 51937 | function | yes | boot |
| `cq` | `initScene` | 51946 | function | yes | boot |
| `VL` | `precompile` | 52785 | function | yes | visuals/chromeText, visuals/footerEmblem |
| `WL` | `onFrame` | 52795 | function | yes | visuals/chromeText, visuals/footerEmblem |
| `ap` | `addPageObject` | 52798 | function | yes | gl/bendCopy, gl/surfaceShader, visuals/founderPortrait, visuals/productVisuals |
| `r1` | `PAGE_BEND_VERTEX` | 52815 | variable | yes | gl/bendCopy, gl/surfaceShader, visuals/productVisuals |
| `o1` | `pageBendGeometry` | 52819 | variable | yes | gl/bendCopy, gl/surfaceShader, visuals/productVisuals |
| `qL` | `getFrameId` | 52821 | variable | yes | gl/bendCopy |
| `l1` | `opacityOf` | 52868 | function | yes | gl/surfaceShader, visuals/productVisuals |
| `c1` | `rectInCanvas` | 52875 | function | yes | visuals/chromeText, visuals/footerEmblem, visuals/founderPortrait |
| `zf` | `matrixOf` | 52880 | function | yes | gl/surfaceShader, sections/productStack, visuals/productVisuals |
| `YL` | `applyDomMatrix` | 52918 | function | yes | gl/surfaceShader, visuals/productVisuals |
| `u1` | `placeAtRect` | 52925 | function | yes | gl/bendCopy, gl/surfaceShader, visuals/founderPortrait |
| `Dq` | `onResize` | 53101 | function | yes | chrome/events |
| `Ac` | `onScroll` | 53116 | function | yes | chrome/events |
| `mr` | `getRenderer` | 53251 | function | yes | boot, chrome/events, gl/bendCopy, gl/surfaceShader, visuals/chromeText, visuals/footerEmblem, visuals/founderPortrait, visuals/productVisuals |
| `Ic` | `getBackground` | 53254 | function | yes | gl/surfaceShader, visuals/founderPortrait, visuals/productVisuals |
| `f1` | `getCursorUniform` | 53268 | function | yes | gl/bendCopy, gl/surfaceShader |
| `zq` | `getScene` | 53276 | function | yes | boot |
| `Hq` | `getCamera` | 53279 | function | yes | boot |
| `Au` | `getOrb` | 53282 | function | yes | intro/intro, scroll/navigation |
| `eI` | `shrinkOrb` | 53322 | function | yes | scroll/navigation |
| `dA` | `finishOrbShrink` | 53338 | function | yes | scroll/navigation |
| `Wq` | `getEnvironment` | 53384 | function | yes | chrome/events |
| `qq` | `restartBackgroundReveal` | 53387 | function | yes | intro/intro |
| `fA` | `stirBackground` | 53390 | function | yes | chrome/events |
| `Xq` | `ORB_ARRIVE_DELAY` | 53393 | variable | yes | intro/intro |
| `tI` | `holdBackgroundWave` | 53416 | function | yes | scroll/navigation |
| `p1` | `growOrb` | 53421 | function | yes | intro/intro, scroll/navigation |
| `m1` | `cancelOrbGrow` | 53505 | function | yes | scroll/navigation |
| `sX` | `fadeOrbIn` | 53509 | function | yes | scroll/navigation |
| `aX` | `holdBackgroundScroll` | 53561 | function | yes | scroll/navigation |
| `yA` | `releaseBackgroundScroll` | 53564 | function | yes | scroll/navigation |
| `rI` | `rebaseBackgroundScroll` | 53567 | function | yes | scroll/navigation |
| `lX` | `resetOrb` | 53570 | function | yes | scroll/navigation |
| `Ru` | `holdScrollVolume` | 53574 | function | yes | scroll/navigation |
| `Cu` | `releaseScrollVolume` | 53577 | function | yes | scroll/navigation |
| `cX` | `isScrollVolumeHeld` | 53580 | function | yes | scroll/navigation |

## `src/runtime/gl/surfaceShader.ts` — unit `gl-surfaces` — bundle L44210–44840

awkSurfaceShader.js: silk/graphite surface layers, sheets

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Vw` | `edgeArcOf` | 44210 | function | yes | visuals/founderPortrait |
| `Gy` | `TRIANGLE_REVEAL_EDGE_PX` | 44221 | variable | yes | chrome/surfaceContrast |
| `Ww` | `BACKGROUND_UNIFORMS_GLSL` | 44281 | variable | yes | visuals/founderPortrait, visuals/productVisuals |
| `HP` | `SILK_SHADE_GLSL` | 44317 | variable | yes | visuals/productVisuals |
| `Ch` | `BACKGROUND_UNIFORM_NAMES` | 44326 | variable | yes | visuals/founderPortrait, visuals/productVisuals |
| `GP` | `syncBackgroundUniforms` | 44344 | function | yes | visuals/founderPortrait |
| `RG` | `isSurfaceShaderReady` | 44581 | function | yes | chrome/events |
| `Xw` | `createSurfaceLayer` | 44627 | function | yes | chrome/events, sections/productStack |
| `qP` | `createPageSurface` | 44691 | function | yes | sections/productStack |
| `LG` | `initSurfaceLayers` | 44773 | function | yes | core/page |
| `IG` | `initSurfaceShaders` | 44781 | function | yes | boot |

## `src/runtime/gl/triangleGrid.ts` — unit `gl-surfaces` — bundle L42377–42546

shared triangle-grid GLSL chunk + helpers

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `g0` | `TRIANGLE_REVEAL_GLSL` | 42394 | variable | yes | gl/scene, gl/viewHelpers, intro/loader |
| `bP` | `loadGlbModel` | 42490 | function | yes | visuals/chromeText, visuals/footerEmblem |
| `yP` | `createRevealUniforms` | 42518 | function | yes | gl/scene, gl/viewHelpers |
| `xP` | `fitRevealToModel` | 42530 | function | yes | gl/scene, gl/viewHelpers |

## `src/runtime/gl/viewHelpers.ts` — unit `gl-surfaces` — bundle L42547–42734

wP / fH / MP helpers (render-target views, dithering material patch, tween helper)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Ny` | `HOVER_TRAIL_GLSL` | 42547 | variable | yes | gl/scene |
| `wP` | `PointerTrail` | 42556 | class | yes | gl/scene |
| `SP` | `easeInOutQuad` | 42709 | variable | yes | gl/scene, visuals/chromeText |
| `MP` | `ModelReveal` | 42710 | class | yes | visuals/chromeText, visuals/footerEmblem |

## `src/runtime/intro/intro.ts` — unit `loader-intro` — bundle L53584–53636

intro timeline after the loader (hX)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `uX` | `markIntroPending` | 53585 | function | yes | boot |
| `hX` | `playIntro` | 53591 | function | no | intro/loader |

## `src/runtime/intro/loader.ts` — unit `loader-intro` — bundle L53693–54294

awkLoadingScreen.js: counter, WebGL2 loader canvas, AwkPreloader

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `hx` | `AwkPreloader` | 54294 | variable | yes | boot |

## `src/runtime/scroll/autoscroll.ts` — unit `scroll-nav` — bundle L43978–44209

autoscroll engine: stops, pace, ease, hold, wait/invite

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Mh` | `setAutoscrollStopAt` | 44077 | function | yes | sections/aboutFounder, sections/industries, sections/productStack, sections/services |
| `FP` | `setAutoscrollStopAtRaw` | 44085 | function | yes | gl/scene, sections/aboutFounder |
| `Fv` | `stopAutoscroll` | 44137 | function | yes | boot |
| `UP` | `EDGE_ARC_SPAN` | 44191 | variable | yes | gl/scene, gl/surfaceShader |
| `Wn` | `scrollFlow` | 44193 | variable | yes | gl/surfaceShader |
| `vG` | `getScrollFlow` | 44207 | function | yes | gl/scene |

## `src/runtime/scroll/loop.ts` — unit `scroll-nav` — bundle L51372–51521

scroll loop at page end/top (data-scroll-loop)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `AW` | `loopBottomProgress` | 51492 | function | yes | gl/scene |
| `RW` | `loopTopProgress` | 51495 | function | yes | gl/scene |
| `PW` | `initScrollLoop` | 51507 | function | yes | boot |

## `src/runtime/scroll/navigation.ts` — unit `scroll-nav` — bundle L50779–51249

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

## `src/runtime/scroll/scrollButton.ts` — unit `scroll-nav` — bundle L54802–55045

scroll-down / autoscroll button ($X, KX)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `KX` | `createScrollButton` | 55043 | function | yes | boot |

## `src/runtime/scroll/scrollTo.ts` — unit `scroll-nav` — bundle L54295–54342

Cd scrollTo helper

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Cd` | `scrollToTarget` | 54298 | function | yes | chrome/events, scroll/scrollButton |

## `src/runtime/sections/aboutFounder.ts` — unit `sections` — bundle L45576–45675

about pin / founder stage scroll progress, founder name split

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `S9` | `initAboutFounder` | 45668 | function | yes | core/page |

## `src/runtime/sections/industries.ts` — unit `sections` — bundle L45453–45575

about-steps (industries) pin + counter, scroll-word

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `y9` | `initIndustries` | 45546 | function | yes | core/page |

## `src/runtime/sections/productStack.ts` — unit `sections` — bundle L45238–45452

home products stack/stage cards

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `sf` | `updateProductStack` | 45351 | function | yes | core/page |
| `g9` | `initFocusStops` | 45412 | function | yes | core/page |
| `v9` | `initProductStack` | 45434 | function | yes | core/page |

## `src/runtime/sections/reveal.ts` — unit `sections` — bundle L44841–45237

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

## `src/runtime/sections/services.ts` — unit `sections` — bundle L45676–45885

services list: active row, folds, counter, ticks

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `P9` | `initServices` | 45810 | function | yes | core/page |
| `nL` | `createLineSwap` | 45828 | function | yes | chrome/sectionIndicator, core/page |

## `src/runtime/sections/statement.ts` — unit `sections` — bundle L51522–51589

studio-description + pre-footer-spacer scroll scenes (FT)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `CL` | `STATEMENT_BLUR_PX` | 51524 | variable | yes | gl/scene |
| `LW` | `getStatementProgress` | 51527 | function | yes | gl/scene |
| `FT` | `initStatementScenes` | 51530 | function | yes | boot |

## `src/runtime/visuals/chromeText.ts` — unit `visuals` — bundle L47762–48112

[data-chrome-text] WebGL text

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `oL` | `ChromeScene` | 47762 | class | yes | visuals/footerEmblem |
| `NV` | `releaseChromeText` | 48103 | function | yes | scroll/navigation |
| `UV` | `initChromeText` | 48110 | function | yes | core/page |

## `src/runtime/visuals/footerEmblem.ts` — unit `loader-intro` — bundle L50201–50652

footer chrome emblem GLB (S0)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `S0` | `AwkFooterEmblem` | 50652 | variable | yes | boot, scroll/navigation |

## `src/runtime/visuals/founderPortrait.ts` — unit `visuals` — bundle L47147–47761

founder portrait WebGL (clay/chrome image, triangles), name chars

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `yV` | `releaseFounderPortrait` | 47752 | function | yes | scroll/navigation |
| `xV` | `initFounderPortrait` | 47759 | function | yes | core/page |

## `src/runtime/visuals/productVisuals.ts` — unit `visuals` — bundle L45886–47146

canvas[data-visual]: head (GLB), signals, manuscript, light; triangle cover shader

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `lV` | `releaseVisuals` | 47112 | function | yes | scroll/navigation |
| `uV` | `initVisuals` | 47135 | function | yes | core/page |
