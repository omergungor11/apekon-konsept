// @ts-nocheck
/**
 * scroll/scrollTo — Cd scrollTo helper
 * Unit: scroll-nav · Port of reference/assets/script.pretty.js L54295–54342.
 */
/* eslint-disable */
/** bundle `fg` */
const SCROLL_BEHAVIOR = { SMOOTH: "smooth", INSTANT: "instant", BYPASS: "bypass" };
/** bundle `pg` */
const POSITION = { TOP: "top", MIDDLE: "middle", BOTTOM: "bottom" };
/** bundle `IX` */
const DEFAULTS = { duration: 2, offset: 0, position: POSITION.TOP, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) };

/** bundle `Cd` (L54298) — used by: chrome/events, scroll/scrollButton */
export function scrollToTarget({ target, options = {}, isMobile = false, lenis, scrollBehavior = SCROLL_BEHAVIOR.SMOOTH }) {
  if (target == null) throw new Error("Target parameter is required");
  const opts = { ...DEFAULTS, ...options };
  if (typeof target == "number") return applyScroll(target + opts.offset, isMobile, scrollBehavior, lenis, opts);
  const el = typeof target == "string" ? document.querySelector(target) : target;
  if (!el) throw new Error(`Scroll target not found: ${typeof target == "string" ? target : "Invalid element"}`);
  return applyScroll(targetOffset(el, opts), isMobile, scrollBehavior, lenis, opts);
}
/** bundle `kX` */
function targetOffset(el, opts) {
  const h = el.offsetHeight,
    vh = window.innerHeight;
  let extra = 0;
  switch (opts.position) {
    case POSITION.MIDDLE:
      extra = h / 2 - vh / 2;
      break;
    case POSITION.BOTTOM:
      extra = h - vh;
      break;
    case POSITION.TOP:
    default:
      extra = 0;
  }
  return el.offsetTop + extra + opts.offset;
}
/** bundle `EA` */
function applyScroll(y, isMobile, behavior, lenis, opts) {
  if (behavior === SCROLL_BEHAVIOR.BYPASS) {
    window.scrollTo({ top: y, behavior: "auto" });
    return;
  }
  if (behavior === SCROLL_BEHAVIOR.INSTANT) {
    lenis ? lenis.scrollTo(y, { duration: 0 }) : window.scrollTo({ top: y, behavior: "auto" });
    return;
  }
  if (behavior === SCROLL_BEHAVIOR.SMOOTH) {
    lenis
      ? lenis.scrollTo(y, { duration: opts.duration, easing: opts.easing, onComplete: opts.onComplete })
      : window.scrollTo({ top: y, behavior: "smooth" });
    return;
  }
}
