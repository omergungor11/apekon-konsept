// @ts-nocheck
/**
 * visuals/chromeText — [data-chrome-text] WebGL text
 * Unit: visuals · Port of reference/assets/script.pretty.js L47762–48112.
 *
 * `ChromeScene` (bundle `oL`): a room of emissive boxes, PMREM-filtered into the environment chrome objects reflect
 * (three's RoomEnvironment layout); also used by the footer emblem.
 * `[data-chrome-text][data-chrome-model]`: a GLB of letters in chrome, each letter on its own spring-driven pivot
 * (tilt after the pointer / device orientation, drag to swing, click to push), revealed on `awk:play`. Drawn in the
 * main renderer (onFrame) when there is one, else on its own `.chrome-text__canvas`.
 * No element of the six pages carries `data-chrome-text` (the module is ported for completeness).
 */
/* eslint-disable */
import {
  ACESFilmicToneMapping,
  BackSide,
  BoxGeometry,
  Color,
  Group,
  InstancedMesh,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PMREMGenerator,
  PerspectiveCamera,
  PointLight,
  Raycaster,
  SRGBColorSpace,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { getRenderer, onFrame, precompile, rectInCanvas } from "@/runtime/gl/scene";
import { loadGlbModel } from "@/runtime/gl/triangleGrid";
import { ModelReveal, easeInOutQuad } from "@/runtime/gl/viewHelpers";
import { isReducedMotion } from "@/runtime/sections/reveal";
import { isInHiddenRoute } from "./productVisuals";

/** bundle `oL` (L47762) — used by: visuals/footerEmblem */
export class ChromeScene extends Scene {
  constructor() {
    (super(), (this.name = "RoomEnvironment"), (this.position.y = -3.5));
    const e = new BoxGeometry();
    e.deleteAttribute("uv");
    const t = new MeshStandardMaterial({ side: BackSide }),
      n = new MeshStandardMaterial(),
      i = new PointLight(16777215, 900, 28, 2);
    (i.position.set(0.418, 16.199, 0.3), this.add(i));
    const r = new Mesh(e, t);
    (r.position.set(-0.757, 13.219, 0.717), r.scale.set(31.713, 28.305, 28.591), this.add(r));
    const o = new InstancedMesh(e, n, 6),
      a = new Object3D();
    (a.position.set(-10.906, 2.009, 1.846),
      a.rotation.set(0, -0.195, 0),
      a.scale.set(2.328, 7.905, 4.651),
      a.updateMatrix(),
      o.setMatrixAt(0, a.matrix),
      a.position.set(-5.607, -0.754, -0.758),
      a.rotation.set(0, 0.994, 0),
      a.scale.set(1.97, 1.534, 3.955),
      a.updateMatrix(),
      o.setMatrixAt(1, a.matrix),
      a.position.set(6.167, 0.857, 7.803),
      a.rotation.set(0, 0.561, 0),
      a.scale.set(3.927, 6.285, 3.687),
      a.updateMatrix(),
      o.setMatrixAt(2, a.matrix),
      a.position.set(-2.017, 0.018, 6.124),
      a.rotation.set(0, 0.333, 0),
      a.scale.set(2.002, 4.566, 2.064),
      a.updateMatrix(),
      o.setMatrixAt(3, a.matrix),
      a.position.set(2.291, -0.756, -2.621),
      a.rotation.set(0, -0.286, 0),
      a.scale.set(1.546, 1.552, 1.496),
      a.updateMatrix(),
      o.setMatrixAt(4, a.matrix),
      a.position.set(-2.193, -0.369, -5.547),
      a.rotation.set(0, 0.516, 0),
      a.scale.set(3.875, 3.487, 2.986),
      a.updateMatrix(),
      o.setMatrixAt(5, a.matrix),
      this.add(o));
    const l = new Mesh(e, emissive(50));
    (l.position.set(-16.116, 14.37, 8.208), l.scale.set(0.1, 2.428, 2.739), this.add(l));
    const c = new Mesh(e, emissive(50));
    (c.position.set(-16.109, 18.021, -8.207), c.scale.set(0.1, 2.425, 2.751), this.add(c));
    const u = new Mesh(e, emissive(17));
    (u.position.set(14.904, 12.198, -1.832), u.scale.set(0.15, 4.265, 6.331), this.add(u));
    const h = new Mesh(e, emissive(43));
    (h.position.set(-0.462, 8.89, 14.52), h.scale.set(4.38, 5.441, 0.088), this.add(h));
    const d = new Mesh(e, emissive(20));
    (d.position.set(3.235, 11.486, -12.541), d.scale.set(2.5, 2, 0.1), this.add(d));
    const f = new Mesh(e, emissive(100));
    (f.position.set(0, 20, 0), f.scale.set(1, 0.1, 1), this.add(f));
  }
  dispose() {
    const e = new Set();
    this.traverse((t) => {
      t.isMesh && (e.add(t.geometry), e.add(t.material));
    });
    for (const t of e) t.dispose();
  }
}

/** bundle `au` */
function emissive(s) {
  return new MeshLambertMaterial({ color: 0, emissive: 16777215, emissiveIntensity: s });
}

/** bundle `wV`…`lT` */
const PLAY_DELAY = 1.2, // s after awk:play before the reveal starts
  REVEAL_SECONDS = 5.5,
  TILT_X = 0.24,
  TILT_Y = 0.36,
  OMEGAS = [7.4, 6.2, 5.2], // the letters' spring frequencies
  TILT_DAMPING = 0.55,
  ENV_TILT_X = 0.35,
  ENV_TILT_Y = 1.1,
  ORIENTATION_RANGE = 28, // degrees of device tilt for a full lean
  DRAG_SWING = 0.004, // radians per px dragged
  SWING_MAX = 0.7,
  HELD_OMEGA = 16,
  FREE_OMEGA = 6,
  FREE_DAMPING = 0.3,
  DRAG_THRESHOLD = 6, // px before a press becomes a drag
  PUSH_KICK = -3.2,
  SWING_KICK = 2.4,
  PUSH_OMEGA = 9,
  PUSH_DAMPING = 0.35,
  BOB = 0.05,
  IDLE_SWAY = 0.05;

/** bundle `ed`: a damped spring step */
function spring(s, e, t, n, i) {
  ((s.v += (t * t * (e - s.x) - 2 * n * t * s.v) * i), (s.x += s.v * i));
}

/** bundle `OV` (L47854) */
function initChromeTextElement(s) {
  const e = s.dataset.chromeModel;
  if (!e) return;
  s.dataset.gl = "pending";
  let t = getRenderer();
  const n = !!t;
  let i = null;
  if (!n) {
    ((i = document.createElement("canvas")), (i.className = "chrome-text__canvas"), i.setAttribute("aria-hidden", "true"));
    try {
      t = new WebGLRenderer({ canvas: i, antialias: !0, alpha: !0, powerPreference: "high-performance" });
    } catch {
      delete s.dataset.gl;
      return;
    }
    (t.setClearColor(0, 0),
      (t.outputColorSpace = SRGBColorSpace),
      (t.toneMapping = ACESFilmicToneMapping),
      t.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)),
      s.append(i));
  }
  const r = new PerspectiveCamera(31, 1, 0.1, 100);
  r.position.set(0, 0, 14);
  const o = new Scene(),
    a = new PMREMGenerator(t),
    l = new ChromeScene(),
    c = new Mesh(new BoxGeometry(7, 0.08, 5), new MeshBasicMaterial({ color: new Color(2, 2, 2), toneMapped: !1 }));
  (c.position.set(0, 7, 1), l.add(c));
  const u = a.fromScene(l, 0.009, 0.1, 100, { size: 1024 });
  (l.dispose(), a.dispose());
  const h = new MeshPhysicalMaterial({ color: 13619666, roughness: 0, metalness: 1, envMap: u.texture, envMapIntensity: 1, transparent: !0 }),
    d = new ModelReveal(h),
    f = new Group();
  o.add(f);
  const p = [],
    m = [],
    g = new Vector3(1, 1, 1);
  let v = 0;
  const _ = { x: 0, y: 0 },
    x = { x: 0, y: 0 };
  let b = null,
    S = 0,
    T = 0,
    E = performance.now(),
    w = !1,
    A = null,
    R = null,
    L = null;
  const I = new Raycaster(),
    O = new Vector2(),
    k = () => {
      b === null && (b = performance.now() + PLAY_DELAY * 1e3);
    };
  s.addEventListener("awk:play", k);
  const G = (ue) => {
      const q = s.getBoundingClientRect();
      return { x: ue.clientX - q.left, y: ue.clientY - q.top };
    },
    j = (ue) => {
      (O.set((ue.x / s.clientWidth) * 2 - 1, 1 - (ue.y / s.clientHeight) * 2), I.setFromCamera(O, r));
      const q = I.intersectObjects(m, !1)[0];
      return q ? { character: p[m.indexOf(q.object)], point: q.object.worldToLocal(q.point.clone()) } : null;
    },
    W = (ue) => {
      ((_.x = (ue.clientX / window.innerWidth) * 2 - 1), (_.y = (ue.clientY / window.innerHeight) * 2 - 1));
      const q = G(ue);
      if ((d.point(q), L)) {
        const $ = q.x - L.startX,
          J = q.y - L.startY;
        (Math.hypot($, J) > DRAG_THRESHOLD && (L.moved = !0),
          (L.character.swingGoal.x = MathUtils.clamp($ * DRAG_SWING, -SWING_MAX, SWING_MAX)),
          (L.character.swingGoal.y = MathUtils.clamp(J * DRAG_SWING, -SWING_MAX, SWING_MAX)));
      }
    },
    ee = () => {
      ((_.x = _.y = 0), d.point(null));
    },
    X = (ue) => {
      var J;
      if ((me(), isReducedMotion() || d.reveal < 1)) return;
      const q = j(G(ue));
      if (!q) return;
      const $ = G(ue);
      ((L = { character: q.character, startX: $.x, startY: $.y, moved: !1, point: q.point }),
        (J = s.setPointerCapture) == null || J.call(s, ue.pointerId));
    },
    U = () => {
      if (!L) return;
      const { character: ue } = L;
      (L.moved ||
        ((ue.push.v += PUSH_KICK),
        (ue.swing.y.v += SWING_KICK * (L.point.y > ue.centre.y ? -1 : 1)),
        (ue.swing.x.v += SWING_KICK * (L.point.x > ue.centre.x ? 1 : -1) * 0.6)),
        (ue.swingGoal.x = ue.swingGoal.y = 0),
        (L = null));
    };
  (window.addEventListener("pointermove", W, { passive: !0 }),
    document.documentElement.addEventListener("pointerleave", ee),
    s.addEventListener("pointerdown", X),
    window.addEventListener("pointerup", U),
    window.addEventListener("pointercancel", U));
  const oe = (ue) => {
    ue.beta == null ||
      ue.gamma == null ||
      (R ?? (R = { beta: ue.beta, gamma: ue.gamma }),
      (A = {
        x: MathUtils.clamp((ue.gamma - R.gamma) / ORIENTATION_RANGE, -1, 1),
        y: MathUtils.clamp((ue.beta - R.beta) / ORIENTATION_RANGE, -1, 1),
      }));
  };
  window.addEventListener("deviceorientation", oe);
  let ve = !1;
  function me() {
    ve ||
      typeof (typeof DeviceOrientationEvent == "undefined" ? void 0 : DeviceOrientationEvent.requestPermission) != "function" ||
      ((ve = !0), DeviceOrientationEvent.requestPermission().catch(() => {}));
  }
  const qe = () => {
      const ue = s.clientWidth,
        q = s.clientHeight;
      if (!ue || !q) return;
      (n || t.setSize(ue, q, !1), d.resize(ue, q), (r.aspect = ue / q), r.updateProjectionMatrix());
      const $ = 2 * Math.tan(MathUtils.degToRad(r.fov / 2)) * r.position.z,
        J = $ * r.aspect,
        F = r.aspect < 1;
      (f.scale.setScalar(Math.min((J * (F ? 0.8 : 0.62)) / g.x, ($ * (F ? 0.5 : 0.42)) / g.y)), (v = F ? 0 : $ * 0.07));
    },
    Ve = new ResizeObserver(qe),
    nt = (ue) => {
      const q = Math.min(0.05, (ue - E) / 1e3);
      E = ue;
      const $ = isReducedMotion();
      ($ || (S += q), $ ? (d.reveal = 1) : b !== null && (d.reveal = easeInOutQuad(Math.min(1, Math.max(0, (ue - b) / (REVEAL_SECONDS * 1e3))))));
      const J = A || _;
      (p.forEach((F, ae) => {
        if (!$) {
          (spring(F.tilt.x, J.x, F.omega, TILT_DAMPING, q), spring(F.tilt.y, J.y, F.omega, TILT_DAMPING, q));
          const Ie = (L == null ? void 0 : L.character) === F,
            ze = Ie ? HELD_OMEGA : FREE_OMEGA,
            ut = Ie ? 1 : FREE_DAMPING;
          (spring(F.swing.x, F.swingGoal.x, ze, ut, q), spring(F.swing.y, F.swingGoal.y, ze, ut, q), spring(F.push, 0, PUSH_OMEGA, PUSH_DAMPING, q));
        }
        const Te = S + ae * 1.7;
        ((F.pivot.rotation.y = F.tilt.x.x * TILT_Y + F.swing.x.x + Math.sin(Te * 0.37) * IDLE_SWAY),
          (F.pivot.rotation.x = F.tilt.y.x * TILT_X + F.swing.y.x + Math.sin(Te * 0.29 + 1.3) * IDLE_SWAY * 0.6),
          F.pivot.position.set(F.centre.x, F.centre.y + Math.sin(Te * 0.53) * BOB, F.centre.z + F.push.x));
      }),
        (f.position.y = v),
        (x.x += (J.y * ENV_TILT_X - x.x) * (1 - Math.exp(-q * 4))),
        (x.y += (J.x * ENV_TILT_Y - x.y) * (1 - Math.exp(-q * 4))),
        h.envMapRotation.set(x.x, x.y, 0),
        f.updateMatrixWorld(),
        d.update({ now: ue, camera: r, model: f, size: g, width: s.clientWidth, height: s.clientHeight, dpr: t.getPixelRatio(), still: $ }),
        n || t.render(o, r));
    };
  let Q = 1;
  const he = (ue) => {
      let q = 1;
      for (
        ;
        ue && ue !== document.documentElement && ((q *= parseFloat(getComputedStyle(ue).opacity) || 0), q !== 0);
        ue = ue.parentElement
      );
      return q;
    },
    we = n
      ? onFrame({
          area: () => {
            if (!w || !p.length || !s.isConnected || ((Q = he(s)), Q <= 0)) return null;
            const ue = rectInCanvas(s);
            return ue.y + ue.h > 0 && ue.y < window.innerHeight ? ue : null;
          },
          draw: (ue, q) => {
            d.uniforms.uOrigin.value.set(q.x, q.y);
            const $ = ue.toneMapping,
              J = ue.toneMappingExposure,
              F = h.opacity;
            ((ue.toneMapping = ACESFilmicToneMapping),
              (ue.toneMappingExposure = 1),
              (h.opacity = F * Q),
              ue.render(o, r),
              (h.opacity = F),
              (ue.toneMapping = $),
              (ue.toneMappingExposure = J));
          },
        })
      : null,
    fe = (ue) => {
      if (((T = 0), !s.isConnected)) {
        Oe();
        return;
      }
      w && (nt(ue), (T = requestAnimationFrame(fe)));
    },
    ge = new IntersectionObserver(([ue]) => {
      ((w = ue.isIntersecting), w && !T && p.length && ((E = performance.now()), (T = requestAnimationFrame(fe))));
    });
  function Oe() {
    (cancelAnimationFrame(T),
      (T = 0),
      Ve.disconnect(),
      ge.disconnect(),
      s.removeEventListener("awk:play", k),
      s.removeEventListener("pointerdown", X),
      window.removeEventListener("pointermove", W),
      window.removeEventListener("pointerup", U),
      window.removeEventListener("pointercancel", U),
      window.removeEventListener("deviceorientation", oe),
      document.documentElement.removeEventListener("pointerleave", ee),
      m.forEach((ue) => ue.geometry.dispose()),
      h.dispose(),
      d.dispose(),
      u.dispose(),
      n ? we() : (t.dispose(), i.remove()),
      delete s._awkRelease,
      // CLONE: see productVisuals isInHiddenRoute.
      s.classList.remove("is-gl"),
      delete s.dataset.gl);
  }
  ((s._awkRelease = Oe),
    loadGlbModel(e)
      .then(({ parts: ue, size: q }) => {
        if (!s._awkRelease) {
          ue.forEach(($) => $.dispose());
          return;
        }
        (g.copy(q),
          ue.forEach(($, J) => {
            const F = $.boundingBox.getCenter(new Vector3()),
              ae = new Group();
            ae.position.copy(F);
            const Te = new Mesh($, h);
            (Te.position.copy(F).negate(), ae.add(Te), f.add(ae), m.push(Te));
            const Ie = OMEGAS[Math.min(J, OMEGAS.length - 1)];
            p.push({
              pivot: ae,
              centre: F,
              omega: Ie,
              tilt: { x: { x: 0, v: 0 }, y: { x: 0, v: 0 } },
              swing: { x: { x: 0, v: 0 }, y: { x: 0, v: 0 } },
              swingGoal: { x: 0, y: 0 },
              push: { x: 0, v: 0 },
            });
          }),
          qe(),
          we && precompile(o, r, { toneMapping: ACESFilmicToneMapping }),
          Ve.observe(s),
          ge.observe(s),
          s.classList.add("is-gl"),
          (s.dataset.gl = "on"));
      })
      .catch(() => {
        (Oe(), delete s.dataset.gl);
      }));
}

/** bundle `NV` (L48103) — used by: scroll/navigation */
export function releaseChromeText(s?: ParentNode | null): void {
  s == null ||
    s.querySelectorAll("[data-chrome-text]").forEach((e) => {
      var t;
      return (t = e._awkRelease) == null ? void 0 : t.call(e);
    });
}

/** bundle `UV` (L48110) — used by: core/page */
export function initChromeText(s: ParentNode = document): void {
  s.querySelectorAll("[data-chrome-text]:not([data-gl])").forEach((e) => isInHiddenRoute(e) || initChromeTextElement(e));
}
