// @ts-nocheck
/**
 * visuals/productVisuals — canvas[data-visual]: head (GLB), signals, manuscript, light; triangle cover shader
 * Unit: visuals · Port of reference/assets/script.pretty.js L45886–47146.
 *
 * Each `canvas[data-visual]` is a small live illustration: drawn offscreen (a 2D canvas, or the head's own three scene)
 * and shown through a "screen" that builds up in triangles (product/screen.ts). It starts lazily when it comes into
 * view (or is warmed in idle time), pauses off screen, and is released on page leave.
 * Contract on the element: `data-ready`, `_awkWarm`, `_awkReveal(target)`, `_awkWake`, `_awkMotionChange`, `_awkRelease`.
 */
/* eslint-disable */
import { getRenderer, opacityOf } from "@/runtime/gl/scene";
import { isReducedMotion } from "@/runtime/sections/reveal";
import { CANVAS_VISUALS, createCanvasVisual } from "./product/canvasVisuals";
import { createHeadVisual } from "./product/head";
import { createCanvasScreen, createPageScreen } from "./product/screen";

/** bundle `tV`, `nV`, `iV`: seconds of the free reveal; the scrubbed reveal's rate and its speed limit */
const REVEAL_SECONDS = 2.2,
  REVEAL_RATE = 3,
  REVEAL_MAX_SECONDS = 1.4;

/** bundle `iL` (L46940) */
function initVisual(s) {
  const e = s.dataset.visual;
  s.dataset.ready = "true";
  const t = s.closest(".product-panel") || s.parentElement,
    n = s.dataset.layout === "banner";
  let i = null,
    r = s;
  const o = () => {
    try {
      i = createPageScreen(s) || createCanvasScreen(s);
    } catch {
      i = null;
    }
    i && ((r = document.createElement("canvas")), (r.dataset.layout = s.dataset.layout || ""), h && d && i.resize(h, d));
  };
  let a = null;
  const l = (ee) => {
    if (ee === "head")
      return createHeadVisual(
        r,
        () => {
          var U;
          if (((U = a == null ? void 0 : a.dispose) == null || U.call(a), !i)) {
            const oe = s.cloneNode(!1);
            ((oe.dataset.visual = "light"), delete oe.dataset.ready, s.replaceWith(oe), (a = null), initVisual(oe));
            return;
          }
          ((r = document.createElement("canvas")),
            (r.dataset.layout = s.dataset.layout || ""),
            (a = createCanvasVisual(r, CANVAS_VISUALS.light, s)),
            h && d && a.resize(h, d));
        },
        { banner: n, brightFirst: !!s.closest(".surface-white"), shared: i != null && i.page ? getRenderer() : null },
      );
    const X = CANVAS_VISUALS[ee];
    return X ? createCanvasVisual(r, X, s) : null;
  };
  if (e !== "head" && !CANVAS_VISUALS[e]) return;
  s._awkWarm = () => c();
  const c = () => (a || (i || o(), (a = l(e) || a), a && h && d && a.resize(h, d)), a);
  let u = null, // the pointer over the panel, in the visual's px
    h = 0,
    d = 0,
    f = 0, // intersection ratio
    p = !1, // running
    m = 0, // rAF id
    g = performance.now(),
    v = Math.random() * 10, // the visual's clock
    _ = isReducedMotion() ? 1 : 0, // reveal
    x = !1, // the reveal is scrubbed (by the products stack)
    b = 0; // its target
  const S = () => (x ? _ : 1 - Math.pow(1 - _, 2));
  s._awkReveal = (ee) => {
    ((x = !0), (b = isReducedMotion() ? 1 : ee), isReducedMotion() && (_ = 1));
  };
  const T = () => f >= 0.25 || (x && f > 0),
    E = (ee) => {
      !a || !h || !d || (a.render(v, u, h, d, ee || 1), i && i.draw(a.output || r, S()));
    },
    w = () => {
      ((h = s.clientWidth),
        (d = s.clientHeight),
        !(!h || !d) && (i == null || i.resize(h, d), a && (a.resize(h, d), (p || (f >= 0.25 && isReducedMotion())) && E(0))));
    };
  function A(ee) {
    var U;
    if (((m = 0), !p)) return;
    if (!s.isConnected) {
      ((U = a == null ? void 0 : a.dispose) == null || U.call(a), (p = !1));
      return;
    }
    if (isReducedMotion()) {
      (I(), (_ = 1), E(1));
      return;
    }
    const X = Math.min(0.05, Math.max(0, (ee - g) / 1e3));
    if (((g = ee), parseFloat(t.style.getPropertyValue("--cover")) >= 0.99)) {
      m = requestAnimationFrame(A);
      return;
    }
    if (((v += X), x)) {
      if (!document.body.classList.contains("loading") && opacityOf(s) > 0.5 && a.ready !== !1) {
        const oe = (b - _) * (1 - Math.exp(-X * REVEAL_RATE)),
          ve = X / REVEAL_MAX_SECONDS;
        _ += Math.max(-ve, Math.min(ve, oe));
      }
      Math.abs(b - _) < 0.001 && (_ = b);
    } else _ < 1 && !document.body.classList.contains("loading") && (_ = Math.min(1, _ + X / REVEAL_SECONDS));
    (E(X), (m = requestAnimationFrame(A)));
  }
  const R = () => !t.closest(".product-stage") || t.classList.contains("is-screen"),
    L = () => {
      if (R() && c()) {
        if (isReducedMotion()) {
          (I(), (_ = 1), E(1));
          return;
        }
        p || ((p = !0), (g = performance.now()), (m = requestAnimationFrame(A)));
      }
    },
    I = () => {
      ((p = !1), m && cancelAnimationFrame(m), (m = 0));
    };
  ((s._awkWake = () => {
    if (!R()) {
      I();
      return;
    }
    (f > 0 && !x && (_ = 1), T() && L());
  }),
    (s._awkMotionChange = () => {
      isReducedMotion() ? (I(), (_ = 1), T() && L()) : T() ? L() : f === 0 && ((_ = 0), i == null || i.clear());
    }));
  const O = (ee) => {
      const X = s.getBoundingClientRect();
      ((u = {
        x: Math.min(1, Math.max(0, (ee.clientX - X.left) / X.width)) * h,
        y: Math.min(1, Math.max(0, (ee.clientY - X.top) / X.height)) * d,
      }),
        isReducedMotion() && E(1));
    },
    k = () => {
      ((u = null), isReducedMotion() && E(1));
    };
  (t.addEventListener("pointermove", O),
    t.addEventListener("pointerleave", (ee) => {
      ee.pointerType !== "touch" && k();
    }),
    t.addEventListener("pointerdown", (ee) => {
      ee.pointerType === "touch" && O(ee);
    }),
    t.addEventListener(
      "touchmove",
      (ee) => {
        const X = ee.touches[0];
        X && O({ clientX: X.clientX, clientY: X.clientY });
      },
      { passive: !0 },
    ));
  for (const ee of ["pointerup", "pointercancel", "touchend", "touchcancel"])
    t.addEventListener(ee, (X) => {
      (!X.pointerType || X.pointerType === "touch") && k();
    });
  let G = 0;
  const j = new ResizeObserver(() => {
    (clearTimeout(G), (G = setTimeout(w, a ? 150 : 0)));
  });
  j.observe(s);
  const W = new IntersectionObserver(
    ([ee]) => {
      ((f = ee.isIntersecting ? Math.max(ee.intersectionRatio, 0.001) : 0),
        T() ? L() : I(),
        !f && !isReducedMotion() && _ > 0 && ((_ = 0), i == null || i.clear()));
    },
    { threshold: [0, 0.25] },
  );
  (W.observe(s),
    (s._awkRelease = () => {
      var ee;
      (I(),
        clearTimeout(G),
        j.disconnect(),
        W.disconnect(),
        (ee = a == null ? void 0 : a.dispose) == null || ee.call(a),
        (a = null),
        i == null || i.release(),
        (i = null),
        (s._awkWarm = null),
        (s._awkMotionChange = null),
        (s._awkRelease = null),
        // CLONE: Next keeps a left route's DOM (hidden) and shows the same nodes again on back; let them re-initialise.
        delete s.dataset.ready);
    }));
}

/** bundle `lV` (L47112) — used by: scroll/navigation */
export function releaseVisuals(s?: ParentNode | null): void {
  s == null ||
    s.querySelectorAll("canvas[data-visual][data-ready]").forEach((e) => {
      var t;
      return (t = e._awkRelease) == null ? void 0 : t.call(e);
    });
}

/** bundle `sL`: warm the page's visuals one by one in idle time */
function warmVisuals() {
  const s = [...document.querySelectorAll("canvas[data-visual][data-ready]")].filter((n) => n._awkWarm && n.isConnected),
    e = window.requestIdleCallback || ((n) => setTimeout(() => n({ timeRemaining: () => 16 }), 200)),
    t = () => {
      var i;
      const n = s.shift();
      n && ((i = n._awkWarm) == null || i.call(n), e(t, { timeout: 2e3 }));
    };
  e(t, { timeout: 2e3 });
}

/** bundle `QE`, `eT` */
let warmScheduled = !1,
  motionListening = !1;

/** bundle `cV` */
function warmAfterLoad() {
  const s = () => setTimeout(warmVisuals, 3e3);
  document.readyState === "complete" ? s() : window.addEventListener("load", s, { once: !0 });
}

/** CLONE (no bundle counterpart): an element of a route Next keeps hidden after leaving it (its container display:none). */
export const isInHiddenRoute = (e) => {
  const c = e.closest('[data-barba="container"]');
  return !!c && getComputedStyle(c).display === "none";
};

/** bundle `uV` (L47135) — used by: core/page */
export function initVisuals(s: ParentNode = document): void {
  (motionListening ||
    ((motionListening = !0),
    document.addEventListener("awk:motion-change", () => {
      document.querySelectorAll("canvas[data-visual][data-ready]").forEach((e) => {
        var t;
        return (t = e._awkMotionChange) == null ? void 0 : t.call(e);
      });
    })),
    s.querySelectorAll("canvas[data-visual]:not([data-ready])").forEach((e) => isInHiddenRoute(e) || initVisual(e)),
    warmScheduled ? setTimeout(warmVisuals, 3e3) : ((warmScheduled = !0), warmAfterLoad()));
}
