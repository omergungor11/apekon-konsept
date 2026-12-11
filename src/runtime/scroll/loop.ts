// @ts-nocheck
/**
 * scroll/loop — scroll loop at page end/top (data-scroll-loop)
 * Unit: scroll-nav · Port of reference/assets/script.pretty.js L51372–51521.
 */
/* eslint-disable */
import { barba } from "@/runtime/core/router";
import { guardWheel } from "@/runtime/core/scroll";
import { AwkBackToTop } from "@/runtime/chrome/backToTop";
import { cutTo } from "@/runtime/scroll/navigation";

const LOOP_PUSH = 500,
  PUSH_HOLD_MS = 450,
  PUSH_DECAY_S = 0.35,
  TOUCH_SPAN = 0.4,
  TOUCH_ARM_MS = 500,
  GESTURE_GAP_MS = 250,
  ARRIVE_HOLD_MS = 700,
  GUARD_STOP_MS = 1e3;
let started = !1,
  lastWheel = 0;
const edges = { bottom: { sign: 1 }, top: { sign: -1 } };
for (const s of Object.values(edges))
  Object.assign(s, {
    push: 0,
    pushTime: 0,
    lastDelta: 0,
    holding: 0,
    arriving: !1,
    wasAt: !1,
    passing: !1,
    from: null,
    quiet: !1,
    since: 0,
    touchY: null,
  });
function loopContainer() {
  const s = [...document.querySelectorAll('[data-barba="container"]')].pop();
  return s != null && s.hasAttribute("data-scroll-loop") ? s : null;
}
function loopActive() {
  return !!loopContainer();
}
function atEdge(s) {
  const e = window.lenis;
  return s === edges.bottom
    ? e
      ? e.limit > 0 && e.targetScroll >= e.limit - 2 && e.scroll >= e.limit - 2
      : window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 2
    : e
      ? e.targetScroll <= 2 && e.scroll <= 2
      : window.scrollY <= 2;
}
function pushNow(s, e = performance.now()) {
  const t = e - s.pushTime - PUSH_HOLD_MS;
  return t <= 0 ? s.push : s.push * Math.exp(-t / 1e3 / PUSH_DECAY_S);
}
function loopJump(s) {
  var n;
  ((s.passing = !0), (s.push = 0), (s.touchY = null), guardWheel());
  const e = loopContainer(),
    t = e == null ? void 0 : e.dataset[s === edges.bottom ? "scrollLoopNext" : "scrollLoopPrev"];
  if (t) {
    ((s.from = e), barba.go(t));
    return;
  }
  (s === edges.bottom
    ? cutTo(0) || AwkBackToTop.getInstance().BackToTop()
    : cutTo(1 / 0) ||
      (n = window.lenis) == null ||
      n.scrollTo(document.documentElement.scrollHeight - window.innerHeight, { immediate: !0, force: !0 }),
    document.dispatchEvent(new CustomEvent("awk:loop")));
}
function settleAfterJump(s) {
  s.passing &&
    s.from &&
    loopContainer() !== s.from &&
    ((s.passing = !1), (s.from = null), (s.since = 0), (s.push = 0), (s.wasAt = !0), (s.quiet = !0), guardWheel(GUARD_STOP_MS));
}
function onWheel(s) {
  const e = performance.now(),
    t = e - lastWheel;
  if (((lastWheel = e), !loopActive() || s.ctrlKey)) return;
  const n = s.deltaY * (s.deltaMode === 1 ? 16 : s.deltaMode === 2 ? window.innerHeight : 1);
  for (const i of Object.values(edges)) {
    if ((settleAfterJump(i), i.passing)) continue;
    if (i.quiet) {
      if (t < GESTURE_GAP_MS) continue;
      i.quiet = !1;
    }
    const r = n * i.sign,
      o = i.lastDelta;
    ((i.lastDelta = r), (i.holding = t < GESTURE_GAP_MS && r >= o * 0.95 && r >= 4 ? i.holding + 1 : 0));
    const a = atEdge(i);
    if ((a && !i.wasAt && (i.arriving = t < GESTURE_GAP_MS), (i.wasAt = a), r <= 0 || !a)) {
      i.push = 0;
      continue;
    }
    if (i.arriving) {
      const c = i.since && e - i.since >= ARRIVE_HOLD_MS && i.holding >= 3;
      if (t < GESTURE_GAP_MS && !c) continue;
      i.arriving = !1;
    }
    ((i.push = pushNow(i, e) + r), (i.pushTime = e), i.push >= LOOP_PUSH && loopJump(i));
  }
}
function onTouchStart(s) {
  const e = performance.now();
  for (const t of Object.values(edges)) {
    const n = t.since && e - t.since >= TOUCH_ARM_MS;
    t.touchY = loopActive() && n && atEdge(t) && s.touches.length === 1 ? s.touches[0].clientY : null;
  }
}
function onTouchMove(s) {
  for (const e of Object.values(edges)) {
    if (e.touchY === null) continue;
    const t = s.touches[0].clientY,
      n = (e.touchY - t) * e.sign;
    e.touchY = t;
    const i = performance.now();
    ((e.push = Math.max(0, pushNow(e, i) + (n * LOOP_PUSH) / (window.innerHeight * TOUCH_SPAN))), (e.pushTime = i), e.push >= LOOP_PUSH && loopJump(e));
  }
}
function edgeProgress(s) {
  return (
    settleAfterJump(s),
    !atEdge(s) || !loopActive()
      ? ((s.passing = !1), (s.since = 0), (s.push = 0), 0)
      : (s.since || (s.since = performance.now()), s.passing ? 1 : Math.min(1, pushNow(s) / LOOP_PUSH))
  );
}
export function loopBottomProgress() {
  return edgeProgress(edges.bottom);
}
export function loopTopProgress() {
  return edgeProgress(edges.top);
}
function onKey(s) {
  if (s.altKey || s.ctrlKey || s.metaKey) return;
  const e = s.target;
  (e instanceof Element && e.closest('input, textarea, select, button, [contenteditable=""], [contenteditable="true"]')) ||
    (loopActive() &&
      (["PageDown", "End", "ArrowDown", " "].includes(s.key) && !s.shiftKey && atEdge(edges.bottom)
        ? loopJump(edges.bottom)
        : (["PageUp", "Home", "ArrowUp"].includes(s.key) || (s.key === " " && s.shiftKey)) && atEdge(edges.top) && loopJump(edges.top)));
}
export function initScrollLoop() {
  started ||
    ((started = !0),
    window.addEventListener("wheel", onWheel, { passive: !0 }),
    window.addEventListener("touchstart", onTouchStart, { passive: !0 }),
    window.addEventListener("touchmove", onTouchMove, { passive: !0 }),
    window.addEventListener(
      "touchend",
      () => {
        for (const s of Object.values(edges)) s.touchY = null;
      },
      { passive: !0 },
    ),
    window.addEventListener("keydown", onKey));
}
