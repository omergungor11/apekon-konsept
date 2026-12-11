// @ts-nocheck
/**
 * scroll/autoscroll — autoscroll engine: stops, pace, ease, hold, wait/invite
 * Unit: scroll-nav · Port of reference/assets/script.pretty.js L43978–44209.
 *
 * The engine behind "Take the tour": legs between `[data-autoscroll-stop]` elements, a free run at the end,
 * `scrollFlow` (a spring following scroll velocity, read by the scene bend and the surface shaders).
 */
/* eslint-disable */
import { gsap } from "@/runtime/core/lib";
import { scrollShiftOf } from "@/runtime/core/scroll";

const FREE_RUN_SHARE = 0.35; // eG: free run speed, viewport heights per second
const RAMP_SECONDS = 0.8; // xE
const PACE_RATE = 1.5; // tG
const COUNTDOWN_SECONDS = 3; // LP
const JITTER = 0.12; // nG

/** bundle `iG` — cubic-bezier(x1, y1, x2, y2) solved numerically */
function cubicBezier(x1, y1, x2, y2) {
  const sample = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  const slope = (a, b, t) => 3 * a * (1 - t) ** 2 + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const d = slope(x1, x2, t);
      if (Math.abs(d) < 1e-6) break;
      t -= (sample(x1, x2, t) - x) / d;
    }
    if (!(t >= 0 && t <= 1) || Math.abs(sample(x1, x2, t) - x) > 1e-4) {
      let lo = 0,
        hi = 1;
      for (let i = 0; i < 30; i++) {
        t = (lo + hi) / 2;
        sample(x1, x2, t) < x ? (lo = t) : (hi = t);
      }
    }
    return sample(y1, y2, t);
  };
}

let jitter = JITTER; // sG
/** bundle `IP` — ±12% random */
const jittered = (v) => v * (1 + (Math.random() * 2 - 1) * jitter);

/** bundle `Uy` — ease table */
const EASES = {
  cinematic: cubicBezier(0.5, 0, 0.1, 1),
  quart: (t) => 1 - (1 - t) ** 4,
  expo: (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t)),
  linear: (t) => t,
  inOutSine: (t) => (1 - Math.cos(Math.PI * t)) / 2,
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  inSine: (t) => 1 - Math.cos((Math.PI * t) / 2),
};
/** bundle `wE` — cubic Hermite matching entry speed s and exit speed e */
const hermite = (s, e) => (t) => s * t + (3 - 2 * s - e) * t * t + (s + e - 2) * t * t * t;
const STEADY_ENTRY = 1.2; // rG
const SPEED_EPS = 0.001; // SE

let lenisRef = null, // Hu
  running = false, // Fr
  stopping = false, // ao
  ramp = 0, // Wr
  pace = 1, // Ed
  position = 0, // ds
  leg = null, // Zn
  hold = 0, // $o
  counting = false, // Dv
  carrySpeed = 0; // Gw
const listeners = new Set(); // By
/** bundle `kP` */
const notify = () => listeners.forEach((fn) => fn(running));

/** bundle `zy` — pace of the [data-autoscroll-pace] section under the viewport centre */
function currentPace() {
  const mid = window.innerHeight / 2;
  let found = null;
  for (const el of document.querySelectorAll("[data-autoscroll-pace]")) {
    const r = el.getBoundingClientRect();
    if (r.top <= mid && r.bottom >= mid) found = el;
  }
  return (found && parseFloat(found.dataset.autoscrollPace)) || 1;
}

/** bundle `DP` — scroll position of a stop */
function stopY(el) {
  const at = parseFloat(el.dataset.autoscrollStopAt);
  return Number.isFinite(at)
    ? at
    : el.getBoundingClientRect().top - scrollShiftOf(el) + window.scrollY - (parseFloat(el.dataset.autoscrollOffset) || 0) * window.innerHeight;
}
/** bundle `oG` — default leg duration */
const defaultSeconds = (distance) => Math.min(4, 1.3 + (0.6 * distance) / window.innerHeight);

/** bundle `ME` — next stop below y */
function nextStop(y) {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  let found = null,
    best = Infinity;
  for (const el of document.querySelectorAll("[data-autoscroll-stop]")) {
    const at = Math.min(max, stopY(el));
    if (at > y + 2 && at < best) {
      found = el;
      best = at;
    }
  }
  return found ? { stop: found, y: best } : null;
}
/** bundle `EE` */
const stopSeconds = (el, distance) => parseFloat(el.dataset.autoscrollStop) || defaultSeconds(distance);

/** bundle `Hy` — plan the next leg */
function planLeg() {
  const next = nextStop(position);
  if (!next) return null;
  const { stop, y } = next,
    distance = Math.max(1, y - position),
    seconds = jittered(stopSeconds(stop, distance)),
    easeName = stop.dataset.autoscrollEase;
  let exit = 0;
  if (stop.dataset.autoscrollExit === "match") {
    const after = nextStop(y);
    if (after) exit = Math.min(0.9, Math.max(0, (((after.y - y) / stopSeconds(after.stop, after.y - y)) * seconds) / distance));
  }
  let ease;
  if (easeName === "flow") ease = hermite(Math.min(2.5, Math.max(0, (carrySpeed * seconds) / distance)), exit);
  else if (easeName === "steady") ease = hermite(STEADY_ENTRY, exit);
  else {
    const base = EASES[easeName] || EASES.cinematic;
    ease = exit ? (t) => (1 - exit) * base(t) + exit * t : base;
  }
  return { stop, from: position, elapsed: 0, seconds, ease };
}

/** bundle `Mh` — pin a stop to a scroll position (minus the buffer shift) */
export function setAutoscrollStopAt(el, y) {
  if (el.hasAttribute("data-autoscroll-stop") || el.setAttribute("data-autoscroll-stop", ""), y === null) {
    delete el.dataset.autoscrollStopAt;
    return;
  }
  const v = String(Math.round(y - scrollShiftOf(el)));
  el.dataset.autoscrollStopAt !== v && (el.dataset.autoscrollStopAt = v);
}
/** bundle `FP` — pin a stop to a raw scroll position */
export function setAutoscrollStopAtRaw(el, y) {
  el.hasAttribute("data-autoscroll-stop") || el.setAttribute("data-autoscroll-stop", "");
  const v = String(Math.round(y));
  el.dataset.autoscrollStopAt !== v && (el.dataset.autoscrollStopAt = v);
}

/** bundle `TE` */
function scrollTo(y) {
  lenisRef ? lenisRef.scrollTo(y, { immediate: true, force: true }) : window.scrollTo(0, y);
}

/** bundle `OP` — gsap ticker callback while touring */
function tick(time, deltaMs) {
  if (!running) return;
  const dt = Math.min(0.05, deltaMs / 1e3);
  if (lenisRef != null && lenisRef.isStopped) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (hold > 0) {
    if (stopping) {
      reset();
      return;
    }
    if (((hold -= dt), hold > 0)) return;
    counting = false;
    position = window.scrollY;
    leg ? (leg.from = position) : (leg = planLeg());
  }
  if (leg) {
    if (stopping) {
      reset();
      return;
    }
    leg.elapsed += leg.elapsed === 0 ? Math.min(dt, 1 / 50) : dt;
    const p = Math.min(1, leg.elapsed / leg.seconds),
      to = Math.min(max, stopY(leg.stop));
    position = leg.from + (to - leg.from) * leg.ease(p);
    scrollTo(position);
    if (p >= 1) {
      hold = jittered(parseFloat(leg.stop.dataset.autoscrollHold) || 0);
      carrySpeed = hold ? 0 : ((to - leg.from) * (1 - leg.ease(1 - SPEED_EPS))) / SPEED_EPS / leg.seconds;
      leg = planLeg();
      if (!leg) {
        ramp = 0;
        pace = currentPace();
      }
    }
    return;
  }
  ramp = stopping ? Math.max(0, ramp - dt / RAMP_SECONDS) : Math.min(1, ramp + dt / RAMP_SECONDS);
  if (stopping && ramp === 0) {
    reset();
    return;
  }
  pace += (currentPace() - pace) * (1 - Math.exp(-dt * PACE_RATE));
  const eased = ramp * ramp * (3 - 2 * ramp);
  Math.abs(window.scrollY - position) > 4 && (position = window.scrollY);
  position = Math.min(max, position + FREE_RUN_SHARE * window.innerHeight * pace * eased * dt);
  scrollTo(position);
  position >= max - 0.5 && stopAutoscroll(true);
}

/** bundle `ng` */
function reset() {
  running = false;
  stopping = false;
  ramp = 0;
  leg = null;
  hold = 0;
  counting = false;
  carrySpeed = 0;
  gsap.ticker.remove(tick);
  notify();
}

/** bundle `Fv` — stop the tour (immediately, or by easing the free run out) */
export function stopAutoscroll(immediate = false) {
  if (running) {
    if (immediate) {
      reset();
      return;
    }
    stopping = true;
  }
}

/** bundle `aG` */
export function startAutoscroll({ delay = false } = {}) {
  (running && !stopping) ||
    ((stopping = false),
    !running &&
      ((running = true),
      (position = window.scrollY),
      (ramp = 0),
      (pace = currentPace()),
      (leg = delay ? null : planLeg()),
      (hold = delay ? COUNTDOWN_SECONDS : 0),
      (counting = delay),
      gsap.ticker.add(tick),
      notify()));
}

/** bundle `ob` — toggle */
export function toggleAutoscroll(options) {
  running && !stopping ? stopAutoscroll() : startAutoscroll(options);
}
/** bundle `Fl` */
export const isAutoscrolling = () => running && !stopping;

/** bundle `NP` */
function sectionAtCentre(attr) {
  const mid = window.innerHeight / 2;
  return [...document.querySelectorAll(`[${attr}]`)].some((el) => {
    const r = el.getBoundingClientRect();
    return r.top <= mid && r.bottom >= mid;
  });
}
/** bundle `lG` */
export const isAutoscrollWait = () => sectionAtCentre("data-autoscroll-wait");
/** bundle `cG` */
export const isAutoscrollInvite = () => sectionAtCentre("data-autoscroll-invite");
/** bundle `uG` — countdown state */
export const getCountdown = () => (running && counting && hold > 0 ? { left: hold, total: COUNTDOWN_SECONDS } : null);
/** bundle `hG` — subscribe to running changes */
export function onAutoscrollChange(fn) {
  return listeners.add(fn), () => listeners.delete(fn);
}
/** bundle `dG` — wire Lenis and stop the tour on any user input (except where `ignore(target)` says so) */
export function initAutoscrollListeners(lenisInstance, ignore) {
  lenisRef = lenisInstance;
  const stopOnInput = (event) => {
    running && ((ignore != null && ignore(event.target)) || stopAutoscroll(true));
  };
  window.addEventListener("wheel", stopOnInput, { passive: true });
  window.addEventListener("touchstart", stopOnInput, { passive: true });
  window.addEventListener("keydown", stopOnInput);
  window.addEventListener("pointerdown", stopOnInput);
}

const FLOW_REF = 1500, // fG
  FLOW_SPRING = 45, // pG
  FLOW_DAMP = 5.5, // mG
  FLOW_FOLLOW = 6; // gG
/** bundle `UP` */
export const EDGE_ARC_SPAN = 0.6;
/** bundle `Wn` */
export const scrollFlow = { value: 0, velocity: 0, lastScroll: null, rounded: 0, flow: 0 };
gsap.ticker.add((time, deltaMs) => {
  const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1e3)),
    speed = scrollFlow.lastScroll === null ? 0 : (window.scrollY - scrollFlow.lastScroll) / dt;
  scrollFlow.lastScroll = window.scrollY;
  const target = document.documentElement.classList.contains("reduce-motion") ? 0 : Math.max(-1, Math.min(1, speed / FLOW_REF));
  scrollFlow.velocity += (target - scrollFlow.value) * FLOW_SPRING * dt;
  scrollFlow.velocity -= scrollFlow.velocity * Math.min(1, FLOW_DAMP * dt);
  scrollFlow.value += scrollFlow.velocity * dt;
  Math.abs(scrollFlow.value) < 1e-4 && Math.abs(scrollFlow.velocity) < 0.001 && !target && ((scrollFlow.value = 0), (scrollFlow.velocity = 0));
  scrollFlow.rounded = Math.round(scrollFlow.value * 1e3) / 1e3;
  scrollFlow.flow += (target - scrollFlow.flow) * (1 - Math.exp(-dt * FLOW_FOLLOW));
  Math.abs(scrollFlow.flow) < 0.001 && !target && (scrollFlow.flow = 0);
});
/** bundle `vG` */
export function getScrollFlow() {
  return scrollFlow.flow;
}
