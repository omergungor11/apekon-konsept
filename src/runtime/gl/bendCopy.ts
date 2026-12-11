// @ts-nocheck
/**
 * gl/bendCopy — utils/awkBendCopy.js: text copies drawn on bent sheets
 * Unit: gl-surfaces · Port of reference/assets/script.pretty.js L48160–48441.
 *
 * Ported verbatim from the bundle (control flow, constants and GLSL unchanged); minified local names are kept so each
 * line can be diffed against the bundle. Exported names are the cross-module contract (docs/SYMBOLS.md).
 * Client-only module (loaded through src/runtime/boot.ts).
 */
/* eslint-disable */
import { Vector3 as B, Vector4 as Bt, Mesh as Ct, ShaderMaterial as un, CanvasTexture as Zf, LinearFilter as Zt } from "three";
import { TRIANGLE_ARRIVAL_GLSL as BP } from "./surfaceShader";
import {
  getRenderer as mr,
  addPageObject as ap,
  placeAtRect as u1,
  pageBendGeometry as o1,
  PAGE_BEND_VERTEX as r1,
  getFrameId as qL,
  getCursorUniform as f1,
} from "@/runtime/gl/scene";

// bundle `WV` … `QV`, `hT` (L48160–48426), `e6` (L48427)
const WV = `precision highp float;
#define INK 1.6
uniform sampler2D map;
uniform vec4 tint;  // its colour, its opacity included
uniform vec4 clip;  // the masks it shows through: left, bottom, right, top on the layer (CSS px, y up)
// A triangle reveal it shows through (its sheet's _awkOrbReveal, core/awkThreeScene.js revealWithOrb): the grid's
// triangles (30 CSS px, from the screen's bottom left) whose centres a front from (x, y) has reached (z, CSS px; with a
// little noise), w the screen's height; w 0: none. (Not z < 0: a front still short of the centre, as it is for the
// first frames of the reveal, shows nothing, not the whole text.) Its triangles arrive as the surface's under it do
// (components/awkSurfaceShader.js, TRIANGLE_ARRIVAL; arrivalTime its clock, seconds), so the two arrive together.
uniform vec4 reveal;
uniform float arrivalTime;
uniform vec3 arrivalCursor; // the mouse, its arriving triangles shifting away from it (core/awkThreeScene.js cursorPush)
varying vec2 vUv;
varying vec2 vPagePoint;
${BP}
void main(){
  if(vPagePoint.x<clip.x||vPagePoint.x>clip.z||vPagePoint.y<clip.y||vPagePoint.y>clip.w)discard;
  float shown=1.;
  if(reveal.w>0.){
    shown=triangleArrival(vec2(vPagePoint.x,reveal.w+vPagePoint.y),reveal,arrivalTime,arrivalCursor);
    if(shown<=0.)discard;
  }
#ifdef SOLID
  float a=1.;
#else
  // Its edges thinned to the page's weight: blended straight, the canvas's antialiased letters came out about a fifth
  // heavier than the page sets them.
  float a=pow(texture2D(map,vUv).a,INK);
#endif
  gl_FragColor=vec4(tint.rgb,tint.a*a*shown);
}`,
  qV = [-1e6, -1e6, 1e6, 1e6];
function lL(s) {
  const e = (s.match(/[\d.]+/g) || []).map(Number);
  return e.length < 3 ? [0, 0, 0, 0] : [e[0] / 255, e[1] / 255, e[2] / 255, e.length > 3 ? e[3] : 1];
}
const cL = (s) => `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`,
  XV = (s) => [...s.childNodes].some((e) => e.nodeType === Node.TEXT_NODE && e.textContent.trim()),
  YV = (s) => !s.firstElementChild && !s.textContent.trim() && lL(getComputedStyle(s).backgroundColor)[3] > 0;
function $V(s) {
  const e = [],
    t = (n) => {
      if (n instanceof SVGSVGElement) {
        e.push({ el: n, kind: "icon" });
        return;
      }
      (XV(n) ? e.push({ el: n, kind: "text" }) : YV(n) && e.push({ el: n, kind: "fill" }), [...n.children].forEach(t));
    };
  return (t(s), e);
}
const KV = 0.35;
function jV(s, e, t, n) {
  const i = getComputedStyle(s),
    r = e.height / t,
    o = KV * parseFloat(i.fontSize),
    a = document.createElement("canvas");
  ((a._awkRoom = o / Math.max(1, r)),
    (a.width = Math.max(1, Math.ceil((e.width / t) * n))),
    (a.height = Math.max(1, Math.ceil((r + 2 * o) * n))));
  const l = a.getContext("2d", { willReadFrequently: !0 });
  (l.scale(n, n), (l.font = cL(i)), (l.fillStyle = "#fff"), (l.textBaseline = "alphabetic"));
  const c = i.textTransform === "uppercase",
    u = i.textTransform === "lowercase",
    h = document.createRange();
  return (
    s.childNodes.forEach((d) => {
      if (d.nodeType !== Node.TEXT_NODE) return;
      const f = d.textContent;
      for (let p = 0; p < f.length; p++) {
        let m = f[p];
        if (!m.trim()) continue;
        (h.setStart(d, p), h.setEnd(d, p + 1));
        const g = h.getClientRects()[0];
        if (!g) continue;
        c ? (m = m.toUpperCase()) : u && (m = m.toLowerCase());
        const v = l.measureText(m).fontBoundingBoxAscent;
        l.fillText(m, (g.left - e.left) / t, (g.top - e.top) / t + o + v);
      }
    }),
    a
  );
}
function JV(s, e, t, n) {
  const i = e.width / t,
    r = e.height / t,
    o = s.cloneNode(!0);
  (o.setAttribute("xmlns", "http://www.w3.org/2000/svg"),
    o.setAttribute("width", String(i)),
    o.setAttribute("height", String(r)),
    o.setAttribute("color", "#fff"),
    (o.style.color = "#fff"));
  const a = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(o)], { type: "image/svg+xml" }));
  return new Promise((l) => {
    const c = new Image();
    ((c.onload = () => {
      const u = document.createElement("canvas");
      ((u.width = Math.max(1, Math.ceil(i * n))),
        (u.height = Math.max(1, Math.ceil(r * n))),
        u.getContext("2d", { willReadFrequently: !0 }).drawImage(c, 0, 0, u.width, u.height),
        URL.revokeObjectURL(a),
        l(u));
    }),
      (c.onerror = () => {
        (URL.revokeObjectURL(a), l(null));
      }),
      (c.src = a));
  });
}
function vb(s, e, t, n) {
  const i = t.kind === "fill",
    r = n ? new Zf(n) : null;
  r && ((r.generateMipmaps = !1), (r.minFilter = Zt));
  const o = {
      map: { value: r },
      tint: { value: new Bt() },
      clip: { value: new Bt(...qV) },
      reveal: { value: new Bt(0, 0, 0, 0) },
      arrivalTime: { value: 0 },
      arrivalCursor: { value: new B() },
      pageBend: { value: new B() },
    },
    a = new un({
      defines: i ? { SOLID: "" } : {},
      vertexShader: r1,
      fragmentShader: WV,
      uniforms: o,
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
    }),
    l = t.el.getBoundingClientRect(),
    c = new Ct(o1(Math.max(l.width, t.el.offsetWidth || 0)), a);
  c.frustumCulled = !1;
  const u = [];
  for (let f = t.el.parentElement; f && f !== s; f = f.parentElement) {
    const p = getComputedStyle(f);
    p.display !== "contents" && (p.overflowX !== "visible" || p.overflowY !== "visible") && u.push(f);
  }
  let h = null;
  const d = ap(
    c,
    () => {
      if (!s.isConnected) return (h && queueMicrotask(h), !1);
      if (!s._awkBent || !t.el.isConnected || t.el.closest("[data-triangle-hidden]")) return !1;
      const f = QV(s),
        p = t.el.getBoundingClientRect();
      if (!p.width || !p.height) return !1;
      const m = f.opacity * hL(t.el, e);
      if (!m) return !1;
      const g = getComputedStyle(t.el),
        [v, _, x, b] = lL(i ? g.backgroundColor : g.color);
      if (!(b * m)) return !1;
      o.tint.value.set(v, _, x, b * m);
      let [S, T, E, w] = [-1e6, -1e6, 1e6, 1e6];
      for (const O of u) {
        const k = ZV(O);
        ((S = Math.max(S, k.left)), (T = Math.max(T, k.top)), (E = Math.min(E, k.right)), (w = Math.min(w, k.bottom)));
      }
      if (E <= S || w <= T) return !1;
      const { x: A, y: R } = f.origin;
      o.clip.value.set(S - A, -(w - R), E - A, -(T - R));
      const L = s._awkOrbReveal;
      (L ? o.reveal.value.set(L.x, L.y, L.reach, L.height) : (o.reveal.value.w = 0),
        (o.arrivalTime.value = (performance.now() / 1e3) % 1e3),
        o.arrivalCursor.value.copy(f1()));
      const I = ((n == null ? void 0 : n._awkRoom) || 0) * p.height;
      return (u1(c, { x: p.left - A, y: p.top - R - I, w: p.width, h: p.height + 2 * I }), !0);
    },
    t.el,
  );
  return (
    (h = () => {
      h && ((h = null), d(), r == null || r.dispose(), c.geometry.dispose(), a.dispose());
    }),
    () => (h == null ? void 0 : h())
  );
}
const td = { at: -1, chains: new Map(), boxes: new Map() };
function uL() {
  const s = qL();
  return (td.at !== s && ((td.at = s), td.chains.clear(), td.boxes.clear()), td);
}
function hL(s, e) {
  if (!s || s === e) return 1;
  const { chains: t } = uL();
  let n = t.get(s);
  return (n === void 0 && ((n = parseFloat(getComputedStyle(s).opacity)), n && (n *= hL(s.parentElement, e)), t.set(s, n)), n);
}
const ZV = (s) => {
  const { boxes: e } = uL();
  let t = e.get(s);
  return (t || e.set(s, (t = s.getBoundingClientRect())), t);
};
function QV(s) {
  var i;
  const e = qL();
  if (((i = s._awkCopyFrame) == null ? void 0 : i.at) === e) return s._awkCopyFrame;
  const t = mr().domElement.getBoundingClientRect();
  let n = 1;
  for (let r = s; r && r !== document.documentElement; r = r.parentElement) n *= parseFloat(getComputedStyle(r).opacity) || 0;
  return ((s._awkCopyFrame = { at: e, origin: { x: t.left, y: t.top }, opacity: n }), s._awkCopyFrame);
}
function hT(s) {
  if (s._awkBendReady) return;
  let e = [],
    t = !0,
    n = !1;
  const i = async () => {
      var g, v;
      if (((n = !0), await ((g = document.fonts) == null ? void 0 : g.ready), !s.isConnected)) return;
      ((t = !1), e.splice(0).forEach((_) => _()));
      const h = s.getBoundingClientRect().width / s.offsetWidth || 1,
        d = ((v = mr()) == null ? void 0 : v.getPixelRatio()) || 1,
        f = [],
        p = [...s.querySelectorAll("[data-bend-copy]")].map((_) => [_, $V(_)]),
        m = new Set(p.flatMap(([, _]) => _.filter((x) => x.kind === "text").map((x) => cL(getComputedStyle(x.el)))));
      if (
        (await Promise.all(
          [...m].map((_) => {
            var x;
            return (x = document.fonts) == null ? void 0 : x.load(_).catch(() => {});
          }),
        ),
        !!s.isConnected)
      ) {
        for (const [_, x] of p)
          for (const b of x) {
            const S = b.el.getBoundingClientRect();
            if (b.kind === "fill") {
              f.push(vb(s, _, b, null));
              continue;
            }
            if (!(S.width < 2 || S.height < 2))
              if (b.kind === "text") f.push(vb(s, _, b, jV(b.el, S, h, d)));
              else {
                const T = await JV(b.el, S, h, d);
                T && s.isConnected && f.push(vb(s, _, b, T));
              }
          }
        ((e = f), (n = !1), t && r());
      }
    },
    r = () => {
      ((t = !0),
        !n &&
          ((n = !0),
          (window.requestIdleCallback || ((u) => setTimeout(u, 100)))(
            () => {
              ((n = !1), i());
            },
            { timeout: 500 },
          )));
    },
    o = new MutationObserver(() => r());
  s.querySelectorAll("[data-bend-copy]").forEach((u) => o.observe(u, { childList: !0, subtree: !0, characterData: !0 }));
  let a = s.offsetWidth,
    l = s.offsetHeight;
  const c = new ResizeObserver(() => {
    if (!s.isConnected) {
      (c.disconnect(), o.disconnect(), e.splice(0).forEach((u) => u()));
      return;
    }
    (s.offsetWidth === a && s.offsetHeight === l) || ((a = s.offsetWidth), (l = s.offsetHeight), r());
  });
  (c.observe(s), (s._awkBendReady = () => !t && !n), r());
}
function e6() {
  if (!mr()) return;
  document.querySelectorAll("[data-bend][data-orb-reveal]").forEach((e) => hT(e));
  const s = new IntersectionObserver(
    (e) => {
      e.filter((t) => t.isIntersecting).forEach((t) => {
        (s.unobserve(t.target), hT(t.target));
      });
    },
    { rootMargin: "100% 0px" },
  );
  document.querySelectorAll("[data-bend]").forEach((e) => {
    e._awkBendReady || s.observe(e);
  });
}

export { e6 as initBendCopies };
