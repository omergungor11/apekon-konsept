/**
 * core/scroll — bundle L43843–43977.
 * The one Lenis instance (bundle `Mn`, also `window.lenis`), driven by gsap's ticker and feeding ScrollTrigger,
 * and the "scroll buffer / scroll tail": a section that follows a `[data-scroll-buffer]` section is held back by
 * a transform that eases out as it arrives, so every position that reads an element's place must subtract
 * `scrollShiftOf(el)`.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { gsap, ScrollTrigger, Lenis } from "@/runtime/core/lib";
import { qsaCached } from "@/runtime/core/dom";

const WHEEL_CLAMP = 100; // _m
const DURATION = 1.2; // WH
const easing = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)); // qH
const GUARD_GAP_MS = 300; // XH
const GUARD_STOP_MS = 500; // AP
const GUARD_MAX_MS = 6e3; // YH
const GUARD_KICK = 1.5; // $H

type WheelGuard = { since: number; last: number; delta: number; stopped: number };
let guard: WheelGuard | null = null; // Er

/**
 * bundle `RP` — swallow the rest of the wheel gesture that is under way (its inertia), e.g. after a loop jump:
 * wheel events are dropped until the gesture pauses, a clearly new push arrives, or 6 s pass.
 */
export function guardWheel(stoppedFor = 0) {
  const now = performance.now();
  guard = { since: now, last: now, delta: Infinity, stopped: stoppedFor ? now + stoppedFor - GUARD_STOP_MS : 0 };
}

/** bundle `KH` */
function swallowWheel(event: Event) {
  if (!guard || event.type !== "wheel") return false;
  const now = performance.now();
  const delta = Math.abs((event as WheelEvent).deltaY);
  const justStopped = now - guard.stopped < GUARD_STOP_MS;
  const paused = now - guard.last > GUARD_GAP_MS;
  const kicked = delta > guard.delta * GUARD_KICK + 4;
  if ((!justStopped && (paused || kicked)) || now - guard.since > GUARD_MAX_MS) {
    guard = null;
    return false;
  }
  guard.last = now;
  guard.delta = delta;
  return true;
}

/** bundle `Mn` */
export const lenis = new Lenis({
  duration: DURATION,
  easing,
  syncTouch: false,
  // The site handles reduced motion itself (html.reduce-motion, the accessibility panel).
  ...({ respectReducedMotion: false } as object),
  virtualScroll: (data: any) => {
    const { event } = data;
    if (swallowWheel(event)) {
      if (event.cancelable) event.preventDefault();
      return false;
    }
    if (event.type === "wheel") {
      data.deltaX = Math.max(-WHEEL_CLAMP, Math.min(WHEEL_CLAMP, data.deltaX));
      data.deltaY = Math.max(-WHEEL_CLAMP, Math.min(WHEEL_CLAMP, data.deltaY));
    }
    return true;
  },
});

ScrollTrigger.config({ ignoreMobileResize: true });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time: number) => {
  if (guard && lenis.isStopped) guard.stopped = performance.now();
  lenis.raf(time * 1e3);
});
(window as any).lenis = lenis;

const BUFFER_MIN_WIDTH = 900; // CP
const BUFFER_LEAD = 0.6; // Hw
const BUFFER_SPAN = 1 + BUFFER_LEAD; // tg
const NARROW_SHARE = 0.7; // jH
const NARROW_SPAN = 1; // bE
const TAIL_SPAN = 0.6; // JH
let started = false; // yE
let frame = 0; // nf

type Buffered = HTMLElement & { _awkBufferStart?: number; _awkBuffer?: number; _awkTail?: number; _awkRevealHold?: number };

/** bundle `PP` */
export function updateScrollBuffers() {
  if (frame) {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  const wide = window.innerWidth >= BUFFER_MIN_WIDTH && !document.documentElement.classList.contains("reduce-motion");
  const vh = window.innerHeight;
  qsaCached<Buffered>("[data-scroll-buffer]").forEach((section) => {
    const next = section.nextElementSibling as Buffered | null;
    if (!next) return;
    if (!next.hasAttribute("data-scroll-buffered")) {
      next.style.setProperty("--scroll-buffer", String(parseFloat(section.dataset.scrollBuffer || "") || 0));
      next.setAttribute("data-scroll-buffered", "");
    }
    let shift = 0;
    if (wide && !section.hasAttribute("data-scroll-buffer-narrow")) {
      const size = (parseFloat(section.dataset.scrollBuffer || "") || 0) * vh;
      const y = window.scrollY;
      const start = y + section.getBoundingClientRect().bottom - vh - BUFFER_LEAD * vh;
      const fresh = Math.min(1, Math.max(0, (y - start) / (BUFFER_SPAN * vh)));
      const kept = section._awkBufferStart === undefined ? -1 : (y - section._awkBufferStart) / (BUFFER_SPAN * vh);
      if (fresh <= 0 || fresh >= 1 || kept < 0 || kept > 1 || Math.abs(kept - fresh) > 0.25) section._awkBufferStart = start;
      const p = Math.min(1, Math.max(0, (y - (section._awkBufferStart as number)) / (BUFFER_SPAN * vh)));
      shift = size * (1 - p * p * (3 - 2 * p));
    }
    if (Math.abs(shift - (next._awkBuffer || 0)) < 0.25 && (shift !== 0 || !next._awkBuffer)) return;
    next._awkBuffer = shift;
    next.style.transform = shift ? `translate3d(0, ${shift.toFixed(2)}px, 0)` : "";
  });
  qsaCached<Buffered>("[data-scroll-tail]").forEach((el) => {
    const parent = el.parentElement;
    if (!parent) return;
    const parentRect = parent.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(parent).paddingBottom) || 0;
    const last = el.lastElementChild?.getBoundingClientRect();
    const spare = last ? el.offsetHeight - (last.bottom - rect.top) : 0;
    const tail = Math.max(0, (parseFloat(el.dataset.scrollTail || "") || 0) * (spare + pad));
    const tailPx = `${tail.toFixed(1)}px`;
    if (el.style.getPropertyValue("--scroll-tail") !== tailPx) el.style.setProperty("--scroll-tail", tailPx);
    let shift = 0;
    if (wide) {
      const room = parentRect.bottom - pad - el.offsetHeight;
      const p = Math.min(1, Math.max(0, -room / (TAIL_SPAN * vh)));
      shift = tail * p * p * (3 - 2 * p);
    }
    if (Math.abs(shift - (el._awkTail || 0)) < 0.25 && (shift !== 0 || !el._awkTail)) return;
    el._awkTail = shift;
    el.style.translate = shift ? `0 ${shift.toFixed(2)}px` : "";
  });
}

/** bundle `rb` */
const schedule = () => {
  if (!frame) frame = requestAnimationFrame(updateScrollBuffers);
};

/** bundle `hl` — how far the element is currently shifted down by scroll buffers / reveal holds (px). */
export function scrollShiftOf(element: Element | null): number {
  let shift = 0;
  for (let el = element as Buffered | null; el; el = el.parentElement as Buffered | null) {
    if (el._awkRevealHold) shift += el._awkRevealHold;
    if (el._awkBuffer) shift += el._awkBuffer;
    else if (el.hasAttribute("data-scroll-buffered")) shift += parseFloat(getComputedStyle(el).translate.split(" ")[1]) || 0;
  }
  return shift;
}

/** bundle `ZH` — a function giving the element's buffer shift at any scroll position. */
export function scrollShiftAt(element: Element | null): (scrollY: number) => number {
  const vh = window.innerHeight;
  const reduced = document.documentElement.classList.contains("reduce-motion");
  const smooth = (p: number) => p * p * (3 - 2 * p);
  const parts: Array<(y: number) => number> = [];
  for (let el = element as Buffered | null; el; el = el.parentElement as Buffered | null) {
    if (!el.hasAttribute("data-scroll-buffered") || reduced) continue;
    const prev = el.previousElementSibling as Buffered | null;
    if (!prev?.hasAttribute("data-scroll-buffer")) continue;
    const size = (parseFloat(prev.dataset.scrollBuffer || "") || 0) * vh;
    if (window.innerWidth >= BUFFER_MIN_WIDTH) {
      if (prev.hasAttribute("data-scroll-buffer-narrow")) continue;
      const start = prev._awkBufferStart ?? window.scrollY + prev.getBoundingClientRect().bottom - vh - BUFFER_LEAD * vh;
      parts.push((y) => size * (1 - smooth(Math.min(1, Math.max(0, (y - start) / (BUFFER_SPAN * vh))))));
    } else if (CSS.supports?.("animation-timeline: view()")) {
      const top = el.getBoundingClientRect().top - scrollShiftOf(el) + window.scrollY;
      const span = (1 + NARROW_SPAN) * vh;
      parts.push((y) => NARROW_SHARE * size * (1 - smooth(Math.min(1, Math.max(0, (vh * (1 + NARROW_SPAN) - (top - y)) / span)))));
    }
  }
  return (y) => parts.reduce((sum, part) => sum + part(y), 0);
}

/** bundle `QH` */
export function initScrollBuffers() {
  if (!started) {
    started = true;
    lenis.on("scroll", updateScrollBuffers);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
  }
  schedule();
}
