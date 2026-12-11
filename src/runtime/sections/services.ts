// @ts-nocheck
/* eslint-disable */
/**
 * sections/services — services list: active row, folds, counter, ticks
 * Unit: sections · Port of reference/assets/script.pretty.js L45675–45885.
 */
import { gsap } from "@/runtime/core/lib";
import { qsaCached } from "@/runtime/core/dom";
import { setAutoscrollStopAt } from "@/runtime/scroll/autoscroll";
import { isReducedMotion as cn, clamp01 as Ds, splitMaskWords as Lf, readWholeText as $P, hiddenText as YP, kG, DG, OG, zG, HG, VG } from "@/runtime/sections/reveal";

let VE = !1,
  Wy = 0;
function M9() {
  Wy = 0;
  const s = window.innerHeight / 2;
  qsaCached(".services").forEach((e) => {
    C9(e);
    const t = [...e.querySelectorAll(".service")];
    if (!t.length) return;
    if (
      (t.forEach((d) => {
        const f = d.querySelector(":scope > .service__body");
        if (!f || f.parentElement.classList.contains("service__fold")) return;
        const p = document.createElement("div");
        ((p.className = "service__fold"), f.before(p), p.append(f));
      }),
      e._awkFoldWidth !== window.innerWidth)
    ) {
      e._awkFoldWidth = window.innerWidth;
      const d = Math.max(
        0,
        ...t.map((f) => {
          var p;
          return ((p = f.querySelector(".service__body")) == null ? void 0 : p.scrollHeight) || 0;
        }),
      );
      d && e.style.setProperty("--fold-h", `${d}px`);
    }
    const n = [],
      i = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16,
      r = (parseFloat(e.style.getPropertyValue("--fold-h")) || 0) + 1.25 * i;
    let o = 0;
    t.forEach((d, f) => {
      const p = d.getBoundingClientRect(),
        m = d.querySelector(".service__fold"),
        g = m ? m.offsetHeight + (parseFloat(getComputedStyle(m).marginTop) || 0) : 0,
        v = p.top - o;
      o += g;
      const _ = v + (p.height - g + r) / 2,
        x = window.scrollY + _ - s;
      n.push(_);
      const b = f === 0 ? e.closest("section") : null;
      setAutoscrollStopAt(d, b ? Math.min(x, window.scrollY + b.getBoundingClientRect().top) : x);
    });
    const a = 2,
      l = Math.max(
        0,
        n.findLastIndex((d) => d <= s + a),
      ),
      c = n.findIndex((d) => d >= s - a),
      u = c < 0 ? t.length - 1 : c,
      h = Math.min(Math.max(e._awkActive ?? l, l), u);
    e._awkActive !== h &&
      ((e._awkActive = h),
      e.style.setProperty("--i", h),
      eL(e, h, (d) => tL(e, d)),
      A9(e),
      t.forEach((d, f) => d.classList.toggle("is-active", f === h)),
      e.querySelectorAll(".services__ticks span").forEach((d, f) => d.classList.toggle("is-active", f <= h)));
  });
}
const E9 = 0.7,
  hb = 4.7 / E9;
function eL(s, e, t) {
  var r;
  if (!s) return;
  const n = s._awkDigits ?? (s._awkDigits = { x: e, v: 0, target: e, running: !1 });
  if (
    ((n.target = e),
    (n.onStep = t),
    (cn() || n.x === void 0) && ((n.x = e), (n.v = 0)),
    s.style.setProperty("--pos", n.x.toFixed(4)),
    (r = n.onStep) == null || r.call(n, n.x),
    n.running || n.x === e)
  )
    return;
  n.running = !0;
  const i = (o, a) => {
    var u;
    const l = Math.min(0.05, a / 1e3);
    cn() && ((n.x = n.target), (n.v = 0));
    const c = hb * hb * (n.target - n.x) - 2 * hb * n.v;
    ((n.v += c * l),
      (n.x += n.v * l),
      Math.abs(n.target - n.x) < 5e-4 && Math.abs(n.v) < 0.005 && ((n.x = n.target), (n.v = 0), (n.running = !1), gsap.ticker.remove(i)),
      s.style.setProperty("--pos", n.x.toFixed(4)),
      (u = n.onStep) == null || u.call(n, n.x));
  };
  gsap.ticker.add(i);
}
const T9 = 0.35;
function tL(s, e) {
  ((s._awkPos = e),
    s.querySelectorAll(".service").forEach((t, n) => {
      const i = Math.max(0, 1 - Math.abs(e - n));
      t.style.setProperty("--open", Math.max(i, t._awkPeek || 0).toFixed(4));
    }));
}
function A9(s) {
  if (s._awkPeekBound || !window.matchMedia("(hover: hover)").matches) return;
  s._awkPeekBound = !0;
  let e = null,
    t = !1;
  const n = (r, o) => {
      const a = cn() ? 1 : 1 - Math.exp(-(o / 1e3) / (T9 / 3));
      let l = !0;
      (s.querySelectorAll(".service").forEach((c) => {
        const u = c === e ? 1 : 0,
          h = (c._awkPeek || 0) + (u - (c._awkPeek || 0)) * a;
        ((c._awkPeek = Math.abs(u - h) < 0.002 ? u : h), c._awkPeek !== u && (l = !1));
      }),
        tL(s, s._awkPos ?? 0),
        l && ((t = !1), gsap.ticker.remove(n)));
    },
    i = (r) => {
      r !== e && ((e = r), t || ((t = !0), gsap.ticker.add(n)));
    };
  (s.addEventListener("pointermove", (r) => {
    var o, a;
    r.pointerType !== "touch" && i(((a = (o = r.target).closest) == null ? void 0 : a.call(o, ".service")) || null);
  }),
    s.addEventListener("pointerleave", () => i(null)));
}
const WE = 0.95,
  R9 = 0.45;
function C9(s) {
  const e = s.querySelector(".services__aside"),
    t = s.querySelector(".services__counter");
  if (!e || !t) return;
  const n = window.innerHeight,
    i = e.getBoundingClientRect().top,
    r = cn() ? 1 : Math.min(1, Math.max(0, (n * WE - i) / (n * (WE - R9)))),
    o = 1 - (1 - r) * (1 - r);
  (t.style.setProperty("--enter", (1 - o).toFixed(4)), (e.style.opacity = o.toFixed(4)));
}
function P9() {
  var e;
  const s = () => {
    Wy || (Wy = requestAnimationFrame(M9));
  };
  (VE ||
    ((VE = !0),
    window.addEventListener("scroll", s, { passive: !0 }),
    window.addEventListener("resize", s, { passive: !0 }),
    (e = document.fonts) == null ||
      e.ready.then(() => {
        (document.querySelectorAll(".services").forEach((t) => {
          t._awkFoldWidth = 0;
        }),
          s());
      })),
    s());
}
function nL(s, e) {
  let t = null,
    n = "idle",
    i = null,
    r = !1,
    o = () => {};
  const a = () =>
      document.documentElement.classList.contains("reduce-motion") || document.documentElement.classList.contains("intro-pending"),
    l = () => gsap.set(e, { clearProps: "opacity,transform" }),
    c = () => {
      (o(), (s.hidden = !r), (s.inert = !r));
    },
    u = () => {
      if ((c(), !r || a())) {
        ((t = null), (n = "idle"), l());
        return;
      }
      ((n = "entering"),
        (t = gsap.fromTo(
          e,
          { opacity: 0, yPercent: 115 },
          {
            ...kG,
            onComplete: () => {
              ((t = null), (n = "idle"), l());
            },
          },
        )));
    },
    h = (d) => {
      var f;
      (f = d.detail) != null && f.reduced && (t == null || t.kill(), (t = null), (n = "idle"), c(), l());
    };
  return (
    document.addEventListener("awk:motion-change", h),
    {
      update(d, f, p = () => {}, m = !1) {
        const g = m || a();
        if (!(!m && i === d && !(g && t))) {
          if (((i = d), (r = f), (o = p), f || (s.inert = !0), g)) {
            (t == null || t.kill(), (t = null), (n = "idle"), c(), l());
            return;
          }
          if (n !== "leaving") {
            if ((t == null || t.kill(), s.hidden)) {
              u();
              return;
            }
            ((n = "leaving"), (s.inert = !0), (t = gsap.to(e, { ...DG, onComplete: u })));
          }
        }
      },
      destroy() {
        (document.removeEventListener("awk:motion-change", h), t == null || t.kill(), (t = null), (n = "idle"), l());
      },
    }
  );
}
export { P9 as initServices, nL as createLineSwap, eL as animateDigits };
