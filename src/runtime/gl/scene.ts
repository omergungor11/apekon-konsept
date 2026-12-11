// @ts-nocheck
/**
 * gl/scene — core/awkThreeScene.js: renderer, orb, environment, particles, lens, orb reveal, bend, page objects,
 * scroll handler (Ac).
 * Unit: gl-scene · Port of reference/assets/script.pretty.js L51590–53583.
 *
 * Ported verbatim from the bundle (control flow, constants, easings and GLSL unchanged); the minified local names are
 * kept so every line can be diffed against the bundle (bundle name = local name, so each top-level symbol carries its
 * own `bundle` note). Library/other-unit names are bound to their bundle aliases by the imports below
 * (docs/SPEC.md §5, docs/SYMBOLS.md). Exported names are the cross-module contract (docs/SYMBOLS.md), see the end of
 * the file. Client-only module (loaded through src/runtime/boot.ts).
 */
/* eslint-disable */
import * as $8 from "three";
import {
  Vector3 as B,
  Vector2 as be,
  Matrix4 as Mt,
  Quaternion as $n,
  Euler as Ks,
  Color as We,
  MathUtils as Tt,
  Scene as ss,
  Fog as $f,
  Mesh as Ct,
  Points as dv,
  PerspectiveCamera as qn,
  OrthographicCamera as ua,
  WebGLRenderer as rp,
  WebGLRenderTarget as zn,
  BufferGeometry as Pt,
  BufferAttribute as sn,
  PlaneGeometry as Mi,
  IcosahedronGeometry as np,
  ShaderMaterial as un,
  LoadingManager as Tv,
  setConsoleFunction as e2,
  SRGBColorSpace as Fn,
  LinearSRGBColorSpace as On,
  ACESFilmicToneMapping as Dr,
  NoToneMapping as hr,
  EquirectangularReflectionMapping as vc,
  HalfFloatType as An,
  DoubleSide as Us,
  NoBlending as ur,
  AdditiveBlending as Rg,
  CustomBlending as pl,
  OneFactor as Es,
  OneMinusSrcAlphaFactor as rs,
} from "three";
import { EffectComposer as w4 } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass as eE } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass as dP } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { EXRLoader as m4 } from "three/examples/jsm/loaders/EXRLoader.js";
import { gsap as je, ScrollTrigger as wt } from "@/runtime/core/lib";
import { qsaCached as Si } from "@/runtime/core/dom";
import { EASE_OUT as kn } from "@/runtime/core/ease";
import { updateFrame as Zw } from "@/runtime/core/page";
import { lenis as Mn } from "@/runtime/core/scroll";
import { AwkCursor as rn } from "@/runtime/chrome/cursor";
import { AwkAudioPlayer as Yn } from "@/runtime/chrome/player";
import { LENS_BEND_GLSL as kv, LENS_EDGE_BLUR_GLSL as Bw, sceneSeconds as fP } from "./lens";
import { DeviceOrientationControls as Q8 } from "./deviceOrientationControls";
import {
  WAVE_SPEED as bc,
  BACKGROUND_SHADER_PATCHES as eg,
  POST_FRAGMENT as EH,
  FULLSCREEN_VERTEX as tl,
  POST_DEBUG as TH,
  createShaderBackground as DH,
} from "./backgroundWaves";
import { TRIANGLE_REVEAL_GLSL as g0, createRevealUniforms as yP, fitRevealToModel as xP } from "./triangleGrid";
import { HOVER_TRAIL_GLSL as Ny, PointerTrail as wP, easeInOutQuad as SP } from "./viewHelpers";
import { setAutoscrollStopAtRaw as FP, EDGE_ARC_SPAN as UP, getScrollFlow as vG } from "@/runtime/scroll/autoscroll";
import { loopBottomProgress as AW, loopTopProgress as RW } from "@/runtime/scroll/loop";
import { STATEMENT_BLUR_PX as CL, getStatementProgress as LW } from "@/runtime/sections/statement";

const ps = { targetRotationX: 0, targetRotationY: 0, lastPointerMoveTime: 0 },
  sg = { pointerIdleThreshold: 1e3, easingFactor: 0.1 },
  OT = 0.0785;
let NT = 0,
  UT = 0;
function BT(s) {
  const e = s.touches ? s.touches[0].clientX : s.clientX,
    t = s.touches ? s.touches[0].clientY : s.clientY,
    n = e - NT,
    i = t - UT;
  ((NT = e), (UT = t));
  const r = n * 8e-4,
    o = i * 8e-4,
    a = Math.hypot(o, r),
    l = a > 0 ? (OT * Math.tanh(a / OT)) / a : 0;
  ((ps.targetRotationY = r * l), (ps.targetRotationX = o * l), (ps.lastPointerMoveTime = Date.now()));
}
function zT() {
  ((ps.targetRotationX = 0), (ps.targetRotationY = 0));
}
let Dt;
const C0 = { value: 1 },
  IW = 0.6,
  HT = 0.05,
  GT = 0.5;
e2((s, e, ...t) => {
  if (s === "warn" && e.includes("Program Info Log")) {
    const n = t
      .map(String)
      .join(
        `
`,
      )
      .split(
        `
`,
      )
      .map((i) => i.trim())
      .filter(Boolean);
    if (n.length && n.every((i) => i.includes("warning X4122"))) return;
  }
  (console[s] || console.log)(e, ...t);
});
let Nt = null,
  PL = !1;
function kW(s, e) {
  ((Nt = s), (PL = e));
}
const Qi = Yn.getInstance();
let Em,
  LL,
  rg = null,
  Mu,
  tn,
  Lt,
  ce,
  Jo,
  Je,
  Rt,
  an;
const IL = 3.2,
  kr = new wP({ onlyMoving: !0 }),
  Sr = { ...yP(), ...kr.uniforms, uWave: { value: new B(0, 0, -1) } };
let Fs = null,
  Lr = null;
const rf = 1;
let ja = 1,
  Tm = null;
const Mb = [4, 9],
  DW = 0.5,
  FW = 0.9,
  OW = 0.2,
  NW = 12;
let VT = 0,
  WT = 0,
  Rd = null;
const Gr = { size: new B(), canvas: new be() };
let og,
  Ri,
  dl,
  P0,
  ka = null,
  L0 = null,
  Co = null,
  Eu = null,
  s1 = 1;
const UW = 0.65;
let kL = !1;
const BW = 0.3,
  zW = 0.6;
let I0 = 0,
  Ta = null,
  Bf = null,
  bi = null;
const HW = `precision highp float;
uniform sampler2D map;
uniform vec2 pointer;     // the background's eased pointer, 0..1, y up
uniform float interaction; // how fast it moves, 0..1
uniform float time;
uniform float scroll;     // the scroll's speed, 0..1, eased
varying vec2 vUv;
#define LENS_TEX(uv) texture2D(map,uv)
#define LENS_KEEP
${kv}
${Bw}
void main(){
    gl_FragColor=vec4(lensSample(vUv,pointer,interaction,scroll,time).rgb,1.);
}`,
  DL = `precision highp float;
uniform sampler2D map;
uniform vec2 pointer;
uniform float interaction;
uniform float time;
uniform float scroll;
uniform float amount;
varying vec2 vUv;
#define LENS_TEX(uv) texture2D(map,uv)
${kv}
${Bw.replace("float bend=lensBend(uv,pointer,interaction,scroll,time);", "float bend=lensBend(uv,pointer,interaction,scroll,time)*amount;")}
void main(){
    gl_FragColor=lensSample(vUv,pointer,interaction,scroll,time);
}`,
  GW = 1,
  FL = 0.35;
let Aa, nr;
const VW = 0.9,
  WW = 0.45,
  qW = 2.04,
  qT = 0.17,
  XT = 0.34;
function Eb(s) {
  const e = (n) => VW + (n - WW) / s,
    t = qW / s;
  return { breakFrom: e(0), breakTo: e(0) + t, waveFrom: e(qT), waveTo: e(qT) + t, aboutFrom: e(XT), aboutTo: e(XT) + t };
}
let ag = 0;
const XW = 0.55,
  YW = 1.2;
let lg = 0;
const Tb = 150;
function $W(s, e, t) {
  let n = !1;
  (s.forEach((i) => {
    const r = i._awkRevealHold || 0,
      o = i._awkRevealRoom || 0,
      a = i.getBoundingClientRect().top - r;
    if (t > 0) {
      const c = Math.max(0, Math.round(t - (a + window.scrollY - o)));
      Math.abs(c - o) > 1 && ((i._awkRevealRoom = c), (i.style.marginTop = c ? `${c}px` : ""), (n = !0));
    }
    const l = e && !n ? -Math.max(0, a) : 0;
    (Math.abs(l - r) > 0.25 || (!l && r)) && ((i._awkRevealHold = l), (i.style.translate = l ? `0 ${l.toFixed(1)}px` : ""));
  }),
    n && requestAnimationFrame(() => wt.refresh()));
}
const Mo = 30,
  Am = Mo * 0.8660254,
  YT = 60,
  $T = 50,
  KW = (s, e) => {
    const t = Math.sin(s * 127.1 + e * 311.7) * 43758.5453;
    return t - Math.floor(t);
  };
function jW(s, e, t, n) {
  const i = Si("[data-orb-reveal]");
  if (!i.length) return;
  $W(i, s && e > 0 && e < 1, n);
  const r = !s || e >= 1,
    o = s && e <= 0,
    a = window.innerWidth,
    l = window.innerHeight;
  let c = null;
  if (!r && !o) {
    const h = t - YT,
      d = a / 2,
      f = l / 2;
    c = [];
    const p = (m, g, v, _) => Math.hypot(m - d, g - f) + (KW(v, _) - 0.5) * $T < h;
    for (let m = 0; m * Am < l; m++) {
      const g = (m % 2) / 2,
        v = m * Am,
        _ = v + Am;
      if (Math.min(Math.abs(v - f), Math.abs(_ - f)) > h + $T && !(v <= f && _ >= f)) continue;
      const x = Math.floor(-g) - 1,
        b = Math.ceil(a / Mo - g) + 1;
      let S = null;
      const T = () => {
        S && (c.push(S), (S = null));
      };
      for (let E = x; E <= b; E++)
        for (const w of [0, 1]) {
          const A = (E + g + 0.5 + w * 0.5) * Mo,
            R = v + Am * (w ? 2 / 3 : 1 / 3);
          if (!p(A, R, E * 2 + w, m)) {
            T();
            continue;
          }
          const L = w ? (E + g + 1) * Mo : (E + g) * Mo,
            I = (E + g + 0.5) * Mo,
            O = (E + g + 1) * Mo,
            k = w ? (E + g + 1.5) * Mo : (E + g + 0.5) * Mo;
          S ? ((S.br = O), (S.tr = k)) : (S = { yb: v, yt: _, bl: L, tl: I, br: O, tr: k });
        }
      T();
    }
  }
  const u = s && !r && !o;
  (i.forEach((h) => {
    ((h._awkCopies = u),
      (h._awkOrbReveal = u
        ? { x: a / 2, y: l / 2, reach: t - YT, height: l, lens: s1 }
        : o
          ? { x: a / 2, y: l / 2, reach: -1e6, height: l }
          : null));
  }),
    i.forEach((h) => {
      let d = "";
      if (o) d = "polygon(0 0, 0 0, 0 0)";
      else if (c) {
        const p = h.getBoundingClientRect(),
          m = (_) => (_ - p.left).toFixed(1),
          g = (_) => (l - _ - p.top).toFixed(1),
          v = c.map((_) => `M${m(_.bl)} ${g(_.yb)}L${m(_.br)} ${g(_.yb)}L${m(_.tr)} ${g(_.yt)}L${m(_.tl)} ${g(_.yt)}Z`).join("");
        d = v ? `path("${v}")` : "polygon(0 0, 0 0, 0 0)";
      }
      h._awkOrbClip !== d && ((h._awkOrbClip = d), (h.style.clipPath = d));
      const f = o || (!!c && e < 0.5);
      h.hasAttribute("data-revealing") !== f && h.toggleAttribute("data-revealing", f);
    }));
}
let k0 = 0;
const of = { y: 0, z: 0 };
let Rr = 0,
  ad = !1,
  KT = 0;
const JW = 0.035,
  ZW = 0.08,
  QW = 0.5;
let Ab = 0,
  Rb = 0;
const Bv = 1.6,
  eq = 1.4,
  OL = !1,
  tq = [new np(Bv, 32)];
let nq = 0,
  pu;
try {
  if (((pu = document.querySelector("canvas.webgl")), pu == null || pu.setAttribute("aria-hidden", "true"), !pu))
    throw new Error("Canvas element not found");
} catch (s) {
  console.error("Error initializing canvas:", s);
}
let Tu;
try {
  if (((Tu = document.querySelector(".canvas-container")), !Tu)) throw new Error("Container element not found");
} catch (s) {
  console.error("Error initializing container:", s);
}
const zs = {
  get width() {
    try {
      return Tu ? Tu.clientWidth : window.innerWidth;
    } catch (s) {
      return (console.error("Error getting viewport width:", s), window.innerWidth);
    }
  },
  get height() {
    try {
      return Tu ? Tu.clientHeight : window.innerHeight;
    } catch (s) {
      return (console.error("Error getting viewport height:", s), window.innerHeight);
    }
  },
  get aspectRatio() {
    try {
      return this.width / this.height;
    } catch (s) {
      return (console.error("Error calculating aspect ratio:", s), 1);
    }
  },
};
let ia,
  D0 = !1;
const jT = 0.9,
  JT = 25,
  iq = 4,
  ZT = 0.15,
  dn = { x: 0, y: 0, targetX: 0, targetY: 0, rest: null, beta: 0, gamma: 0, last: 0 };
function sq(s) {
  s.beta == null || s.gamma == null || ((dn.beta = s.beta), (dn.gamma = s.gamma), dn.rest ?? (dn.rest = { beta: s.beta, gamma: s.gamma }));
}
function rq(s) {
  var i;
  if (!Lt || !dn.rest) return;
  const e = dn.last ? Math.min(0.1, (s - dn.last) / 1e3) : 0;
  dn.last = s;
  const t = document.documentElement.classList.contains("reduce-motion");
  ((dn.rest.beta += (dn.beta - dn.rest.beta) * (1 - Math.exp(-e * ZT))),
    (dn.rest.gamma += (dn.gamma - dn.rest.gamma) * (1 - Math.exp(-e * ZT))),
    (dn.targetX = t ? 0 : Tt.clamp((dn.gamma - dn.rest.gamma) / JT, -1, 1)),
    (dn.targetY = t ? 0 : Tt.clamp((dn.beta - dn.rest.beta) / JT, -1, 1)));
  const n = 1 - Math.exp(-e * iq);
  ((dn.x += (dn.targetX - dn.x) * n),
    (dn.y += (dn.targetY - dn.y) * n),
    (Lt.position.x = dn.x * jT),
    (Lt.position.y = -dn.y * jT),
    (i = Dt == null ? void 0 : Dt.tilt) == null || i.call(Dt, dn.x, dn.y));
}
let NL = !1,
  ax = !1,
  cg = !0,
  Cb = new $n();
function oq() {
  return (
    typeof DeviceOrientationEvent < "u" &&
    ("ondeviceorientation" in window || typeof DeviceOrientationEvent.requestPermission == "function")
  );
}
function QT() {
  !ia || D0 || (ia.listen(), (NL = !0), (ia.enabled = !0), (D0 = !0), (cg = !0));
}
function lx() {
  if (!ia || D0 || ax) return;
  if (typeof DeviceOrientationEvent.requestPermission != "function") {
    QT();
    return;
  }
  ((navigator.userActivation ? navigator.userActivation.isActive : !1) && (ax = !0),
    DeviceOrientationEvent.requestPermission()
      .then((e) => {
        e === "granted" && QT();
      })
      .catch(() => {}));
}
function aq() {
  if (PL && oq()) {
    ((ia = new Q8(Je)), (ia.enabled = !1), window.addEventListener("deviceorientation", sq), lx());
    const s = () => {
      if (D0 || ax) {
        (window.removeEventListener("touchend", s, !0), window.removeEventListener("click", s, !0));
        return;
      }
      lx();
    };
    (window.addEventListener("touchend", s, !0), window.addEventListener("click", s, !0));
  }
}
function lq(s) {
  ((Em = new Tv()),
    s.initThreeJSLoading(Em),
    (rg = (e) => s.updateAssetBytes(e)),
    (Em.onLoad = () => {
      (rn.getInstance().switchCursorStyle("default"), dq(), Ac(), pq(), s.hide());
    }),
    (LL = new m4(Em)));
}
function cq() {
  try {
    if (
      ((tn = new ss()),
      (tn.fog = new $f(Nt.active.scene.fogColor, Nt.active.scene.fogNear, Nt.active.scene.fogFar)),
      (Lt = new qn(75, zs.aspectRatio, 0.1, 100)),
      (Lt.position.z = 7),
      JL(),
      (ce = new rp({ antialias: Nt.active.performance.antialias, alpha: !0, precision: Nt.active.performance.precision, canvas: pu })),
      ce.setSize(zs.width, zs.height),
      ce.setPixelRatio(Nt.active.performance.pixelRatio),
      (ce.outputColorSpace = Fn),
      ce.setClearColor(0, 1),
      (ce.toneMapping = Nt.active.scene.toneMapping ?? Dr),
      (ce.toneMappingExposure = Nt.active.scene.toneMappingExposure ?? 1),
      (C0.value = Nt.active.enableBrightness ? Nt.active.effects.brightnessRange[0] : 1),
      (ce.domElement.style.filter = Nt.active.enableBlur ? `blur(${Nt.active.effects.blurRange[0]}px)` : ""),
      (Dt = DH($8)),
      (og = new ss()),
      (Ri = new ua(-1, 1, 1, -1, 0, 1)),
      og.add(
        new Ct(
          new Mi(2, 2),
          new un({ uniforms: Dt.uniforms.background, vertexShader: tl, fragmentShader: eg, depthTest: !1, depthWrite: !1 }),
        ),
      ),
      TH)
    ) {
      const s = ce.getDrawingBufferSize(new be());
      ((Jo = new w4(ce, new zn(s.x, s.y, { type: An, samples: Nt.active.performance.antialias ? 4 : 0 }))), Jo.addPass(new eE(og, Ri)));
      const e = new eE(tn, Lt);
      ((e.clear = !1),
        (e.clearDepth = !0),
        Jo.addPass(e),
        Jo.addPass(new dP({ uniforms: Dt.uniforms.post, vertexShader: tl, fragmentShader: EH }, "sceneTexture")));
    } else {
      ((ce.autoClear = !1), (dl = new zn(1, 1, { type: An, depthBuffer: !1 })), (P0 = new ss()));
      const s = Dt.uniforms.post;
      ((bi = {
        map: { value: dl.texture },
        pointer: s.pointer,
        interaction: s.interaction,
        time: { value: 0 },
        scroll: { value: 0 },
        lensPx: { value: new be(1 / window.innerWidth, 1 / window.innerHeight) },
      }),
        P0.add(new Ct(new Mi(2, 2), new un({ uniforms: bi, vertexShader: tl, fragmentShader: HW, depthTest: !1, depthWrite: !1 }))));
    }
    (jL(),
      LL.load(
        "/textures/hdr_map.exr",
        (s) => {
          try {
            ((Mu = s),
              (Mu.mapping = vc),
              (Mu.colorSpace = On),
              (tn.environment = Mu),
              (tn.background = null),
              (tn.backgroundRotation.y = 0),
              (tn.backgroundRotation.x = 0),
              (tn.backgroundIntensity = Nt.active.scene.backgroundIntensity),
              (tn.environmentIntensity = Nt.active.scene.environmentIntensity),
              requestAnimationFrame(() => {
                try {
                  Ac();
                } catch (e) {
                  console.error("Error in scroll initialization:", e);
                }
              }));
          } catch (e) {
            console.error("Error in texture processing:", e);
          }
        },
        (s) => (rg == null ? void 0 : rg(s)),
        (s) => {
          console.error("An error occurred while loading the EXR:", s);
        },
      ));
  } catch (s) {
    console.error("Error in initThreeScene:", s);
  }
}
function uq() {
  try {
    const s = Nt.active.particles.count,
      e = new Pt(),
      t = new Float32Array(s * 3),
      n = new Float32Array(s),
      i = new Float32Array(s);
    for (let c = 0; c < s; c++) {
      const u = Nt.active.particles.radius,
        h = Math.random() * Math.PI * 2,
        d = Math.acos(Math.random() * 2 - 1),
        f = u * Math.sin(d) * Math.cos(h),
        p = u * Math.sin(d) * Math.sin(h),
        m = u * Math.cos(d);
      ((t[c * 3] = f),
        (t[c * 3 + 1] = p),
        (t[c * 3 + 2] = m),
        (n[c] = Math.random() * (Nt.active.particles.opacity.max - Nt.active.particles.opacity.min) + Nt.active.particles.opacity.min),
        (i[c] = Math.random()));
    }
    (e.setAttribute("position", new sn(t, 3)), e.setAttribute("opacity", new sn(n, 1)), e.setAttribute("seed", new sn(i, 1)));
    const r = `
            attribute float opacity;
            attribute float seed;
            varying float vOpacity;
            varying float vSeed;
            uniform float lensOn;
            uniform vec2 lensPointer;
            uniform float lensInteraction;
            uniform float lensScroll;
            uniform float lensTime;
            ${kv}

            void main() {
                vOpacity = opacity;
                vSeed = seed;
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                // Drawn at the shader flakes' size (about 9 x 5 px); depth scaling is unchanged.
                gl_PointSize = 0.35 * (270.0 / -mvPosition.z); // Adjust size based on distance
                gl_Position = projectionMatrix * mvPosition;
                if (lensOn > 0.5 && gl_Position.w > 0.0) {
                    vec2 at = gl_Position.xy / gl_Position.w * 0.5 + 0.5;
                    vec2 uv = at;
                    float bend = 0.0;
                    for (int i = 0; i < 3; i++) {
                        bend = lensBend(uv, lensPointer, lensInteraction, lensScroll, lensTime);
                        uv = 0.5 + (at - 0.5) / (1.0 - bend);
                    }
                    gl_Position.xy = (uv * 2.0 - 1.0) * gl_Position.w;
                    gl_PointSize /= 1.0 - bend;
                }
            }
        `,
      o = `
            varying float vOpacity;
            varying float vSeed;
            uniform float u_appear;
            uniform float u_time;

            float hash(float n) { return fract(sin(n * 91.3458) * 47453.5453); }

            void main() {
                float turn = vSeed * 6.283;
                vec2 local = gl_PointCoord - vec2(0.5);
                local = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * local;
                float shape = smoothstep(0.46, 0.08, length(local * vec2(1.0, 1.7)));
                float angle = turn + u_time * (0.08 + hash(vSeed + 4.1) * 0.13);
                vec3 facet = normalize(vec3(cos(angle) * 0.72, sin(angle) * 0.72, 0.69));
                vec3 light = normalize(vec3(-0.3, 0.5, 0.8));
                float glint = pow(max(dot(light, facet), 0.0), 18.0);
                gl_FragColor = vec4(vec3(0.92) * (0.3 + glint * 2.8), shape * vOpacity * u_appear);
            }
        `,
      a = new un({
        vertexShader: r,
        fragmentShader: o,
        transparent: !0,
        blending: Rg,
        depthWrite: !1,
        uniforms: {
          u_appear: { value: 0 },
          u_time: { value: 0 },
          lensOn: { value: 0 },
          lensPointer: { value: new be(0.5, 0.5) },
          lensInteraction: { value: 0 },
          lensScroll: { value: 0 },
          lensTime: { value: 0 },
        },
      });
    return new dv(e, a);
  } catch (s) {
    return (console.error("Error creating dust particles:", s), null);
  }
}
function hq() {
  Nt.active.particles.enable && ((an = uq()), tn.add(an));
}
function dq() {
  (Je && (tn.remove(Je), Je.geometry.dispose(), Je.material.dispose()), hq());
  const s = `
            uniform float u_time;
            varying vec2 vUv;
            varying vec3 vNormal;
            varying vec3 vReflect;
            uniform float u_soundIntensity;
            uniform float u_beat; // a swell on cue, as if it heard a sound (the reveal's push, spinOrb)

            float random(in vec2 st) {
                return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
            }

            float noise(in vec2 st) {
                vec2 i = floor(st);
                vec2 f = fract(st);

                float a = random(i);
                float b = random(i + vec2(1.0, 0.0));
                float c = random(i + vec2(0.0, 1.0));
                float d = random(i + vec2(1.0, 1.0));

                vec2 u = f * f * (3.0 - 2.0 * f);

                return mix(a, b, u.x) +
                    (c - a) * u.y * (1.0 - u.x) +
                    (d - b) * u.x * u.y;
            }

            void main() {
                vUv = uv;
                vec3 pos = position;
                float displacement = noise(pos.xy * 2.0 + u_time * 0.5);

                // Calculate distances from the center
                float distFromCenter = length(pos.xy);

                // Influence factors based on position relative to the geometry center
                float influence = smoothstep(0.0, 1.0, distFromCenter); // General influence for all vertices

                // Displace position based on the influences and sound intensities
                pos += normalize(pos) * ((influence * (u_soundIntensity + u_beat))) * displacement * 0.1; // Scale the displacement for visual effect

                vNormal = normalize(normalMatrix * normal);
                vec4 viewPosition = modelViewMatrix * vec4(pos, 1.0);
                vReflect = reflect(viewPosition.xyz, vNormal);
                gl_Position = projectionMatrix * viewPosition;
            }
        `,
    e = `
        uniform sampler2D envMap; // Use sampler2D for equirectangular
        uniform float u_rotationY; // Add a uniform for rotation
        uniform float u_rotationX; // Add a uniform for rotation
        uniform float u_alpha;
        uniform float u_brightness;
        uniform float u_hoverFade; // the hover's fade (hoverFade): the wireframe comes back as it fades
        uniform float u_time; // (its noise's clock: the triangles' twinkle as the orb breaks)
        // Reflection appearance controls (set via config.active.sphere)
        uniform float u_reflectionBrightness; // 1.0 = no change, 0.5 = half as bright
        uniform float u_reflectionContrast;   // 1.0 = no change, >1.0 = more contrast
        uniform float u_bleed; // the light rising at the end of a page (awkShaderBackground.js, bleed): caught on the lower rim
        varying vec3 vNormal;
        varying vec3 vReflect;
        ${g0}
        ${Ny}

        void main() {
            // The entrance: the orb's lines show once their triangle has arrived (see ORB_REVEAL_SECONDS); under the
            // pointer's trail they step aside for the solid orb (AWK_SOLID: drawn only there).
            vec2 cell, cc;
            float grid;
            // Breaking, the triangles near the mouse are moved away from it, each whole (awkWarpRing, cursorField).
            if (uFlip > 0.5) {
                awkWarpRing(awkFront());
                if (awkGap) discard;
            }
            float n = awkTriangle(cell, cc, grid);
            float hover = awkHover(cell, cc);
            // A triangle fills in solid, then the wireframe develops over it (the solid gives way as it does).
            float a = awkFront();
            float solid = smoothstep(n + 0.08, n + 0.24, a);
            float wire = smoothstep(n + 0.16, n + 0.46, a);
            #ifdef AWK_SOLID
            float fill = solid * max(1.0 - wire, hover);
            #else
            float fill = wire * (1.0 - hover * u_hoverFade);
            #endif
            // Breaking (uFlip): each triangle shrinks into its centre as it goes, at its own moment, twinkling
            // (awkLeaving, awkShrunk, awkTwinkle; u_time runs at about 3 a second).
            if (uFlip > 0.5) {
                float q = awkLeaving(cell, n, a);
                if (q <= 0.0 || awkShrunk(awkLeavingSize(cell, q, u_time * 0.33)) < 0.0) discard;
                fill *= awkTwinkle(cell, q, u_time * 0.33);
            }
            if (fill <= 0.0) discard;
            vec3 normal = normalize(vNormal);

            // Calculate the reflection vector
            vec3 reflectedVector = reflect(normalize(cameraPosition), normal);

            // First rotate around Y-axis
            float cosY = cos(u_rotationY);
            float sinY = sin(u_rotationY);
            mat3 rotationMatrixY = mat3(
                cosY, 0.0, sinY,
                0.0, 1.0, 0.0,
                -sinY, 0.0, cosY
            );
            reflectedVector = rotationMatrixY * reflectedVector;

            // Then rotate around X-axis
            float cosX = cos(u_rotationX);
            float sinX = sin(u_rotationX);
            mat3 rotationMatrixX = mat3(
                1.0, 0.0, 0.0,
                0.0, cosX, -sinX,
                0.0, sinX, cosX
            );
            reflectedVector = rotationMatrixX * reflectedVector;

            // Convert reflection vector to UV coordinates
            vec2 uv = vec2(atan(reflectedVector.z, reflectedVector.x) / (2.0 * 3.14159) + 0.5,
                    acos(reflectedVector.y) / 3.14159);

            // Sample the equirectangular texture
            vec3 reflectedColor = texture2D(envMap, uv).xyz;

            // Apply brightness (simple multiply)
            reflectedColor *= u_reflectionBrightness;

            // Apply contrast: pivot around 0.5 in each channel.
            // contrast=1.0 → no change; >1.0 → darker darks / brighter brights.
            reflectedColor = (reflectedColor - 0.5) * u_reflectionContrast + 0.5;
            reflectedColor = max(reflectedColor, 0.0); // clamp negatives

            // Define a base color for chrome
            vec3 baseColor = vec3(0.9, 0.9, 0.9); // Light gray for chrome

            // Calculate the chrome color based on the normal's y component
            vec3 chromeColor = mix(baseColor, reflectedColor, smoothstep(0.0, 10.0, normal.y));

            // Mix with reflected color to enhance reflectivity
            vec3 finalColor = mix(chromeColor, reflectedColor, 0.9); // Higher weight for reflections

            // The end of a page's light curtains, rising from below: caught along the silhouette (edge-on), more on its
            // lower parts (at the footer only its upper half shows, so the whole visible arc catches some).
            finalColor += vec3(0.88, 0.91, 0.96) * u_bleed * 0.55 * pow(1.0 - abs(normal.z), 2.0) * (0.6 - 0.4 * normal.y);

            gl_FragColor = vec4(finalColor * u_brightness, u_alpha * fill);
        }
        `,
    t = `
        uniform float u_alpha;
        uniform float u_time;
        uniform vec3 uWave;
        varying vec3 vNormal;
        ${g0}
        ${Ny}

        void main() {
            vec2 cell, cc;
            float grid;
            if (uFlip > 0.5) {
                awkWarpRing(awkFront());
                if (awkGap) discard;
            }
            float n = awkTriangle(cell, cc, grid);
            float a = awkFront();
            if (a < n) discard;
            // Breaking (uFlip): as the orb's own lines, each triangle shrinks into its centre as it goes, twinkling;
            // its lines are the smaller triangle's.
            float twinkle = 1.0;
            if (uFlip > 0.5) {
                float q = awkLeaving(cell, n, a);
                float shrunk = q > 0.0 ? awkShrunk(awkLeavingSize(cell, q, u_time * 0.33)) : -1.0;
                if (shrunk < 0.0) discard;
                grid = shrunk;
                twinkle = awkTwinkle(cell, q, u_time * 0.33);
            }
            float front = 1.0 - smoothstep(n, n + 0.06, a);
            float wireOn = smoothstep(n + 0.03, n + 0.07, a);
            float fill = smoothstep(n + 0.08, n + 0.24, a);
            // Under the pointer's trail (where the solid orb shows): a bright line where a triangle is turning, and a
            // faint mesh over the rest.
            float hover = awkHover(cell, cc);
            front = max(front, hover * (1.0 - hover) * 4.0);
            float outline = smoothstep(0.55, 0.95, 1.0 - abs(normalize(vNormal).z)) * 0.55 * max(wireOn - fill, 0.0);
            float lines = max(grid * ((1.0 - fill) * 0.3 + front * 0.5 + hover * 0.12), outline);
            // The background's wave at the hero's end (uWave), over the orb as well as behind it, on its triangles still
            // there: the grid's lines bright where the front passes, dimming over its trail (as awkShaderBackground.js
            // draws it).
            if (uWave.z >= 0.0) {
                float lag = uWave.z - length(cc - uWave.xy) + (awkHash(cell) - 0.5) * 60.0;
                if (lag > 0.0) lines = max(lines, grid * ((1.0 - smoothstep(0.0, 24.0, lag)) * 0.9 + (1.0 - smoothstep(0.0, 260.0, lag)) * 0.35));
            }
            lines *= twinkle;
            if (lines <= 0.003) discard;
            gl_FragColor = vec4(vec3(0.75), lines * u_alpha);
        }
        `;
  Rt = new un({
    uniforms: {
      u_time: { value: 0 },
      u_soundIntensity: { value: 0.5 },
      u_beat: { value: 0 },
      envMap: { value: Mu },
      u_rotationY: { value: 0 },
      u_rotationX: { value: 0 },
      u_alpha: { value: 1 },
      u_brightness: C0,
      u_hoverFade: { value: 1 },
      u_reflectionBrightness: { value: Nt.active.sphere.reflectionBrightness },
      u_reflectionContrast: { value: Nt.active.sphere.reflectionContrast },
      u_bleed: { value: 0 },
      ...Sr,
    },
    vertexShader: s,
    fragmentShader: e,
    side: Us,
    transparent: !0,
    wireframe: !0,
  });
  const n = tq[nq];
  ((Je = new Ct(n, Rt)),
    (Je.position.y = 0),
    (Je.position.z = FL),
    (Je.frustumCulled = !1),
    tn.add(Je),
    (Fs = new Ct(
      n,
      new un({
        uniforms: {
          u_time: Rt.uniforms.u_time,
          u_soundIntensity: Rt.uniforms.u_soundIntensity,
          u_beat: Rt.uniforms.u_beat,
          u_alpha: Rt.uniforms.u_alpha,
          ...Sr,
        },
        vertexShader: s,
        fragmentShader: t,
        transparent: !0,
        depthWrite: !1,
        side: Us,
      }),
    )),
    (Fs.frustumCulled = !1),
    (Fs.visible = !1),
    Je.add(Fs),
    (Lr = new Ct(n, new un({ uniforms: Rt.uniforms, vertexShader: s, fragmentShader: e, defines: { AWK_SOLID: 1 }, transparent: !0 }))),
    (Lr.frustumCulled = !1),
    (Lr.visible = !1),
    (Lr.renderOrder = 1),
    (Fs.renderOrder = 2),
    Lr.layers.set(rf),
    Fs.layers.set(rf),
    Jo && Lt.layers.enable(rf),
    Je.add(Lr));
  const i = (r) => {
    const o = ce.domElement.getBoundingClientRect();
    kr.point({ x: r.clientX - o.left, y: r.clientY - o.top });
  };
  (window.addEventListener("pointermove", i, { passive: !0 }),
    document.documentElement.addEventListener("pointerleave", () => kr.point(null)));
  for (const r of ["pointerup", "pointercancel"])
    window.addEventListener(r, (o) => {
      o.pointerType === "touch" && kr.point(null);
    });
  (aq(), fq(), requestAnimationFrame(() => Ac()));
}
function fq() {
  if (!ce || !tn || !Lt) return;
  const s = [],
    e = Lt.layers.mask;
  try {
    (tn.traverse((i) => {
      i.visible || (s.push(i), (i.visible = !0));
    }),
      Lt.layers.enableAll(),
      ce.compile(tn, Lt));
    const t = KL();
    (ce.setRenderTarget(t.a),
      ce.compile(tn, Lt),
      (t.quad.material = t.blur),
      ce.compile(t.quadScene, Lt),
      ce.setRenderTarget(null),
      (t.quad.material = t.lay),
      ce.compile(t.quadScene, Lt),
      ce.setRenderTarget(null),
      cx(tn, Lt),
      (t.quad.material = t.blur),
      cx(t.quadScene, Ri),
      (t.quad.material = t.lay),
      (t.lay.uniforms.map.value = t.a.texture),
      (t.lay.uniforms.fade.value = 0));
    const n = ce.autoClear;
    if (((ce.autoClear = !1), ce.render(t.quadScene, Ri), bi && dl)) {
      (HL(ce.getDrawingBufferSize(new be())),
        ce.setRenderTarget(ka),
        ce.render(L0, Ri),
        ce.setRenderTarget(null),
        GL(ce.getDrawingBufferSize(new be())));
      const i = ce.getClearColor(new We()),
        r = ce.getClearAlpha();
      (ce.setRenderTarget(Ta),
        ce.setClearColor(0, 0),
        ce.clear(),
        ce.render(tn, Lt),
        ce.clear(),
        ce.setClearColor(i, r),
        ce.setRenderTarget(null),
        ce.render(Bf, Ri));
    }
    ce.autoClear = n;
  } catch (t) {
    console.warn("Shader warm-up failed:", t);
  } finally {
    (ce.setRenderTarget(null),
      (Lt.layers.mask = e),
      s.forEach((t) => {
        t.visible = !1;
      }));
  }
}
let eA = !1;
function pq() {
  eA || ((eA = !0), UL());
}
function UL(s) {
  try {
    if (
      (requestAnimationFrame(UL),
      Qi.updateAudioData(Math.min(nr, 1 - k0), Rt),
      rq(s ?? performance.now()),
      Fq(s ?? performance.now()),
      iX(s ?? performance.now()),
      s ?? performance.now(),
      NL && ia && ia.enabled)
    )
      try {
        ia.update();
        const e = Je.quaternion.clone();
        if (cg) (Cb.copy(e), (cg = !1));
        else {
          const t = new $n().copy(Cb).invert().multiply(e),
            n = new Ks().setFromQuaternion(t, "YXZ");
          ((tn.backgroundRotation.y += n.y * Aa * 2), (tn.backgroundRotation.x += n.x * Aa * 2), Cb.copy(e));
        }
        Rt && ((Rt.uniforms.u_rotationY.value = tn.backgroundRotation.y), (Rt.uniforms.u_rotationX.value = tn.backgroundRotation.x));
      } catch (e) {
        console.error("Error updating device controls:", e);
      }
    else
      try {
        cg = !0;
        const e = Date.now() - ps.lastPointerMoveTime > sg.pointerIdleThreshold;
        (Je &&
          (e
            ? ((ps.targetRotationX = 0), (ps.targetRotationY = 0), (Je.rotation.x += 0.003), (Je.rotation.y += 0.003))
            : ((Je.rotation.x += ps.targetRotationX * Aa), (Je.rotation.y += ps.targetRotationY * Aa)),
          (Ab += (ps.targetRotationX * Aa - Ab) * sg.easingFactor),
          (Rb += (ps.targetRotationY * Aa - Rb) * sg.easingFactor),
          (Je.rotation.x += Ab),
          (Je.rotation.y += Rb)),
          (tn.backgroundRotation.y -= 0.001),
          (tn.backgroundRotation.x -= 0),
          Rt && ((Rt.uniforms.u_rotationY.value = tn.backgroundRotation.y), (Rt.uniforms.u_rotationX.value = tn.backgroundRotation.x)));
      } catch (e) {
        console.error("Error in geometry rotation:", e);
      }
    if (an && Nt.active.particles.enable)
      try {
        const e = an.geometry.attributes.position.array,
          t = performance.now() * Nt.active.particles.movement.speed,
          n = ps.targetRotationY * 0.5,
          i = ps.targetRotationX * 0.5;
        for (let o = 0; o < e.length; o += 3) {
          ((e[o] += n), (e[o + 1] += i));
          const a = Math.sin(t + e[o] * 0.1) * 0.005,
            l = Math.cos(t + e[o + 1] * 0.1) * 0.005,
            c = Math.sin(t + e[o + 2] * 0.01) * 0.005,
            u = Nt.active.particles.movement.drift * 0.5,
            h = o * 127.1 + t * 311.7;
          ((e[o] += a + (((Math.sin(h) * 43758.5453) % 1) - 0.5) * u),
            (e[o + 1] += l + (((Math.sin(h + 43758.5453) * 43758.5453) % 1) - 0.5) * u),
            (e[o + 2] += c + (((Math.sin(h + 87517.0906) * 43758.5453) % 1) - 0.5) * u),
            Math.abs(e[o]) > Nt.active.particles.radius && (e[o] *= -0.9),
            Math.abs(e[o + 1]) > Nt.active.particles.radius && (e[o + 1] *= -0.9),
            Math.abs(e[o + 2]) > Nt.active.particles.radius && (e[o + 2] *= -0.9));
        }
        const r = nr * 1;
        for (let o = 0; o < e.length; o += 3) e[o + 1] += r * 0.05;
        an.geometry.attributes.position.needsUpdate = !0;
      } catch (e) {
        console.error("Error updating dust particles:", e);
      }
    Vq();
    try {
      Rt && (Rt.uniforms.u_time.value += 0.05);
    } catch (e) {
      console.error("Error updating shader uniforms:", e);
    }
    try {
      if (
        (Dt &&
          (Dt.setAudio(rX()),
          Dt.setTone(Qi.tone),
          Dt.setRippleOrigin(oX()),
          (Dt.uniforms.background.envTurn.value = tn.backgroundRotation.y),
          Dt.update(s)),
        an)
      ) {
        const e = (s || 0) / 1e3,
          t = Math.min(0.1, Math.max(0, e - an.material.uniforms.u_time.value));
        an.material.uniforms.u_time.value = e;
        const n = an.material.uniforms.u_appear;
        ((n.value += ((an.userData.appear ?? 0) - n.value) * (1 - Math.exp(-t * 8))), (an.visible = n.value > 0.003));
      }
      zL();
    } catch (e) {
      console.error("Error rendering scene:", e);
    }
  } catch (e) {
    console.error("Error in animate loop:", e);
  }
}
function mq() {
  const s = window.innerHeight;
  for (const e of Si(".surface-white, .surface-grey")) {
    const t = e.getBoundingClientRect();
    if (t.top <= 0 && t.bottom >= s && gq(e) && getComputedStyle(e).clipPath === "none") return !0;
  }
  return !1;
}
function gq(s) {
  for (let e = s; e && e !== document.documentElement; e = e.parentElement) if (parseFloat(getComputedStyle(e).opacity) < 1) return !1;
  return !0;
}
let tA = 0;
function vq(s) {
  var i;
  if (!bi) return;
  const e = Math.min(0.1, Math.max(0, (s - tA) / 1e3));
  tA = s;
  const t = document.documentElement.classList.contains("reduce-motion");
  ((bi.time.value = fP()), bi.lensPx.value.set(1 / h1, 1 / d1));
  const n = t ? 0 : Math.min(1, Math.abs(((i = window.lenis) == null ? void 0 : i.velocity) ?? 0) / 40);
  bi.scroll.value += (n - bi.scroll.value) * (1 - Math.exp(-e * (n > bi.scroll.value ? 8 : 2.5)));
}
const _q = 5;
let ug = 0,
  nA = 0;
function bq(s) {
  var i;
  const e = Math.min(0.1, Math.max(0, (s - nA) / 1e3));
  nA = s;
  const t = Dt == null ? void 0 : Dt.uniforms.background.bleed;
  if (!t) return;
  const n = t.value + (ug - t.value) * (1 - Math.exp(-e * _q));
  ((t.value = Math.abs(n - ug) < 0.001 ? ug : n),
    (i = Rt == null ? void 0 : Rt.uniforms) != null && i.u_bleed && (Rt.uniforms.u_bleed.value = t.value));
}
function BL(s) {
  var e;
  Co
    ? (Co.width !== s.x || Co.height !== s.y) && Co.setSize(s.x, s.y)
    : ((Co = new zn(s.x, s.y, { type: An })),
      (Eu = new ss()),
      Eu.add(
        new Ct(
          new Mi(2, 2),
          new un({
            uniforms: { ...bi, map: { value: Co.texture }, amount: { value: 1 } },
            vertexShader: tl,
            fragmentShader: DL,
            blending: pl,
            blendSrc: Es,
            blendDst: rs,
            blendSrcAlpha: Es,
            blendDstAlpha: rs,
            depthTest: !1,
            depthWrite: !1,
          }),
        ),
      ),
      (e = ce.compileAsync) == null ||
        e
          .call(ce, Eu, Ri)
          .then(() => {
            const t = ce.getRenderTarget(),
              n = ce.getClearColor(new We()),
              i = ce.getClearAlpha();
            (ce.setRenderTarget(Co), ce.setClearColor(0, 0), ce.clear(), ce.setClearColor(n, i), ce.setRenderTarget(null));
            const r = ce.autoClear;
            ((ce.autoClear = !1), ce.render(Eu, Ri), (ce.autoClear = r), ce.setRenderTarget(t));
          })
          .catch(() => {}));
}
function yq(s) {
  if (!(ce != null && ce.compileAsync) || !bi) return;
  BL(ce.getDrawingBufferSize(new be()));
  const e = ce.getRenderTarget();
  (ce.setRenderTarget(Co),
    ce
      .compileAsync(s, no, Gu)
      .then(() => cx(s, no))
      .catch(() => {}),
    ce.setRenderTarget(e));
}
let iA = null;
function cx(s, e) {
  if (!ce) return;
  iA ?? (iA = new zn(1, 1, { type: An }));
  const t = ce.getRenderTarget(),
    n = s.visible;
  s.visible = !0;
  try {
    (ce.setRenderTarget(iA), ce.render(s, e));
  } catch (i) {
    console.warn("Shader warm-up draw failed:", i);
  } finally {
    ((s.visible = n), ce.setRenderTarget(t));
  }
}
function xq(s) {
  BL(s);
  const e = ce.getClearColor(new We()),
    t = ce.getClearAlpha();
  (ce.setRenderTarget(Co),
    ce.setClearColor(0, 0),
    ce.clear(),
    Iq(),
    ce.setClearColor(e, t),
    ce.setRenderTarget(null),
    (Eu.children[0].material.uniforms.amount.value = s1),
    ce.render(Eu, Ri));
}
function zL() {
  if ((vq(performance.now()), bq(performance.now()), document.documentElement.classList.contains("pause-3d"))) return;
  if (mq()) {
    (ce.setRenderTarget(null), ce.clear(), Rm());
    return;
  }
  if (Jo) {
    (Jo.render(), Rm());
    return;
  }
  (ce.setRenderTarget(dl), ce.render(og, Ri));
  const s = Si("[data-orb-reveal]").some((e) => e._awkCopies);
  if (kL && ((Je != null && Je.visible) || s)) {
    const e = ce.getDrawingBufferSize(new be());
    (HL(e), ce.setRenderTarget(ka), ce.clear(), ce.render(L0, Ri), ce.clearDepth());
    const t = an == null ? void 0 : an.visible;
    (an && (an.visible = !1),
      ce.render(tn, Lt),
      an && (an.visible = t),
      (bi.map.value = ka.texture),
      ce.setRenderTarget(null),
      ce.clear(),
      ce.render(P0, Ri),
      (bi.map.value = dl.texture),
      ce.clearDepth(),
      sA(),
      rA(),
      s && xq(e),
      lA(),
      Rm());
    return;
  }
  (ce.setRenderTarget(null),
    ce.clear(),
    ce.render(P0, Ri),
    ce.clearDepth(),
    sA(),
    I0 > 0 && Je != null && Je.visible ? (wq(), rA()) : ce.render(tn, Lt),
    lA(),
    Rm());
}
function sA() {
  var e;
  const s = (e = an == null ? void 0 : an.material) == null ? void 0 : e.uniforms;
  s != null &&
    s.lensOn &&
    ((s.lensOn.value = 1),
    s.lensPointer.value.copy(bi.pointer.value),
    (s.lensInteraction.value = bi.interaction.value),
    (s.lensScroll.value = bi.scroll.value),
    (s.lensTime.value = bi.time.value));
}
function rA() {
  if (!(an != null && an.visible)) return;
  const s = [];
  for (const e of tn.children) e !== an && e.visible && !e.isLight && ((e.visible = !1), s.push(e));
  (ce.render(tn, Lt),
    s.forEach((e) => {
      e.visible = !0;
    }));
}
function HL(s) {
  ka
    ? (ka.width !== s.x || ka.height !== s.y) && ka.setSize(s.x, s.y)
    : ((ka = new zn(s.x, s.y, { type: An, samples: Nt.active.performance.antialias ? 4 : 0 })),
      (L0 = new ss()),
      L0.add(
        new Ct(
          new Mi(2, 2),
          new un({
            uniforms: { map: { value: dl.texture } },
            vertexShader: tl,
            fragmentShader: "uniform sampler2D map;varying vec2 vUv;void main(){gl_FragColor=texture2D(map,vUv);}",
            blending: ur,
            depthTest: !1,
            depthWrite: !1,
          }),
        ),
      ));
}
function wq() {
  const s = ce.getDrawingBufferSize(new be());
  GL(s);
  const e = ce.getClearColor(new We()),
    t = ce.getClearAlpha();
  (ce.setRenderTarget(Ta), ce.setClearColor(0, 0), ce.clear());
  const n = an == null ? void 0 : an.visible;
  (an && (an.visible = !1),
    ce.render(tn, Lt),
    an && (an.visible = n),
    ce.setClearColor(e, t),
    ce.setRenderTarget(null),
    (Bf.children[0].material.uniforms.amount.value = I0),
    ce.render(Bf, Ri));
}
function GL(s) {
  Ta
    ? (Ta.width !== s.x || Ta.height !== s.y) && Ta.setSize(s.x, s.y)
    : ((Ta = new zn(s.x, s.y, { type: An, samples: Nt.active.performance.antialias ? 4 : 0 })),
      (Bf = new ss()),
      Bf.add(
        new Ct(
          new Mi(2, 2),
          new un({
            uniforms: { ...bi, map: { value: Ta.texture }, amount: { value: 0 } },
            vertexShader: tl,
            fragmentShader: DL,
            blending: pl,
            blendSrc: Es,
            blendDst: rs,
            blendSrcAlpha: Es,
            blendDstAlpha: rs,
            depthTest: !1,
            depthWrite: !1,
          }),
        ),
      ));
}
const Gu = new ss(),
  no = new ua(0, 1, 0, -1, -1e3, 1e3),
  sa = new Set(),
  io = new be(),
  F0 = new Set();
function VL(s, e, { toneMapping: t = hr } = {}) {
  if (!(ce != null && ce.compileAsync)) return;
  const n = ce.toneMapping;
  ce.toneMapping = t;
  try {
    ce.compileAsync(s, e).catch(() => {});
  } finally {
    ce.toneMapping = n;
  }
}
function WL(s) {
  return (F0.add(s), () => F0.delete(s));
}
function ap(s, e, t = null) {
  var i;
  const n = { object: s, update: e, element: t };
  return (
    sa.add(n),
    Gu.add(s),
    (a1 = !0),
    (i = ce == null ? void 0 : ce.compileAsync) == null || i.call(ce, s, no, Gu).catch(() => {}),
    t != null && t.closest("[data-orb-reveal]") && yq(s),
    () => {
      (sa.delete(n), Gu.remove(s));
    }
  );
}
const Sq = 0.75,
  Mq = 0.25,
  Eq = 6,
  r1 = `uniform vec3 pageBend;varying vec2 vUv;varying vec2 vPagePoint;
void main(){vUv=uv;vec4 p=modelMatrix*vec4(position,1.);p/=p.w;vPagePoint=p.xy;
if(pageBend.y>0.)p.y+=pageBend.z*sin(3.1415927*clamp((p.x-pageBend.x)/pageBend.y,0.,1.));
gl_Position=projectionMatrix*viewMatrix*p;}`,
  o1 = (s = 1600) => new Mi(1, 1, Math.max(1, Math.min(48, Math.ceil(s / 32))), 1);
let O0 = 0;
const qL = () => O0;
let N0 = [];
function Tq() {
  const s = ce.domElement.getBoundingClientRect(),
    e = vG();
  ((N0 = Si("[data-bend]")),
    N0.forEach((t) => {
      var c;
      const n = t.getBoundingClientRect(),
        r =
          n.bottom > 0 &&
          n.top < window.innerHeight &&
          n.width > 0 &&
          ((c = t._awkBendReady) == null ? void 0 : c.call(t)) === !0 &&
          !t.querySelector(":focus-visible"),
        o = Math.min(window.innerHeight, n.width * UP);
      let a = r ? e * (parseFloat(t.dataset.bend) || 0) * o : 0;
      const l = Math.abs(a) > (t._awkBent ? Mq : Sq) || (r && t._awkCopies === !0);
      (l || (a = 0), (t._awkBent = l), (t._awkBend = l ? [n.left - s.left, n.width, a] : null));
    }));
}
function Aq() {
  (N0.forEach((s) => {
    var t;
    s.classList.contains("is-bent") !== s._awkBent && s.classList.toggle("is-bent", s._awkBent);
    const e = Math.min(1, Math.abs(((t = s._awkBend) == null ? void 0 : t[2]) || 0) / Eq).toFixed(2);
    s._awkBentShadow !== e && ((s._awkBentShadow = e), s.style.setProperty("--bent", e));
  }),
    (N0 = []));
}
function Rq(s) {
  var n, i, r, o;
  const e = (i = (n = s.object.material) == null ? void 0 : n.uniforms) == null ? void 0 : i.pageBend;
  if (!e) return;
  s.bendElement === void 0 && (s.bendElement = ((r = s.element) == null ? void 0 : r.closest("[data-bend]")) || null);
  const t = (o = s.bendElement) == null ? void 0 : o._awkBend;
  t ? e.value.set(t[0], t[1], t[2]) : e.value.set(0, 0, 0);
}
let a1 = !1;
function Cq() {
  a1 = !1;
  const s = [...sa].filter((e) => e.element);
  (s.sort((e, t) => (e.element.compareDocumentPosition(t.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)),
    s.forEach((e, t) => {
      e.object.renderOrder = t + 1;
    }));
}
function l1(s) {
  if (getComputedStyle(s).visibility === "hidden") return 0;
  let e = 1;
  for (let t = s; t && t !== document.documentElement; t = t.parentElement)
    if (((e *= parseFloat(getComputedStyle(t).opacity) || 0), e === 0)) return 0;
  return e;
}
function c1(s) {
  const e = ce.domElement.getBoundingClientRect(),
    t = s.getBoundingClientRect();
  return { x: t.left - e.left, y: t.top - e.top, w: t.width, h: t.height };
}
function zf(s) {
  const e = Ra == null ? void 0 : Ra.get(s);
  if (e) return e;
  const t = Pq(s);
  return (Ra == null || Ra.set(s, t), t);
}
let Ra = null,
  Ca = null;
function Pq(s) {
  const e = getComputedStyle(s),
    t = s.offsetParent;
  let n;
  if (t && XL(t)) n = zf(t).translate(t.clientLeft - t.scrollLeft, t.clientTop - t.scrollTop);
  else {
    const o = t ? t.getBoundingClientRect() : { left: 0, top: 0 };
    n = new DOMMatrix().translate(o.left + (t ? t.clientLeft - t.scrollLeft : 0), o.top + (t ? t.clientTop - t.scrollTop : 0));
  }
  const [i, r] = e.transformOrigin.split(" ").map(parseFloat);
  if (((n = n.translate(s.offsetLeft, s.offsetTop)), e.translate && e.translate !== "none" && !e.translate.includes("%"))) {
    const [o = 0, a = 0] = e.translate.split(" ").map(parseFloat);
    n = n.translate(o || 0, a || 0);
  }
  return (
    (n = n.translate(i, r)),
    e.transform && e.transform !== "none" && (n = n.multiply(new DOMMatrix(e.transform))),
    n.translate(-i, -r)
  );
}
function XL(s) {
  if (!s || s === document.body) return !1;
  const e = Ca == null ? void 0 : Ca.get(s);
  if (e !== void 0) return e;
  const t = getComputedStyle(s).transform !== "none" || XL(s.parentElement);
  return (Ca == null || Ca.set(s, t), t);
}
const Lq = new Mt().makeScale(1, -1, 1),
  oA = new Mt(),
  aA = new Mt();
function YL(s, e, t, n) {
  const i = e;
  (aA.set(i.m11, i.m21, i.m31, i.m41, i.m12, i.m22, i.m32, i.m42, i.m13, i.m23, i.m33, i.m43, i.m14, i.m24, i.m34, i.m44),
    oA.makeScale(t, -n, 1).setPosition(t / 2, n / 2, 0),
    s.matrix.copy(Lq).multiply(aA).multiply(oA),
    (s.matrixWorldNeedsUpdate = !0));
}
function u1(s, e) {
  (s.position.set(e.x + e.w / 2, -(e.y + e.h / 2), 0), s.scale.set(e.w, e.h, 1));
}
let ux = !1;
function $L() {
  if (!ux) {
    ((ux = !0), a1 && Cq(), O0++, Tq(), (Ra = new Map()), (Ca = new Map()));
    for (const s of sa) {
      let e = !1;
      try {
        e = s.update() !== !1;
      } catch (t) {
        console.error("Page item failed:", t);
      }
      ((s.object.visible = e), e && Rq(s));
    }
    ((Ra = Ca = null),
      Aq(),
      ce.getSize(io),
      (no.right !== io.x || no.bottom !== -io.y) && ((no.right = io.x), (no.bottom = -io.y), no.updateProjectionMatrix()));
  }
}
function Iq() {
  var t;
  if (!sa.size) return;
  $L();
  const s = [];
  for (const n of sa) n.object.visible && (t = n.bendElement) != null && t._awkCopies && s.push(n);
  if (!s.length) return;
  const e = [];
  for (const n of sa) n.object.visible && !s.includes(n) && ((n.object.visible = !1), e.push(n));
  (ce.clearDepth(),
    ce.render(Gu, no),
    e.forEach((n) => {
      n.object.visible = !0;
    }),
    s.forEach((n) => {
      n.object.visible = !1;
    }));
}
function Rm() {
  if (!sa.size && !F0.size) return;
  ($L(), (ux = !1));
  let s = !1;
  for (const n of sa)
    if (n.object.visible) {
      s = !0;
      break;
    }
  const e = [];
  for (const n of F0) {
    let i = null;
    try {
      i = n.area();
    } catch (r) {
      console.error("Page view failed:", r);
    }
    i && i.w > 0 && i.h > 0 && e.push([n, i]);
  }
  if (!s && !e.length) return;
  const t = ce.autoClear;
  ((ce.autoClear = !1), ce.setRenderTarget(null), s && (ce.clearDepth(), ce.render(Gu, no)));
  for (const [n, i] of e) {
    const r = io.y - i.y - i.h;
    (ce.setViewport(i.x, r, i.w, i.h), ce.setScissor(i.x, r, i.w, i.h), ce.setScissorTest(!0), ce.clearDepth());
    const o = ce.getPixelRatio();
    try {
      n.draw(ce, { x: Math.round(i.x * o), y: Math.round(r * o) });
    } catch (a) {
      console.error("Page view failed:", a);
    }
    ce.setScissorTest(!1);
  }
  (e.length && (ce.setViewport(0, 0, io.x, io.y), ce.setScissor(0, 0, io.x, io.y)), (ce.autoClear = t));
}
const kq = `precision highp float;
uniform sampler2D map;
uniform vec2 step; // one tap, in UV (a third of the blur's standard deviation)
varying vec2 vUv;
void main(){
  vec4 c=vec4(0.);
  float w=0.;
  for(int i=-6;i<=6;i++){
    float f=float(i)/3.;
    float k=exp(-.5*f*f);
    c+=texture2D(map,vUv+step*float(i))*k;
    w+=k;
  }
  gl_FragColor=c/w;
}`;
function lA() {
  if (!((Lr != null && Lr.visible) || (Fs != null && Fs.visible)) || ja <= 0) return;
  const s = (1 - ja) * CL * ce.getPixelRatio();
  if ((Lt.layers.set(rf), ja >= 0.999)) {
    (ce.render(tn, Lt), Lt.layers.set(0));
    return;
  }
  const { a: e, b: t, blur: n, lay: i, quad: r, quadScene: o, size: a, clear: l } = KL();
  (ce.getDrawingBufferSize(a), (e.width !== a.x || e.height !== a.y) && (e.setSize(a.x, a.y), t.setSize(a.x, a.y)));
  const c = ce.getClearAlpha();
  (ce.getClearColor(l),
    ce.setClearColor(0, 0),
    ce.setRenderTarget(e),
    ce.clear(),
    ce.render(tn, Lt),
    Lt.layers.set(0),
    (r.material = n),
    (n.uniforms.map.value = e.texture),
    n.uniforms.step.value.set(s / 3 / a.x, 0),
    ce.setRenderTarget(t),
    ce.clear(),
    ce.render(o, Ri),
    (n.uniforms.map.value = t.texture),
    n.uniforms.step.value.set(0, s / 3 / a.y),
    ce.setRenderTarget(e),
    ce.clear(),
    ce.render(o, Ri),
    ce.setRenderTarget(null),
    ce.setClearColor(l, c),
    (r.material = i),
    (i.uniforms.map.value = e.texture),
    (i.uniforms.fade.value = ja),
    ce.render(o, Ri));
}
function KL() {
  if (Tm) return Tm;
  const s = () => new zn(1, 1, { type: An }),
    e = new un({
      uniforms: { map: { value: null }, step: { value: new be() } },
      vertexShader: tl,
      fragmentShader: kq,
      depthTest: !1,
      depthWrite: !1,
    }),
    t = new un({
      uniforms: { map: { value: null }, fade: { value: 1 } },
      vertexShader: tl,
      fragmentShader:
        "precision highp float;uniform sampler2D map;uniform float fade;varying vec2 vUv;void main(){gl_FragColor=texture2D(map,vUv)*fade;}",
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      blending: pl,
      blendSrc: Es,
      blendDst: rs,
      blendSrcAlpha: Es,
      blendDstAlpha: rs,
    }),
    n = new Ct(new Mi(2, 2), e),
    i = new ss();
  return (i.add(n), (Tm = { a: s(), b: s(), blur: e, lay: t, quad: n, quadScene: i, size: new be(), clear: new We() }), Tm);
}
function jL() {
  if (!Dt || !ce) return;
  if (dl) {
    const e = Math.min(ce.getPixelRatio(), GW),
      t = Math.max(1, Math.round(zs.width * e)),
      n = Math.max(1, Math.round(zs.height * e));
    (dl.setSize(t, n), Dt.setSize(t, n));
    return;
  }
  const s = ce.getDrawingBufferSize(new be());
  Dt.setSize(s.x, s.y);
}
let ld = null;
function JL() {
  if (!Lt) return;
  ld ||
    ((ld = document.createElement("div")),
    (ld.style.cssText = "position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none"),
    document.body.appendChild(ld));
  const s = zs.width,
    e = zs.height,
    t = Math.max(0, (e - ld.offsetHeight) / 2);
  t > 0.5 ? Lt.setViewOffset(s, e, 0, t, s, e) : Lt.clearViewOffset();
}
function Dq() {
  try {
    (Mn.resize(),
      ce.setSize(zs.width, zs.height),
      (Lt.aspect = zs.aspectRatio),
      Lt.updateProjectionMatrix(),
      JL(),
      Jo && Jo.setSize(zs.width, zs.height),
      jL(),
      wt.refresh(),
      zL());
  } catch (s) {
    console.error("Error in window resize:", s);
  }
}
function Ac() {
  var s, e;
  try {
    const t = window.scrollY,
      n = window.innerHeight,
      i = document.documentElement.scrollHeight,
      r = i > n ? t / (i - n) : 0,
      a = (Si('[data-barba="container"]').at(-1) || document).querySelector("[data-orb]"),
      l = parseFloat(a == null ? void 0 : a.dataset.orbRange) || 1.5,
      c = a ? l * n : 0,
      u = c > 0 ? t / c : 0;
    if (
      (a && FP(a, Eb(l).breakFrom * c),
      (nr = Math.min(Math.max(u, 0), 1)),
      (Aa = Tt.lerp(Nt.active.effects.rotationInfluence, 0.05, nr)),
      Dt)
    ) {
      const A = a ? Tt.smoothstep(nr, 0, 1) : 0;
      Dt.setZoom(1 + IW * A);
    }
    let h = Tt.lerp(FL, 6, nr);
    Je && (Je.position.z = h);
    let d = Nt.active.enableBrightness
        ? Tt.lerp(Nt.active.effects.brightnessRange[0], Nt.active.effects.brightnessRange[1], Math.sqrt(nr))
        : 1,
      f = Nt.active.enableBlur ? Tt.lerp(Nt.active.effects.blurRange[0], Nt.active.effects.blurRange[1], nr) : 0;
    C0.value = d;
    const p = a ? nr : Math.min(1, Math.max(0, t / (1.5 * n)));
    Dt && Dt.setScrollLight(1 - Tt.smoothstep(t / n, 0.05, 0.8), 1 - Tt.smoothstep(p, HT, GT));
    const m = document.documentElement.scrollHeight - (t + n);
    ((ug = 1 - Tt.smoothstep(m / n, 0, 1.2)), (ce.domElement.style.filter = Nt.active.enableBlur ? `blur(${f}px)` : ""));
    let g = i - (t + n),
      v;
    try {
      v = document.querySelector(".footer__content");
    } catch (A) {
      console.error("Error querying sections:", A);
      return;
    }
    let _ = v ? v.offsetHeight : 0;
    ((_ *= 2), (_ = Math.min(_, Math.max(0, i - n))));
    let x = 0;
    if ((_ > 0 && g <= _ && (x = 1 - g / _), (k0 = x), !zv)) {
      const A = Eb(l),
        R = a ? Tt.smoothstep(u, A.breakFrom, A.breakTo) : 1,
        L = Tt.smoothstep(x, 0.15, 0.9),
        I = Tt.lerp(Qi.defaultVolume, JW, R),
        O = Qi.menuMuffle,
        k = Tt.lerp(I, ZW, L) * (1 - QW * O);
      Qi.audio && !Qi.isFadingOut && !Qi.isFadingIn && (Qi.audio.volume = k);
      const G = a ? Math.sin(Math.PI * R) * (1 - L) * (1 - O) : 0;
      Qi.setTone(Math.max(1 - R, L) * (1 - O), G);
    }
    const b = Bv / eq,
      S = -0.22 * (2 * Math.tan((Lt.fov * Math.PI) / 180 / 2) * Lt.position.z) * b,
      T = Tt.lerp(0, S, x),
      E = Lt.position.z - (Lt.position.z - 5) * b,
      w = Tt.lerp(h, E, x);
    if ((Zw(r, k0), Je)) {
      if (x > 0) {
        let X = Nt.active.enableBrightness ? Tt.lerp(d, 1, x * 2) : 1,
          U = Nt.active.enableBlur ? Tt.lerp(f, 0.01, x) : 0;
        ((C0.value = X), (ce.domElement.style.filter = Nt.active.enableBlur ? `blur(${U}px)` : ""));
      }
      const A = a ? 1 - Tt.smoothstep(u, XW, YW) : 0,
        R = Tt.smoothstep(x, 0.25, 0.75),
        L = !!(a && Dt) && R <= 0 && !document.documentElement.classList.contains("reduce-motion"),
        I = (X, U) => (L ? Math.min(1, Math.max(0, (u - X) / (U - X))) : 0),
        O = Eb(l);
      ((I0 = L ? Math.min(1, Math.max(0, ((u - BW) * l) / zW)) : 0), (kL = L && I0 >= 1 && u < Math.max(O.breakTo, O.aboutTo)));
      const k = I(O.breakFrom, O.breakTo);
      lg = Dt ? Dt.scrubWave(I(O.waveFrom, O.waveTo), { x: window.innerWidth / 2, y: window.innerHeight / 2 }) : 0;
      const G = Math.hypot(window.innerWidth / 2, window.innerHeight / 2) + 320;
      ag = k <= 0 ? 0 : k >= 1 ? 1 / 0 : k * G;
      const j = I(O.aboutFrom, O.aboutTo);
      ((s1 = 1 - Tt.smoothstep(j, UW, 1)), jW(L, j, j <= 0 ? 0 : j * G, a ? O.aboutTo * c : 0));
      const W = L ? (k < 1 ? 1 : 0) : A;
      ((ja = Math.max(a ? 1 - LW() : 0, R)),
        (kr.strength = ja > 0 ? 1 : 0),
        (s = Rt == null ? void 0 : Rt.uniforms) != null && s.u_hoverFade && (Rt.uniforms.u_hoverFade.value = ja));
      const ee = Math.max(W, R) * hg.value;
      if (((e = Rt == null ? void 0 : Rt.uniforms) != null && e.u_alpha && (Rt.uniforms.u_alpha.value = ee), an)) {
        const X = Tt.smoothstep(nr, HT, GT);
        an.userData.appear = a ? Math.max(X * A, R) : R;
      }
      ((Je.visible = ee > 0.003), (of.y = T), (of.z = w), ZL());
    }
  } catch (t) {
    console.error("Error in scroll handling:", t);
  }
}
function Fq(s) {
  const e = Math.min(0.1, Math.max(0, (s - KT) / 1e3));
  if (((KT = s), !Je)) return;
  Uq(e);
  const t = AW();
  if (k0 < 0.999) {
    if (ad) {
      const i = Si('[data-barba="container"]').at(-1);
      !(i && parseFloat(getComputedStyle(i).opacity) < 1) && !vA() && !je.isTweening(Je.scale) && Je.scale.setScalar(1);
    }
    ((Rr = 0), (ad = !1));
    return;
  }
  (Rr || t) && ((Rr += (t - Rr) * (1 - Math.exp(-e * (t >= 1 ? 4 : 6)))), Rr < 5e-4 && !t && (Rr = 0));
  const n = Rr > 0;
  ((n || ad) && ZL(), ad && !n && !vA() && !je.isTweening(Je.scale) && Je.scale.setScalar(1), (ad = n));
}
let qr = 0;
const Oq = 0.85,
  cA = -0.05,
  Nq = 2.5;
function uA(s) {
  return (cA + (Oq - cA) * Math.sqrt(Math.max(0, 1 - s)) + 0.05) / 1.55;
}
function Uq(s) {
  const e = RW();
  if (nr >= 0.001) {
    qr = 0;
    return;
  }
  if (qr || e) {
    const t = (e - qr) * (1 - Math.exp(-s * 6));
    ((qr = e >= 1 ? Math.min(1, qr + Math.max(t, s * Nq)) : qr + t), qr < 5e-4 && !e && (qr = 0));
  }
}
const Bq = 0.35;
function ZL() {
  if (!Je) return;
  const s = Rr * Rr * (3 - 2 * Rr),
    e = 2 * Math.tan((Lt.fov * Math.PI) / 180 / 2) * (Lt.position.z - of.z);
  ((Je.position.y = of.y - e * Bq * s),
    (Je.position.z = of.z),
    Rr > 0 && !je.isTweening(Je.scale) && Je.scale.setScalar(Math.max(1e-4, 1 - s)));
}
function mr() {
  return ce;
}
function Ic() {
  return Dt && ce ? { uniforms: Dt.uniforms.background, canvas: ce.domElement } : null;
}
const Pb = new B();
let hA = -1,
  h1 = window.innerWidth,
  d1 = window.innerHeight;
window.addEventListener(
  "resize",
  () => {
    ((h1 = window.innerWidth), (d1 = window.innerHeight));
  },
  { passive: !0 },
);
function f1() {
  if (hA === O0) return Pb;
  hA = O0;
  const s = Dt == null ? void 0 : Dt.uniforms;
  if (!s) return Pb.set(0, 0, 0);
  const e = s.post.pointer.value;
  return Pb.set(e.x * h1, e.y * d1, s.background.cursorOn.value);
}
function zq() {
  return tn;
}
function Hq() {
  return Lt;
}
function Au() {
  return Je;
}
const cd = new B(),
  Cm = new be();
function QL() {
  (Je.updateMatrixWorld(), Je.getWorldPosition(cd));
  const s = Bv * Je.scale.x,
    e = cd.distanceTo(Lt.position);
  if (e <= s) return null;
  ce.getSize(Cm);
  const n = ((s / Math.sqrt(e * e - s * s) / Math.tan(Tt.degToRad(Lt.fov / 2))) * Cm.y) / 2;
  return (cd.project(Lt), { x: ((cd.x + 1) / 2) * Cm.x, y: ((1 - cd.y) / 2) * Cm.y, r: n });
}
function Gq(s) {
  var l, c;
  if (
    s < VT ||
    ((VT = s + (Mb[0] + Math.random() * (Mb[1] - Mb[0])) * 1e3),
    !Je || !Lt || ja <= 0 || document.documentElement.classList.contains("reduce-motion")) ||
    !Je.visible ||
    Je.scale.x < 0.5 ||
    (((c = (l = Rt == null ? void 0 : Rt.uniforms) == null ? void 0 : l.u_alpha) == null ? void 0 : c.value) ?? 1) < 0.05
  )
    return;
  const e = QL();
  if (!e) return;
  const t = 0.6 + 0.4 * Math.random();
  if (Math.random() < OW && s - WT > NW * 1e3) {
    ((WT = s), kr.ring({ x: e.x, y: e.y }, e.r * 1.05, FW, t));
    return;
  }
  const n = Math.random() * Math.PI * 2,
    i = { x: Math.cos(n), y: Math.sin(n) },
    r = (Math.random() * 2 - 1) * e.r * 0.55,
    o = Math.sqrt(Math.max(e.r * e.r - r * r, 0)) * 1.05,
    a = { x: e.x - i.y * r, y: e.y + i.x * r };
  kr.sweep({ x: a.x - i.x * o, y: a.y - i.y * o }, { x: a.x + i.x * o, y: a.y + i.y * o }, DW, t);
}
let Zi = null;
function eI(s) {
  var t, n;
  if (!Je) return;
  if (
    (je.killTweensOf(Je.scale),
    !(
      Je.visible &&
      Je.scale.x > 0.001 &&
      (((n = (t = Rt == null ? void 0 : Rt.uniforms) == null ? void 0 : t.u_alpha) == null ? void 0 : n.value) ?? 1) > 0.01
    ) || document.documentElement.classList.contains("reduce-motion"))
  ) {
    ((Zi = null), Je.scale.setScalar(0));
    return;
  }
  Zi = { from: performance.now(), ms: s * 1e3 };
}
function dA() {
  Zi && ((Zi = null), Je && Je.scale.setScalar(0));
}
function Vq() {
  var r, o, a;
  if (!Je || !ce) return;
  const s = performance.now();
  (Zi && s - Zi.from >= Zi.ms && ((Zi = null), Je.scale.setScalar(0)), Je.scale.x < 0.001 ? (Rd = null) : (Rd ?? (Rd = s)));
  let e = Zi
      ? 1 - (s - Zi.from) / Zi.ms
      : document.documentElement.classList.contains("reduce-motion")
        ? 1
        : Rd === null
          ? 0
          : Math.min(1, (s - Rd) / (IL * 1e3)),
    t = e >= 1 ? 1e3 : Zi ? uA(1 - e) : SP(e);
  qr > 0 && e > 0 && ((t = Math.min(t, uA(qr))), (e = Math.min(e, 0.999)));
  const n = ag > 0 && e > 0;
  (n && (e = Math.min(e, 0.999)), (Sr.uReveal.value = t), ce.getSize(Gr.canvas), kr.resize(Gr.canvas.x, Gr.canvas.y));
  const i =
    e > 0 &&
    Je.scale.x >= 0.001 &&
    (((o = (r = Rt == null ? void 0 : Rt.uniforms) == null ? void 0 : r.u_alpha) == null ? void 0 : o.value) ?? 1) > 0.01;
  if (
    (kr.draw(s, document.documentElement.classList.contains("reduce-motion") || !i),
    Fs && (Fs.visible = i && (e < 1 || kr.active(s))),
    Fs && Fs.layers.set(n ? 0 : rf),
    Lr && (Lr.visible = i && !Zi && (e < 1 || kr.active(s))),
    i && e >= 1 && Gq(s),
    e > 0 && e < 1)
  ) {
    Je.updateMatrixWorld();
    const l = ((a = Je.geometry.boundingSphere) == null ? void 0 : a.radius) ?? Bv;
    xP(Sr, { camera: Lt, model: Je, size: Gr.size.setScalar(l * 2), width: Gr.canvas.x, height: Gr.canvas.y, dpr: ce.getPixelRatio() });
  }
  if (
    ((Sr.uFlip.value = n ? 1 : 0),
    Sr.uCursor.value.copy(f1()),
    Sr.uWave.value.set(Gr.canvas.x / 2, Gr.canvas.y / 2, n && lg > 0 && Number.isFinite(lg) ? lg : -1),
    n)
  ) {
    (Sr.uCentre.value.set(Gr.canvas.x / 2, Gr.canvas.y / 2), Sr.uHalf.value.set(Tb, Tb));
    const l = Number.isFinite(ag) ? 1.46 - (0.58 * ag) / Tb : -1e3;
    Sr.uReveal.value = Math.min(Sr.uReveal.value, (l + 0.05) / 1.55);
  }
}
function Wq() {
  return Mu;
}
function qq() {
  Dt == null || Dt.restartReveal();
}
function fA(s = 1) {
  Dt == null || Dt.stir(s);
}
const Xq = 1,
  Yq = 300,
  $q = 0.55;
function Kq() {
  var i, r;
  if (
    !Je ||
    !Lt ||
    !ce ||
    !Je.visible ||
    (((r = (i = Rt == null ? void 0 : Rt.uniforms) == null ? void 0 : i.u_alpha) == null ? void 0 : r.value) ?? 1) < 0.05 ||
    document.documentElement.classList.contains("reduce-motion")
  )
    return 0;
  const s = QL(),
    e = ce.domElement.getBoundingClientRect(),
    t = s ? { x: e.left + s.x, y: e.top + s.y } : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  document.dispatchEvent(
    new CustomEvent("awk:background-wave", { detail: { x: t.x / window.innerWidth, y: t.y / window.innerHeight, reverse: !0, orb: !0 } }),
  );
  const n = Math.hypot(Math.max(t.x, window.innerWidth - t.x), Math.max(t.y, window.innerHeight - t.y));
  return Math.max(0, Math.max(0, n - Yq) / bc - $q);
}
function tI(s) {
  document.dispatchEvent(new CustomEvent("awk:background-wave-hold", { detail: { seconds: s + 0.2 } }));
}
const jq = 0.6;
let Zo = null;
function p1(s, e = 0) {
  Je &&
    (m1(),
    (Zi = null),
    Je.scale.setScalar(0),
    tI(e),
    (Zo = je.delayedCall(e, () => {
      Zo = je
        .timeline({
          delay: Kq(),
          onComplete: () => {
            Zo = null;
          },
        })
        .to(Je.scale, { x: 1, y: 1, z: 1, duration: s, ease: kn }, 0)
        .call(sI, null, jq);
    })));
}
const nI = Math.PI * 2 * 1.05,
  pA = (266 * Math.PI) / 180,
  Pm = { x: -1299, y: 678 },
  mA = (() => {
    const s = Math.hypot(Pm.x, Pm.y);
    return { y: Pm.x / s, x: Pm.y / s };
  })(),
  Jq = -Math.log(1 - sg.easingFactor) * 60;
let Cs = null,
  gA = 0;
function iI() {
  const e = (Si('[data-barba="container"]').at(-1) || document).querySelector("[data-orb]");
  return !!e && e.getBoundingClientRect().bottom > window.innerHeight / 2;
}
function sI() {
  iI() && (Cs = { speed: pA / 2, from: performance.now(), held: nI / pA, eased: 0, turned: 0 });
}
const Zq = 12,
  Qq = 0.25;
function eX(s, e) {
  const t = Math.min(1, s / Qq);
  return Zq * t * t * (3 - 2 * t) * e;
}
const Lm = [6, 12],
  tX = 2;
let ud = 0;
function nX(s) {
  if ((ud || (ud = s + Lm[1] * 1e3), s < ud)) return;
  const e = Qi.audio,
    t = (e && !e.paused) || Qi.microphoneActive,
    n =
      (Je == null ? void 0 : Je.visible) &&
      Je.scale.x > 0.95 &&
      !Cs &&
      !Zo &&
      !document.hidden &&
      !document.documentElement.classList.contains("reduce-motion") &&
      iI();
  if (t || !n) {
    ud = s + tX * 1e3;
    return;
  }
  (sI(), (ud = s + (Lm[0] + Math.random() * (Lm[1] - Lm[0])) * 1e3));
}
function iX(s) {
  var o, a, l;
  nX(s);
  const e = Math.min(0.1, Math.max(0, (s - gA) / 1e3));
  if (((gA = s), !Cs || !Je)) {
    (a = (o = Rt == null ? void 0 : Rt.uniforms) == null ? void 0 : o.u_beat) != null && a.value && (Rt.uniforms.u_beat.value = 0);
    return;
  }
  const t = (s - Cs.from) / 1e3 < Cs.held,
    n = t ? Cs.speed : 0;
  Cs.eased += (n - Cs.eased) * (1 - Math.exp(-Jq * e));
  const i = n + Cs.eased;
  if (!t && i < 0.01) {
    Cs = null;
    return;
  }
  Cs.turned += i * e;
  const r = Math.max(0, 1 - Cs.turned / nI);
  ((l = Rt == null ? void 0 : Rt.uniforms) != null && l.u_beat && (Rt.uniforms.u_beat.value = eX((s - Cs.from) / 1e3, r)),
    (Je.rotation.y += i * e * mA.y),
    (Je.rotation.x += i * e * mA.x));
}
function m1() {
  (Zo == null || Zo.kill(), (Zo = null));
}
const hg = { value: 1 };
function sX(s) {
  Je &&
    (m1(),
    (Zi = null),
    je.killTweensOf(Je.scale),
    je.killTweensOf(hg),
    Je.scale.setScalar(1),
    (Rd = performance.now() - IL * 1e3 - 1),
    (hg.value = 0),
    Ac(),
    je.to(hg, { value: 1, duration: s, ease: kn, onUpdate: Ac }));
}
const vA = () => !!Zo;
let hd = null;
function rX() {
  const s = Qi.analyser,
    e = Qi.audio;
  if (!s) return null;
  const n = e && !e.paused && !e.muted ? Math.min(1, Math.sqrt(e.volume / Math.max(Qi.defaultVolume || 0.1, 0.001))) : 0,
    i = Qi.microphoneActive ? 1 : 0,
    r = Math.max(n, i);
  if (!r) return null;
  ((!hd || hd.length !== s.frequencyBinCount) && (hd = new Uint8Array(s.frequencyBinCount)), s.getByteFrequencyData(hd));
  const o = (a, l) => {
    let c = 0;
    for (let u = a; u < l; u++) c += hd[u];
    return c / ((l - a) * 255);
  };
  return { level: o(0, 24), bass: o(0, 3), high: o(6, 20), gain: r };
}
const So = new B(),
  _A = new B(),
  bA = new B();
function oX() {
  var e, t;
  if (
    !Je ||
    !Lt ||
    !Je.visible ||
    Je.scale.x < 0.05 ||
    (((t = (e = Rt == null ? void 0 : Rt.uniforms) == null ? void 0 : e.u_alpha) == null ? void 0 : t.value) ?? 1) < 0.2
  )
    return null;
  (Je.getWorldPosition(So), Je.geometry.boundingSphere || Je.geometry.computeBoundingSphere());
  const s = Je.geometry.boundingSphere.radius * Je.scale.x;
  return (
    bA.set(0, 1, 0).applyQuaternion(Lt.quaternion),
    _A.copy(So).addScaledVector(bA, s).project(Lt),
    So.project(Lt),
    So.z > 1 || Math.abs(So.x) > 3 || Math.abs(So.y) > 3 ? null : { x: So.x * Lt.aspect, y: So.y, radius: Math.abs(_A.y - So.y) }
  );
}
function aX() {
  Dt == null || Dt.holdScroll();
}
function yA() {
  Dt == null || Dt.releaseScroll();
}
function rI() {
  Dt == null || Dt.rebaseScroll();
}
function lX() {
  ((nr = 0), (Aa = Nt ? Nt.active.effects.rotationInfluence : 1), Je && Je.position.set(0, 0, 0));
}
let zv = !1;
function Ru() {
  zv = !0;
}
function Cu() {
  zv = !1;
}
function cX() {
  return zv;
}
Mn.on("scroll", Ac);


export {
  BT as onPointerMove,
  zT as onPointerRelease,
  kW as setSceneConfig,
  OL as ORB_TOOLTIP_OFF,
  zs as viewport,
  lx as requestDeviceOrientation,
  lq as initSceneLoading,
  cq as initScene,
  VL as precompile,
  WL as onFrame,
  ap as addPageObject,
  r1 as PAGE_BEND_VERTEX,
  o1 as pageBendGeometry,
  qL as getFrameId,
  l1 as opacityOf,
  c1 as rectInCanvas,
  zf as matrixOf,
  YL as applyDomMatrix,
  u1 as placeAtRect,
  Dq as onResize,
  Ac as onScroll,
  mr as getRenderer,
  Ic as getBackground,
  f1 as getCursorUniform,
  zq as getScene,
  Hq as getCamera,
  Au as getOrb,
  eI as shrinkOrb,
  dA as finishOrbShrink,
  Wq as getEnvironment,
  qq as restartBackgroundReveal,
  fA as stirBackground,
  Xq as ORB_ARRIVE_DELAY,
  tI as holdBackgroundWave,
  p1 as growOrb,
  m1 as cancelOrbGrow,
  sX as fadeOrbIn,
  aX as holdBackgroundScroll,
  yA as releaseBackgroundScroll,
  rI as rebaseBackgroundScroll,
  lX as resetOrb,
  Ru as holdScrollVolume,
  Cu as releaseScrollVolume,
  cX as isScrollVolumeHeld,
};
