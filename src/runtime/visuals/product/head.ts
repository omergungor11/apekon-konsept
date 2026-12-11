// @ts-nocheck
/**
 * visuals/product/head — the "head" visual (Apekon Studio): andreas-head.glb lit in turn by five studio looks, with a
 * contact shadow and a floor reflection, following the pointer.
 * Port of reference/assets/script.pretty.js L46431–46694.
 */
/* eslint-disable */
import {
  ACESFilmicToneMapping,
  Box3,
  BufferAttribute,
  CanvasTexture,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  SRGBColorSpace,
  Scene,
  Vector3,
  WebGLRenderTarget,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { LOOKS, bakeLook, blendBackdrop, createBackdrop, createEnvBlend, luminanceOf, precompilePmrem } from "./lighting";

/** bundle `$9` */
const HEAD_URL = "/models/andreas-head.glb";
/** bundle `fb`: the head's pixel ratio */
const HEAD_DPR = 1;
/** bundle `jE`: the head's height in world units */
const HEAD_HEIGHT = 2.2;
/** bundle `Xy`: the floor */
const FLOOR_Y = -1.17;
/** bundle `pb`, `JE`: seconds a look holds, seconds it takes to turn into the next */
const LOOK_HOLD = 3,
  LOOK_TURN = 1.6;
/** bundle `K9`: the reflection's fade (in head heights below the floor) */
const REFLECTION_FADE = [0.03, 0.8];
/** bundle `j9` */
const smoothstep01 = (s) => s * s * (3 - 2 * s);

/** bundle `J9`: the floor reflection's material: the head's, mirrored and faded with depth below the floor */
function reflectionMaterial(s, e) {
  const t = s.clone();
  ((t.transparent = !0), (t.depthWrite = !1));
  const [n, i] = REFLECTION_FADE;
  return (
    (t.onBeforeCompile = (r) => {
      ((r.uniforms.awkReflection = e),
        (r.vertexShader = r.vertexShader
          .replace(
            "#include <common>",
            `#include <common>
varying float vAwkWorldY;`,
          )
          .replace(
            "#include <project_vertex>",
            `#include <project_vertex>
vAwkWorldY = (modelMatrix * vec4(transformed, 1.0)).y;`,
          )),
        (r.fragmentShader = r.fragmentShader
          .replace(
            "#include <common>",
            `#include <common>
varying float vAwkWorldY;
uniform float awkReflection;`,
          )
          .replace(
            "#include <dithering_fragment>",
            `#include <dithering_fragment>
                float awkDepth = ${FLOOR_Y.toFixed(3)} - vAwkWorldY;
                gl_FragColor.a *= awkReflection * (1.0 - smoothstep(${(n * HEAD_HEIGHT).toFixed(3)}, ${(i * HEAD_HEIGHT).toFixed(3)}, awkDepth));`,
          )));
    }),
    t
  );
}

/** bundle `Z9`: ACES and sRGB baked into the material, for when the head renders into a buffer of the main renderer */
const BAKED_ACES = `
vec3 awkRRTAndODTFit(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.4329510)+.238081;return a/b;}
vec3 awkACES(vec3 color){
  const mat3 i=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));
  const mat3 o=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));
  color*=1./.6;
  return clamp(o*awkRRTAndODTFit(i*color),0.,1.);
}`;

/** bundle `Q9` */
function bakeToneMapping(s) {
  const e = s.onBeforeCompile,
    t = s.customProgramCacheKey();
  ((s.onBeforeCompile = (n, i) => {
    (e.call(s, n, i),
      (n.fragmentShader = n.fragmentShader
        .replace("#include <common>", `#include <common>${BAKED_ACES}`)
        .replace("#include <tonemapping_fragment>", "gl_FragColor.rgb=awkACES(gl_FragColor.rgb);")
        .replace("#include <colorspace_fragment>", "gl_FragColor=sRGBTransferOETF(gl_FragColor);")));
  }),
    (s.customProgramCacheKey = () => `baked:${t}`));
}

/** bundle `eV` (L46494): the head visual. `s`: its canvas (own renderer) or null-ish when `shared` (the main renderer,
 * drawn into a buffer: `output`); `e`: called when it fails. */
export function createHeadVisual(s, e, { banner: t = !1, brightFirst: n = !1, shared: i = null } = {}) {
  const r = n ? LOOKS.findIndex((ve) => luminanceOf(ve.background.outer) > 0.5) : -1,
    o = r > 0 ? [...LOOKS.slice(r), ...LOOKS.slice(0, r)] : LOOKS;
  let a = i;
  const l = i ? new WebGLRenderTarget(1, 1, { samples: 4 }) : null;
  if (!i) {
    try {
      a = new WebGLRenderer({ canvas: s, antialias: !0, powerPreference: "high-performance" });
    } catch {
      return (e(), null);
    }
    ((a.outputColorSpace = SRGBColorSpace), (a.toneMapping = ACESFilmicToneMapping), (a.toneMappingExposure = 1));
  }
  const c = new Color(),
    u = new Color(),
    h = new Scene(),
    d = createBackdrop();
  h.add(d);
  const f = new PMREMGenerator(a),
    p = o.map(bakeLook),
    m = [],
    g = (ve) => m[ve] || (m[ve] = p[ve].texture()); // bundle: p[ve].filter(f) (see createEnvBlend)
  let v = null,
    _ = !1;
  const x = precompilePmrem(a, f).then(() => {
      _ || (g(0), (v = createEnvBlend(a, f, m[0])), (h.environment = v.texture), oe(0, 0), (k.applied = "0:0"));
    }),
    b = (ve) => {
      const me = (ve + 1) % o.length;
      !m[me] && p[me].step(12) && g(me);
    },
    S = new PerspectiveCamera(28, 1, 0.1, 50);
  S.position.set(0, 0.15, 7.2);
  const T = document.createElement("canvas");
  T.width = T.height = 128;
  const E = T.getContext("2d"),
    w = E.createRadialGradient(64, 64, 0, 64, 64, 64);
  (w.addColorStop(0, "rgba(0,0,0,1)"),
    w.addColorStop(0.45, "rgba(0,0,0,0.5)"),
    w.addColorStop(1, "rgba(0,0,0,0)"),
    (E.fillStyle = w),
    E.fillRect(0, 0, 128, 128));
  const A = new MeshBasicMaterial({ map: new CanvasTexture(T), transparent: !0, depthWrite: !1 }),
    R = new Mesh(new PlaneGeometry(1, 1), A);
  ((R.rotation.x = -Math.PI / 2), (R.position.y = FLOOR_Y + 0.001), (R.renderOrder = 1), h.add(R));
  const L = new Group();
  ((L.scale.y = -1), (L.position.y = FLOOR_Y * 2));
  const I = new Group();
  (L.add(I), h.add(L));
  const O = new Group();
  h.add(O);
  const k = { ready: !1, lx: 0.6, ly: -0.5, turn: 0, tilt: 0, clock: 0, applied: "" },
    G = new MeshPhysicalMaterial({ clearcoat: 1e-4 }),
    j = { value: 0 },
    W = reflectionMaterial(G, j);
  i && [G, W, A].forEach(bakeToneMapping);
  let ee = 0.3;
  const X = new Color(),
    U = new Color(),
    oe = (ve, me) => {
      const qe = o[ve],
        Ve = (ve + 1) % o.length,
        nt = o[Ve],
        Q = (fe, ge) => fe + (ge - fe) * me;
      (v.blend(g(ve), me > 0 ? g(Ve) : g(ve), me),
        blendBackdrop(d, qe, nt, me),
        c.copy(X.set(qe.background.outer).lerp(U.set(nt.background.outer), me)),
        i || a.setClearColor(c, 1));
      const he = qe.material,
        we = nt.material;
      for (const fe of [G, W])
        (fe.color.set(he.color).lerp(U.set(we.color), me),
          (fe.roughness = Q(he.roughness, we.roughness)),
          (fe.metalness = Q(he.metalness, we.metalness)),
          (fe.ior = Q(he.ior, we.ior)),
          (fe.clearcoat = Math.max(1e-4, Q(he.clearcoat, we.clearcoat))),
          (fe.clearcoatRoughness = Q(he.clearcoatRoughness, we.clearcoatRoughness)));
      ((j.value = Q(qe.reflection, nt.reflection)), (ee = Q(qe.contactShadow, nt.contactShadow)));
    };
  return (
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(
      HEAD_URL,
      (ve) => {
        if (_) return;
        const me = ve.scene;
        (me.traverse((fe) => {
          if (!fe.isMesh) return;
          const ge = fe.geometry.attributes.position,
            Oe = new Float32Array(ge.count * 3);
          for (let ue = 0; ue < ge.count; ue++)
            ((Oe[ue * 3] = ge.getX(ue)), (Oe[ue * 3 + 1] = ge.getY(ue)), (Oe[ue * 3 + 2] = ge.getZ(ue)));
          (fe.geometry.setAttribute("position", new BufferAttribute(Oe, 3)), fe.geometry.computeBoundingBox(), fe.geometry.computeBoundingSphere());
        }),
          me.updateMatrixWorld(!0));
        const qe = new Box3().setFromObject(me),
          Ve = qe.getSize(new Vector3()),
          nt = qe.getCenter(new Vector3()),
          Q = 2.2 / Ve.y;
        (me.scale.multiplyScalar(Q),
          me.position.sub(nt.multiplyScalar(Q)),
          me.traverse((fe) => {
            fe.isMesh && (fe.material = G);
          }),
          O.add(me));
        const he = me.clone();
        (he.traverse((fe) => {
          fe.isMesh && (fe.material = W);
        }),
          I.add(he));
        const we = () => {
          _ || (k.ready = !0);
        };
        x.then(() => {
          if (_) return;
          const fe = a.getRenderTarget();
          if ((l && a.setRenderTarget(l), a.compileAsync)) {
            const ge = a.compileAsync(h, S);
            (a.setRenderTarget(fe), ge.then(we, we));
          } else (a.compile(h, S), a.setRenderTarget(fe), we());
        });
      },
      void 0,
      () => e(),
    ),
    {
      output: (l == null ? void 0 : l.texture) || null,
      get ready() {
        return k.ready;
      },
      resize(ve, me) {
        (l
          ? l.setSize(Math.max(1, Math.round(ve * HEAD_DPR)), Math.max(1, Math.round(me * HEAD_DPR)))
          : (a.setPixelRatio(HEAD_DPR), a.setSize(ve, me, !1)),
          (S.aspect = ve / me),
          t
            ? ((S.position.z = 7.2 / Math.min(1, Math.max(0.42, S.aspect * 1.1))), S.setViewOffset(ve, me, 0, -0.03 * me, ve, me))
            : S.aspect >= 1
              ? ((S.position.z = 7.2), S.setViewOffset(ve, me, -0.14 * ve, -0.03 * me, ve, me))
              : ((S.position.z = 7.2 / Math.max(0.42, S.aspect * 1.1)), S.setViewOffset(ve, me, 0, 0.17 * me, ve, me)),
          S.updateProjectionMatrix());
      },
      render(ve, me, qe, Ve, nt) {
        if (!k.ready) return;
        let Q, he, we, fe;
        (me
          ? ((Q = Math.max(-1, Math.min(1, (me.x / qe - (t ? 0.5 : 0.64)) * 2.4))),
            (he = Math.max(-1, Math.min(1, (me.y / Ve - 0.42) * 2.4))),
            (we = Q * 0.45),
            (fe = he * 0.12))
          : ((Q = Math.cos(ve * 0.35) * 0.8),
            (he = -0.4 + Math.sin(ve * 0.5) * 0.3),
            (we = Math.sin(ve * 0.25) * 0.3),
            (fe = Math.sin(ve * 0.33) * 0.05)),
          nt < 0.5 && !document.documentElement.classList.contains("reduce-motion") && (k.clock += nt));
        const ge = LOOK_HOLD + LOOK_TURN,
          Oe = Math.floor(k.clock / ge) % o.length,
          ue = k.clock % ge,
          q = ue < LOOK_HOLD ? 0 : smoothstep01(Math.min(1, (ue - LOOK_HOLD) / LOOK_TURN));
        q || b(Oe);
        const $ = `${Oe}:${q.toFixed(3)}`;
        $ !== k.applied && ((k.applied = $), oe(Oe, q));
        const J = 1 - Math.exp(-nt * 4);
        ((k.lx += (Q - k.lx) * J),
          (k.ly += (he - k.ly) * J),
          (k.turn += (we - k.turn) * J),
          (k.tilt += (fe - k.tilt) * J),
          h.environmentRotation.set(k.ly * 0.18, k.lx * 0.75, 0),
          O.rotation.set(k.tilt, -0.35 + k.turn, 0));
        const F = (1 + Math.sin(ve * 1.1)) * 0.05;
        ((O.position.y = F), I.position.copy(O.position), I.rotation.copy(O.rotation));
        const ae = 1 + F * 2;
        if ((R.scale.set(1.9 * ae, 0.95 * ae, 1), (A.opacity = ee * 1.6 * (1 - F * 3)), !l)) {
          a.render(h, S);
          return;
        }
        const Te = a.getRenderTarget(),
          Ie = a.autoClear,
          ze = a.getClearAlpha();
        (a.getClearColor(u),
          a.setRenderTarget(l),
          a.setClearColor(c, 1),
          a.clear(),
          (a.autoClear = !1),
          a.render(h, S),
          (a.autoClear = Ie),
          a.setClearColor(u, ze),
          a.setRenderTarget(Te));
      },
      dispose() {
        if (((_ = !0), m.forEach((ve) => (ve == null ? void 0 : ve.dispose())), v == null || v.dispose(), f.dispose(), l)) {
          (l.dispose(),
            h.traverse((ve) => {
              var me, qe;
              (me = ve.geometry) == null || me.dispose();
              for (const Ve of [].concat(ve.material || [])) ((qe = Ve.map) == null || qe.dispose(), Ve.dispose());
            }));
          return;
        }
        (a.dispose(), a.forceContextLoss());
      },
    }
  );
}
