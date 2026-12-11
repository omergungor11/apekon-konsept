// @ts-nocheck
/**
 * scroll/navigation — anchor landing, cut jumps (Ka), page transitions (vW), chrome leave/enter
 * Unit: scroll-nav · Port of reference/assets/script.pretty.js L50779–51249.
 */
/* eslint-disable */
import { gsap, ScrollTrigger } from "@/runtime/core/lib";
import { EASE_OUT, EASE_IN } from "@/runtime/core/ease";
import { initPage } from "@/runtime/core/page";
import { scrollShiftOf } from "@/runtime/core/scroll";
import { barba } from "@/runtime/core/router";
import { AwkCursor } from "@/runtime/chrome/cursor";
import { AwkAudioPlayer } from "@/runtime/chrome/player";
import { initSectionIndicator } from "@/runtime/chrome/sectionIndicator";
import { AwkWordmark } from "@/runtime/chrome/wordmark";
import {
  getOrb,
  shrinkOrb,
  finishOrbShrink,
  holdBackgroundWave,
  growOrb,
  cancelOrbGrow,
  fadeOrbIn,
  holdBackgroundScroll,
  releaseBackgroundScroll,
  rebaseBackgroundScroll,
  resetOrb,
  holdScrollVolume,
  releaseScrollVolume,
  isScrollVolumeHeld,
} from "@/runtime/gl/scene";
import { playHeroArrive, resetSectionReveal, settleRevealsAbove } from "@/runtime/sections/reveal";
import { releaseChromeText } from "@/runtime/visuals/chromeText";
import { AwkFooterEmblem } from "@/runtime/visuals/footerEmblem";
import { releaseFounderPortrait } from "@/runtime/visuals/founderPortrait";
import { releaseVisuals } from "@/runtime/visuals/productVisuals";

const scrollMemory = new Map(),
  restoreOf = (s) => (s == null ? void 0 : s._awkRestore) ?? { y: null, target: null },
  isHistoryTrigger = (s) => s === "back" || s === "forward" || s === "popstate";
let pendingTarget = null;
const hasOrb = (s) => !!(s != null && s.querySelector("[data-orb]"));
export function landingOffset(s) {
  let e = null;
  try {
    e = typeof s == "string" ? document.querySelector(s) : s;
  } catch {
    e = null;
  }
  if (!(e != null && e.getBoundingClientRect)) return 0;
  const t = e.getBoundingClientRect(),
    n = document.documentElement.scrollHeight;
  if (t.bottom + window.scrollY >= n - 1) return Math.max(0, n - window.innerHeight - (t.top + window.scrollY));
  const i = e.querySelector("[data-land]");
  if (!i || ![i, ...i.children].some((c) => getComputedStyle(c).position === "sticky")) return 0;
  const o = Math.min(1, Math.max(0, parseFloat(i.dataset.land) || 0)),
    a = Math.max(0, i.offsetHeight - window.innerHeight),
    l = (parseFloat(i.dataset.landScreens) || 0) * window.innerHeight;
  return i.getBoundingClientRect().top - t.top + Math.min(a, o * a + l);
}
export function focusTarget(s) {
  let e = null;
  try {
    e = typeof s == "string" ? document.querySelector(s) : s;
  } catch {
    e = null;
  }
  !(e != null && e.focus) ||
    !e.isConnected ||
    (e.hasAttribute("tabindex") || e.setAttribute("tabindex", "-1"),
    e.setAttribute("data-focus-target", ""),
    e.focus({ preventScroll: !0 }));
}
export function jumpToTarget(s) {
  let e = null;
  try {
    e = s ? document.querySelector(s) : null;
  } catch {
    e = null;
  }
  if (!e) return !1;
  ScrollTrigger.refresh();
  const t = e.getBoundingClientRect().top - scrollShiftOf(e) + window.scrollY + landingOffset(s),
    n = Math.max(0, Math.min(t, document.documentElement.scrollHeight - window.innerHeight));
  return (
    window.lenis && (window.lenis.resize(), window.lenis.scrollTo(n, { immediate: !0, force: !0 })),
    window.scrollTo(0, n),
    rebaseBackgroundScroll(),
    ScrollTrigger.update(),
    typeof window.onScroll == "function" && window.onScroll(),
    holdLanding(e),
    focusTarget(e),
    !0
  );
}
const HOLD_SECONDS = 1.5;
export function holdLanding(s) {
  let e = null;
  try {
    e = typeof s == "string" ? document.querySelector(s) : s;
  } catch {
    e = null;
  }
  if (!(e != null && e.getBoundingClientRect)) return;
  const t = () => e.getBoundingClientRect().top - scrollShiftOf(e),
    n = t(),
    i = performance.now() + HOLD_SECONDS * 1e3,
    r = ["wheel", "touchstart", "keydown", "pointerdown"];
  let o = !1;
  const a = () => {
    o = !0;
  };
  r.forEach((c) => window.addEventListener(c, a, { passive: !0, capture: !0 }));
  const l = () => {
    if (o || performance.now() > i || !e.isConnected) {
      r.forEach((u) => window.removeEventListener(u, a, { capture: !0 }));
      return;
    }
    const c = t() - n;
    if (Math.abs(c) > 0.5) {
      const u = window.scrollY + c;
      window.lenis ? window.lenis.scrollTo(u, { immediate: !0, force: !0 }) : window.scrollTo(0, u);
    }
    requestAnimationFrame(l);
  };
  requestAnimationFrame(l);
}
const CUT_SCREENS = 2,
  CUT_OUT = 0.35,
  CUT_IN = 0.7;
let cutting = !1;
export function cutTo(s, { always: e = !1 } = {}) {
  var m, g;
  let t = null;
  if (typeof s != "number") {
    try {
      t = document.querySelector(s);
    } catch {
      t = null;
    }
    if (!t) return !1;
  }
  const n = t ? t.getBoundingClientRect().top - scrollShiftOf(t) + window.scrollY + landingOffset(s) : s;
  if (Math.abs(n - window.scrollY) <= (e ? 2 : window.innerHeight * CUT_SCREENS)) return !1;
  if (cutting) return !0;
  const i = document.querySelector('[data-barba="container"]');
  if (!i) return !1;
  const r = !t && n <= 0,
    o = !t && n >= document.documentElement.scrollHeight - window.innerHeight;
  (r || o) && ((m = AwkAudioPlayer.getInstance()) == null || m.leave());
  const a = () => {
      if ((settleRevealsAbove(n), t)) (resetSectionReveal(t), jumpToTarget(s));
      else {
        ScrollTrigger.refresh();
        const v = Math.max(0, Math.min(n, document.documentElement.scrollHeight - window.innerHeight));
        (window.lenis && (window.lenis.resize(), window.lenis.scrollTo(v, { immediate: !0, force: !0 })),
          window.scrollTo(0, v),
          rebaseBackgroundScroll(),
          ScrollTrigger.update(),
          typeof window.onScroll == "function" && window.onScroll());
      }
    },
    l = () => document.dispatchEvent(new CustomEvent("awk:cut-landed"));
  if (document.documentElement.classList.contains("reduce-motion")) return (a(), l(), !0);
  ((cutting = !0), (g = window.lenis) == null || g.stop());
  const c = AwkAudioPlayer.getInstance(),
    u = c == null ? void 0 : c.audio,
    h = !!u && !c.isFadingOut && !c.isFadingIn && !isScrollVolumeHeld(),
    d = h ? u.volume : 0;
  h && holdScrollVolume();
  const f = getOrb(),
    p = gsap.timeline({
      onComplete: () => {
        if ((a(), h)) {
          (releaseScrollVolume(), typeof window.onScroll == "function" && window.onScroll());
          const v = u.volume;
          ((u.volume = d), holdScrollVolume(), gsap.to(u, { volume: v, duration: 0.9, ease: EASE_OUT, onComplete: releaseScrollVolume }));
        }
        requestAnimationFrame(() => {
          var v, _;
          ((v = window.lenis) == null || v.start(),
            chromeEnter(-0.15),
            r && playHeroArrive(i),
            gsap.to(i, { opacity: 1, duration: CUT_IN, ease: EASE_OUT, clearProps: "opacity" }),
            f && growOrb(1.3),
            (r || o) && ((_ = AwkAudioPlayer.getInstance()) == null || _.arrive()),
            (cutting = !1),
            l());
        });
      },
    });
  return (
    p.to(i, { opacity: 0, duration: CUT_OUT, ease: EASE_IN }, 0),
    f && (cancelOrbGrow(), p.call(() => shrinkOrb(ORB_SHRINK), null, 0), p.to({}, { duration: ORB_SHRINK }, 0), holdBackgroundWave(p.duration())),
    chromeLeave(p),
    !0
  );
}
const HEAD_TAGS = [
  'link[rel="canonical"]',
  'meta[name="description"]',
  'meta[name="keywords"]',
  'meta[property="og:title"]',
  'meta[property="og:description"]',
  'meta[property="og:url"]',
  'meta[name="twitter:title"]',
  'meta[name="twitter:description"]',
];
function syncHead(s) {
  if (!s) return;
  const e = new DOMParser().parseFromString(s, "text/html");
  for (const t of HEAD_TAGS) {
    const n = e.head.querySelector(t),
      i = document.head.querySelector(t);
    if (!n) {
      i == null || i.remove();
      continue;
    }
    if (!i) {
      document.head.appendChild(n.cloneNode(!0));
      continue;
    }
    const r = i.tagName === "LINK" ? "href" : "content";
    i.setAttribute(r, n.getAttribute(r) || "");
  }
}
function resetScrollBoxes() {
  for (const s of [document.body, ...document.querySelectorAll('.page-wrapper, [data-barba="container"]')])
    (s.scrollTop && (s.scrollTop = 0), s.scrollLeft && (s.scrollLeft = 0));
}
export function goToPageTarget(s, e) {
  ((pendingTarget = e), barba.go(s));
}
const ORB_REGROW_AT = 0.35,
  RESTORE_FADE = 0.45,
  ORB_SHRINK = 0.6,
  ENTER_DELAY_ORB = 0.45,
  HEADER_ITEMS = ".header__logo, .header__nav-item, .header__actions > *",
  HOVER_SETTLE = 0.3,
  BOTTOM_ITEMS = ".frame__start, .scroll-down-btn, .player, .page-tools";
let chromeTimeline = null;
function chromeLeave(s) {
  (chromeTimeline == null || chromeTimeline.kill(),
    (chromeTimeline = null),
    gsap.set(".scroll-down-btn", { transition: "none" }),
    centreButton(),
    AwkCursor.getInstance().holdHover(),
    gsap.set(HEADER_ITEMS, { pointerEvents: "none" }),
    s.to(HEADER_ITEMS, { opacity: 0, y: -10, duration: 0.3, ease: EASE_IN, stagger: 0.02 }, 0),
    s.to(BOTTOM_ITEMS, { opacity: 0, y: 10, duration: 0.3, ease: EASE_IN, stagger: 0.02 }, 0));
}
const centreButton = () => gsap.set(".scroll-down-btn", { xPercent: -50, x: 0 });
function chromeEnter(s) {
  (chromeTimeline == null || chromeTimeline.kill(),
    (chromeTimeline = gsap.timeline({
      onComplete: () => {
        (gsap.set([HEADER_ITEMS, BOTTOM_ITEMS].join(","), { clearProps: "opacity,transform" }),
          gsap.set(HEADER_ITEMS, { clearProps: "pointerEvents" }),
          gsap.set(".scroll-down-btn", { clearProps: "transition" }),
          (chromeTimeline = null),
          AwkCursor.getInstance().releaseHover());
      },
    })),
    chromeTimeline.fromTo(".header__logo", { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.8, ease: EASE_OUT }, s + 0.25),
    chromeTimeline.fromTo(
      ".header__nav-item, .header__actions > *",
      { opacity: 0, y: -10 },
      { opacity: 1, y: 0, duration: 0.7, ease: EASE_OUT, stagger: 0.06 },
      s + 0.33,
    ));
  const e = (n) => {
    (gsap.set(n, { clearProps: "pointerEvents" }), AwkCursor.getInstance().syncHover());
  };
  chromeTimeline.call(e, [gsap.utils.toArray(".header__logo")], s + 0.25 + HOVER_SETTLE);
  const t = gsap.utils.toArray(".header__nav-item, .header__actions > *");
  (t.forEach((n, i) => chromeTimeline.call(e, [[n]], s + 0.33 + i * 0.06 + HOVER_SETTLE)),
    chromeTimeline.call(() => AwkCursor.getInstance().releaseHover(), null, s + 0.33 + Math.max(0, t.length - 1) * 0.06 + HOVER_SETTLE),
    centreButton(),
    chromeTimeline.fromTo(BOTTOM_ITEMS, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7, ease: EASE_OUT, stagger: 0.08 }, s + 0.55));
}
let afterEnterHook = null;
export function setAfterEnter(s) {
  afterEnterHook = s;
}
export function initNavigation() {
  ("scrollRestoration" in history && ScrollTrigger.clearScrollMemory("manual"),
    window.addEventListener(
      "popstate",
      () => {
        const t = window.scrollY,
          n = () => {
            Math.abs(window.scrollY - t) > 1 && window.scrollTo(0, t);
          };
        (window.addEventListener("scroll", n, { passive: !0, capture: !0 }),
          setTimeout(() => window.removeEventListener("scroll", n, { capture: !0 }), 300));
      },
      !0,
    ),
    barba.hooks.beforeLeave(({ current: t }) => {
      var o, a;
      const n = [...document.querySelectorAll('[data-barba="container"]')].pop(),
        i = (n == null ? void 0 : n._awkPath) ?? ((o = t == null ? void 0 : t.url) == null ? void 0 : o.path);
      (i && scrollMemory.set(i, window.scrollY), holdBackgroundScroll());
      const r = AwkAudioPlayer.getInstance();
      ((a = r == null ? void 0 : r.audio) == null || a.volume, window.lenis && window.lenis.stop());
      {
        holdScrollVolume();
        const l = document.querySelector(".scroll-down-btn");
        l && ((l.style.opacity = "0"), (l.style.visibility = "hidden"));
      }
    }),
    barba.hooks.beforeEnter(({ next: t, current: n, trigger: i }) => {
      var a, l;
      syncHead(t.html);
      const r = isHistoryTrigger(i) ? scrollMemory.get((a = t.url) == null ? void 0 : a.path) : null,
        o = { y: r && r > 40 ? r : null, target: pendingTarget };
      ((pendingTarget = null),
        o.target && (o.y = 0),
        t.container && ((t.container._awkRestore = o), (t.container._awkPath = (l = t.url) == null ? void 0 : l.path)),
        n != null && n.container && t.container && gsap.set(t.container, { opacity: 0, y: 0 }),
        n != null && n.container && finishOrbShrink(),
        window.scrollTo(0, 0),
        initSectionIndicator(t.container),
        n != null && n.container && initPage({ entering: !0 }),
        n != null && n.container && o.y === null && playHeroArrive(t.container).delay(hasOrb(t.container) ? ENTER_DELAY_ORB : 0.2));
    }),
    barba.hooks.afterEnter(({ next: t }) => {
      var c, u;
      initSectionIndicator(t.container);
      const { y: n, target: i } = restoreOf(t.container);
      (window.lenis && (window.lenis.start(), n === null && window.lenis.scrollTo(0, { immediate: !0 })),
        requestAnimationFrame(() => {
          n === null && (window.scrollTo(0, 0), window.lenis && window.lenis.scrollTo(0, { immediate: !0 }));
        }));
      const r = AwkAudioPlayer.getInstance();
      hasOrb(t.container)
        ? (r != null && r.audio && gsap.killTweensOf(r.audio),
          r != null && r.audio && n === null
            ? (holdScrollVolume(),
              (u = r.setTone) == null || u.call(r, 1),
              gsap.to(r.audio, {
                volume: r.defaultVolume,
                duration: 1.2,
                ease: EASE_OUT,
                onComplete: () => {
                  (releaseScrollVolume(), typeof window.onScroll == "function" && window.onScroll());
                },
              }))
            : releaseScrollVolume())
        : ((c = r == null ? void 0 : r.setTone) == null || c.call(r, 0),
          r != null && r.audio && gsap.killTweensOf(r.audio),
          r != null && r.audio && !r.isFadingOut && !r.isFadingIn
            ? (holdScrollVolume(),
              gsap.to(r.audio, {
                volume: 0.035,
                duration: 1.2,
                ease: EASE_OUT,
                onComplete: () => {
                  (releaseScrollVolume(), typeof window.onScroll == "function" && window.onScroll());
                },
              }))
            : releaseScrollVolume());
      const o = document.querySelector(".player");
      o &&
        !hasOrb(t.container) &&
        ((o.style.display = ""),
        gsap.to(o, { opacity: 1, duration: 0.4 }),
        setTimeout(() => {
          typeof window.onScroll == "function" && window.onScroll();
        }, 120));
      const a = document.querySelector(".scroll-down-btn");
      (a && (a.classList.remove("visible"), (a.style.opacity = ""), (a.style.visibility = "")),
        window.awkScrollButton && window.awkScrollButton.updateButtonVisibility());
      const l = AwkCursor.getInstance();
      (l.switchCursorStyle("default"),
        (l.cursorState.previousStyle = "default"),
        l.setTooltipText(null),
        AwkCursor.getInstance().reinitializeCursorEvents(t.container),
        afterEnterHook && (afterEnterHook(), requestAnimationFrame(() => ScrollTrigger.refresh())),
        "scrollRestoration" in history && ScrollTrigger.clearScrollMemory("manual"),
        resetScrollBoxes(),
        setTimeout(resetScrollBoxes, 600),
        n === null && requestAnimationFrame(() => requestAnimationFrame(releaseBackgroundScroll)),
        n !== null &&
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              if (!jumpToTarget(i)) {
                ScrollTrigger.refresh();
                const h = Math.min(n, document.documentElement.scrollHeight - window.innerHeight);
                (window.lenis && (window.lenis.resize(), window.lenis.scrollTo(h, { immediate: !0, force: !0 })),
                  window.scrollTo(0, h),
                  ScrollTrigger.update(),
                  typeof window.onScroll == "function" && window.onScroll());
              }
              (getOrb() && fadeOrbIn(RESTORE_FADE), releaseBackgroundScroll(), chromeEnter(-0.15), gsap.to(t.container, { opacity: 1, duration: RESTORE_FADE, ease: EASE_OUT, clearProps: "opacity" }));
            }),
          ));
    }),
    barba.init({
      prevent: ({ el: t, event: n }) => {
        if (n != null && n.defaultPrevented) return !0;
        try {
          const i = t.getAttribute("href");
          return i ? new URL(i, window.location.origin).pathname === window.location.pathname : !1;
        } catch {
          return !1;
        }
      },
      transitions: [
        {
          name: "page",
          async leave({ current: t, next: n, trigger: i }) {
            var l;
            n != null &&
              n.url &&
              new URL(n.url.href, window.location.href).pathname === "/" &&
              !n.url.hash &&
              ((l = AwkAudioPlayer.getInstance()) == null || l.leave());
            const r = getOrb(),
              o = document.querySelector(".player"),
              a = gsap.timeline({
                onComplete: () => {
                  (ScrollTrigger.getAll().forEach((c) => c.kill()),
                    releaseVisuals(t.container),
                    releaseFounderPortrait(t.container),
                    releaseChromeText(t.container),
                    (t.container.style.display = "none"),
                    window.scrollTo(0, 0));
                },
              });
            (a.to(t.container, { opacity: 0, y: -40, duration: 0.35, ease: EASE_IN }, 0),
              AwkFooterEmblem.getInstance().leave(0.3),
              chromeLeave(a),
              r && (hasOrb(t.container) || r.visible) && (a.call(() => shrinkOrb(ORB_SHRINK), null, 0), a.to({}, { duration: ORB_SHRINK }, 0)),
              o && a.to(o, { opacity: 0, duration: 0.25, ease: EASE_IN }, 0),
              await a);
          },
          async enter({ next: t }) {
            const n = document.querySelector(".canvas-container"),
              i = document.querySelector(".player"),
              r = gsap.timeline();
            gsap.set(t.container, { y: 0 });
            const o = restoreOf(t.container).y !== null;
            if (
              (finishOrbShrink(),
              o || r.fromTo(t.container, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: EASE_OUT }, 0),
              o || chromeEnter(hasOrb(t.container) ? ENTER_DELAY_ORB : 0.2),
              !o)
            ) {
              const a = "[data-surface-shader], .surface-white, .surface-grey",
                l = [...t.container.querySelectorAll(a)].filter((c) => {
                  if (c.parentElement.closest(a)) return !1;
                  const u = c.getBoundingClientRect();
                  return u.top < window.innerHeight && u.bottom > 0;
                });
              l.length &&
                gsap.fromTo(
                  l,
                  { opacity: 0, y: 120 },
                  { opacity: 1, y: 0, duration: 1.2, delay: 0.25, ease: EASE_OUT, clearProps: "opacity,transform" },
                );
            }
            if ((n && (gsap.killTweensOf(n), r.to(n, { opacity: 1, duration: 0.6, ease: EASE_OUT }, 0)), hasOrb(t.container))) {
              const a = getOrb();
              (resetOrb(),
                a && (gsap.killTweensOf(a.scale), a.scale.set(0, 0, 0)),
                holdScrollVolume(),
                typeof window.onScroll == "function" && window.onScroll(),
                o
                  ? a && a.scale.set(0, 0, 0)
                  : (AwkWordmark.getInstance().play(),
                    a &&
                      (r.set(a.scale, { x: 0, y: 0, z: 0 }, 0),
                      r.call(
                        () => {
                          var l;
                          (growOrb(1.3), (l = AwkAudioPlayer.getInstance()) == null || l.arrive());
                        },
                        null,
                        ORB_REGROW_AT,
                      ))),
                i && ((i.style.display = ""), r.fromTo(i, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: EASE_OUT }, o ? 0 : 0.6)));
            } else {
              const a = getOrb();
              a &&
                (gsap.killTweensOf(a.scale),
                typeof window.onScroll == "function" && window.onScroll(),
                o ? a.scale.set(0, 0, 0) : a.scale.set(1, 1, 1));
            }
            (await r, gsap.set(t.container, { clearProps: o ? "transform" : "transform,opacity" }));
          },
        },
      ],
    }));
  const s = barba.go.bind(barba);
  let e = null;
  ((barba.go = (t, n, i) => {
    var r;
    return barba.transitions.isRunning
      ? (n !== "popstate" && ((r = i == null ? void 0 : i.preventDefault) == null || r.call(i)), (e = [t, n, i]), Promise.resolve())
      : s(t, n, i);
  }),
    barba.hooks.after(() => {
      if (!e) return;
      const t = e;
      ((e = null), requestAnimationFrame(() => barba.go(...t)));
    }));
}