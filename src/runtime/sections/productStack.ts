// @ts-nocheck
/* eslint-disable */
/**
 * sections/productStack — home products stack/stage cards
 * Unit: sections · Port of reference/assets/script.pretty.js L45238–45452.
 */
import { qsaCached } from "@/runtime/core/dom";
import { setAutoscrollStopAt } from "@/runtime/scroll/autoscroll";
import { matrixOf } from "@/runtime/gl/scene";
import { createSurfaceLayer, createPageSurface } from "@/runtime/gl/surfaceShader";
import { isReducedMotion as cn, clamp01 as Ds, splitMaskWords as Lf, readWholeText as $P, hiddenText as YP, kG, DG, OG, zG, HG, VG } from "@/runtime/sections/reveal";

const r9 = 2.5,
  o9 = 16;
let FE = !1,
  No = 0;
const OE = (s, e) => {
  if (!s) return null;
  let t = s.querySelector(`:scope > .${e}`);
  return (t || ((t = document.createElement("span")), (t.className = e), t.append(...s.childNodes), s.append(t)), t);
};
function a9(s) {
  var n;
  const e = s.querySelector(".product-panel__text");
  if (!e) return;
  ((n = s._awkTextSplit) == null || n.restore(),
    (s._awkTextSplit = Lf(e)).lines.forEach((i, r) => i.forEach((o) => o.parentElement.style.setProperty("--row", String(r)))));
}
const l9 = 0.75,
  NE = 0.05,
  c9 = 1,
  u9 = 0.15;
function h9(s, e, t, n) {
  var c, u;
  const i = n * l9,
    r = e.landed > e.top && e.landed < i - n * u9 ? e.landed : e.top,
    o = document.activeElement,
    a = !!(o && o !== document.body && s.contains(o) && o.matches(":focus-visible")),
    l = cn() || a ? 1 : Ds((i - t) / Math.max(1, i - r));
  s._awkArrive !== l &&
    ((s._awkArrive = l),
    s.style.setProperty("--arrive", l.toFixed(4)),
    (u = (c = Kw(s)) == null ? void 0 : c._awkReveal) == null || u.call(c, Ds((l - NE) / (c9 - NE))));
}
const Kw = (s) => s.querySelector("canvas[data-visual]");
function Vy(s, e) {
  var t, n;
  s.classList.contains("is-screen") !== e &&
    (s.classList.toggle("is-screen", e), (n = (t = Kw(s)) == null ? void 0 : t._awkWake) == null || n.call(t));
}
function d9(s) {
  var a;
  if ((a = s._awkCards) != null && a.stage.isConnected) return s._awkCards;
  const e = s.querySelector(".product-stage"),
    t = e ? [...e.querySelectorAll(":scope > .product-panel")] : [];
  if (!t.length) return null;
  (s.style.setProperty("--cards", String(t.length)),
    t.forEach((l, c) => {
      (l.style.setProperty("--i", String(c)),
        l.dataset.surfaceLayer &&
          !l._awkSurface &&
          !l.querySelector(":scope > .surface-layer") &&
          ((l._awkSurface = createPageSurface(l, l.dataset.surfaceLayer)),
          l._awkSurface ? l.classList.add("has-page-surface") : createSurfaceLayer(l, l.dataset.surfaceLayer)),
        Vy(l, !0),
        OE(l.querySelector(".product-panel__name"), "product-panel__name-line"),
        OE(l.querySelector(".product-panel__status"), "product-panel__status-line"));
    }),
    e.classList.add("is-ready"));
  const n = { stack: s, stage: e, panels: t, depth: [], measured: !1 },
    i = () => {
      var d;
      const [l, ...c] = t.map(Kw).filter(Boolean);
      (d = l == null ? void 0 : l._awkWarm) == null || d.call(l);
      const u = window.requestIdleCallback || ((f) => setTimeout(f, 200)),
        h = () => {
          var p;
          const f = c.shift();
          f && (f.isConnected && ((p = f._awkWarm) == null || p.call(f)), u(h, { timeout: 1500 }));
        };
      u(h, { timeout: 1500 });
    },
    r = new IntersectionObserver(
      (l) => {
        l.some((c) => c.isIntersecting) && (r.disconnect(), i());
      },
      { rootMargin: `${OG * 100}% 0px` },
    );
  r.observe(e);
  const o = new ResizeObserver(() => {
    if (!e.isConnected) {
      o.disconnect();
      return;
    }
    ((n.measured = !1), No || (No = requestAnimationFrame(sf)));
  });
  return (
    t.forEach((l) => o.observe(l)),
    e.addEventListener("focusin", () => {
      No || (No = requestAnimationFrame(sf));
    }),
    e.addEventListener("focusout", () => {
      No || (No = requestAnimationFrame(sf));
    }),
    (s._awkCards = n),
    n
  );
}
function f9(s) {
  let e = parseFloat(getComputedStyle(s.stage).paddingTop) || 0;
  const t = s.stage.closest("section"),
    n = t ? s.stage.getBoundingClientRect().top - t.getBoundingClientRect().top : 1 / 0;
  ((s.cards = s.panels.map((i) => {
    i.style.removeProperty("--card-at");
    const r = getComputedStyle(i),
      o = i.offsetHeight;
    e += parseFloat(r.marginTop) || 0;
    let a = parseFloat(r.top) || 0;
    const l = window.innerHeight - o9 - o;
    l < a && ((a = l), i.style.setProperty("--card-at", `${a}px`));
    const c = { top: a, height: o, place: e, landed: n + e };
    return ((e += o + (parseFloat(r.marginBottom) || 0)), a9(i), c);
  })),
    (s.measured = !0));
}
function sf() {
  ((No = 0),
    qsaCached(".product-stack").forEach((s) => {
      const e = d9(s);
      if (!e) return;
      e.measured || f9(e);
      const t = e.stage.getBoundingClientRect().top;
      e.panels.forEach((o, a) => setAutoscrollStopAt(o, window.scrollY + t + e.cards[a].place - e.cards[a].top));
      const n = s.getBoundingClientRect();
      if (n.bottom < -window.innerHeight || n.top > window.innerHeight * 2) return;
      const i = e.panels.map((o) => o.getBoundingClientRect().top),
        r = window.innerHeight;
      (e.panels.forEach((o, a) => {
        h9(o, e.cards[a], i[a], r);
        const { height: l } = e.cards[a];
        let c = 0;
        for (let u = a + 1; u < e.panels.length; u++) {
          const h = e.cards[u].top - e.cards[a].top;
          c += Ds((i[a] + l - i[u]) / Math.max(1, l - h));
        }
        ((c = Math.min(r9, c)),
          e.depth[a] !== c && ((e.depth[a] = c), o.style.setProperty("--depth", c.toFixed(4))),
          c >= 1 ? Vy(o, !1) : c < 0.98 && Vy(o, !0));
      }),
        p9(e.panels));
    }));
}
const ub = "4rem";
function p9(s) {
  s.forEach((e, t) => {
    const n = s[t + 1];
    let i = "";
    if (n && e.classList.contains("has-page-surface")) {
      const r = matrixOf(e),
        o = matrixOf(n).transformPoint(new DOMPoint(n.offsetWidth / 2, 0, 0, 1)),
        a = m9(r, o.x / o.w, o.y / o.w),
        l = a ? e.offsetHeight - a.y : 0;
      l > 0 && (i = `inset(-${ub} -${ub} ${l.toFixed(1)}px -${ub})`);
    }
    e.style.clipPath !== i && (e.style.clipPath = i);
  });
}
function m9(s, e, t) {
  const n = s,
    i = n.m11,
    r = n.m21,
    o = n.m41,
    a = n.m12,
    l = n.m22,
    c = n.m42,
    u = n.m14,
    h = n.m24,
    d = n.m44,
    f = i * (l * d - c * h) - r * (a * d - c * u) + o * (a * h - l * u);
  if (!f) return null;
  const p = ((l * d - c * h) * e + (o * h - r * d) * t + (r * c - o * l)) / f,
    m = ((c * u - a * d) * e + (i * d - o * u) * t + (o * a - i * c)) / f,
    g = ((a * h - l * u) * e + (r * u - i * h) * t + (i * l - r * a)) / f;
  return g ? { x: p / g, y: m / g } : null;
}
let UE = !1;
function g9() {
  UE ||
    ((UE = !0),
    document.addEventListener("focusin", (s) => {
      var t, n;
      const e = (n = (t = s.target).closest) == null ? void 0 : n.call(t, "[data-focus-stop]");
      if (!(!e || !s.target.matches(":focus-visible"))) {
        for (let i = s.target.parentElement; i && i !== document.body; i = i.parentElement) {
          if (!i.scrollLeft && !i.scrollTop) continue;
          const r = getComputedStyle(i);
          ((r.overflowX === "hidden" || r.overflowX === "clip") && (i.scrollLeft = 0),
            (r.overflowY === "hidden" || r.overflowY === "clip") && (i.scrollTop = 0));
        }
        requestAnimationFrame(() => {
          const i = parseFloat(e.dataset.autoscrollStopAt);
          !Number.isFinite(i) ||
            Math.abs(i - window.scrollY) < 2 ||
            (window.lenis ? window.lenis.scrollTo(i, { immediate: !0, force: !0 }) : window.scrollTo(0, i));
        });
      }
    }));
}
function v9() {
  const s = () => {
    No || (No = requestAnimationFrame(sf));
  };
  (FE ||
    ((FE = !0),
    window.addEventListener("scroll", s, { passive: !0 }),
    window.addEventListener(
      "resize",
      () => {
        (document.querySelectorAll(".product-stack").forEach((e) => {
          e._awkCards && (e._awkCards.measured = !1);
        }),
          s());
      },
      { passive: !0 },
    )),
    s());
}
export { sf as updateProductStack, g9 as initFocusStops, v9 as initProductStack };
