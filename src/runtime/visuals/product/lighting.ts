// @ts-nocheck
/**
 * visuals/product/lighting — the head visual's studio looks: card-light environments baked into equirect half-float
 * maps, PMREM-filtered, cross-faded, and the radial backdrop behind the head.
 * Port of reference/assets/script.pretty.js L45886–46102.
 */
/* eslint-disable */
import {
  BufferGeometry,
  Camera,
  Color,
  DataTexture,
  DataUtils,
  EquirectangularReflectionMapping,
  Float32BufferAttribute,
  HalfFloatType,
  LinearFilter,
  LinearSRGBColorSpace,
  MathUtils,
  Mesh,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
} from "three";

/** bundle `bm` */
const degToRad = MathUtils.degToRad;
/** bundle `ci`: a card light [yaw°, pitch°, width°, height°, intensity, softness, colour] */
const card = (s, e, t, n, i, r = 0.7, o = "#ffffff") => [s, e, t, n, i, r, o];
/** bundle `Zh`: the backdrop's radial gradient */
const backdrop = (s, e, t = 0.85, n = 0.48, i = 0.42) => ({ inner: s, outer: e, centerX: n, centerY: i, radius: t });

/** bundle `ym` (L45889) */
export const LOOKS = [
  {
    name: "Premium Dark Hero · Ceramic Zirconia White",
    background: backdrop("#30343b", "#080a0e"),
    ambient: 0.06,
    intensity: 0.7,
    contactShadow: 0.3,
    reflection: 0.28,
    cards: [card(-48, 30, 48, 82, 5.2, 0.72), card(8, 8, 74, 58, 0.75, 0.94), card(122, 18, 22, 88, 6.8, 0.52), card(-12, 72, 70, 28, 2.5, 0.75)],
    material: { color: "#f1efe9", roughness: 0.15, metalness: 0, ior: 2.15, clearcoat: 0, clearcoatRoughness: 0 },
  },
  {
    name: "Colour Spotlight · Porcelain Glazed White",
    background: backdrop("#2368ff", "#080d18", 0.6, 0.5, 0.46),
    ambient: 0.05,
    intensity: 0.65,
    contactShadow: 0.15,
    reflection: 0,
    cards: [card(-28, 28, 42, 66, 4.4, 0.7), card(12, 8, 62, 52, 0.8, 0.92), card(132, 18, 24, 84, 4.2, 0.6, "#3b7cff")],
    material: { color: "#f4f4f1", roughness: 0.45, metalness: 0, ior: 1.5, clearcoat: 1, clearcoatRoughness: 0.02 },
  },
  {
    name: "Cool Edge · Paint Gloss White",
    background: backdrop("#334856", "#0d1824"),
    ambient: 0.09,
    intensity: 0.7,
    contactShadow: 0.32,
    reflection: 0.42,
    cards: [
      card(-30, 25, 48, 78, 4.8),
      card(110, 12, 24, 95, 6.5, 0.5, "#b9ddff"),
      card(-120, 18, 18, 80, 3.8, 0.5),
      card(0, 74, 90, 35, 2.2, 0.8),
    ],
    material: { color: "#f1f0ec", roughness: 0.3, metalness: 0, ior: 1.5, clearcoat: 1, clearcoatRoughness: 0.03 },
  },
  {
    name: "Product Studio · Aluminium Bead-Blasted",
    background: backdrop("#ebedf0", "#b8bec6"),
    ambient: 0.22,
    intensity: 0.65,
    contactShadow: 0.32,
    reflection: 0.22,
    cards: [card(-42, 28, 58, 78, 5.2), card(65, 12, 72, 65, 1.7, 0.9), card(0, 74, 105, 44, 2.8, 0.85), card(145, 18, 22, 80, 4, 0.5)],
    material: { color: "#d2d4d6", roughness: 0.5, metalness: 1, ior: 1.5, clearcoat: 0, clearcoatRoughness: 0 },
  },
  {
    name: "Warm Editorial · Brass Satin",
    background: backdrop("#f2e5d5", "#b5a18b"),
    ambient: 0.2,
    intensity: 0.65,
    contactShadow: 0.32,
    reflection: 0.14,
    cards: [
      card(-48, 35, 65, 90, 5, 0.85, "#fff4e5"),
      card(60, 10, 80, 65, 1.8, 0.9),
      card(0, 72, 95, 42, 2.4, 0.85),
      card(150, 22, 26, 76, 3.2, 0.65, "#fff0db"),
    ],
    material: { color: "#e3cc8a", roughness: 0.35, metalness: 1, ior: 1.5, clearcoat: 0, clearcoatRoughness: 0 },
  },
];

/** bundle `qE`: soft-edged falloff across a card */
function falloff(s, e, t) {
  const n = Math.abs(s);
  if (n >= e) return 0;
  if (t <= 0) return 1;
  const i = (1 - t) * e;
  if (n <= i) return 1;
  const r = (n - i) / (e - i);
  return 1 - r * r * (3 - 2 * r);
}

/** bundle `L9` */
function cardBasis([s, e, t, n, i, r, o]) {
  const a = degToRad(s),
    l = degToRad(e),
    c = new Color(o);
  return {
    direction: [Math.sin(a) * Math.cos(l), Math.sin(l), Math.cos(a) * Math.cos(l)],
    right: [Math.cos(a), 0, -Math.sin(a)],
    up: [-Math.sin(a) * Math.sin(l), Math.cos(l), -Math.cos(a) * Math.sin(l)],
    halfWidth: degToRad(t) / 2,
    halfHeight: degToRad(n) / 2,
    softness: r,
    rgb: [c.r * i, c.g * i, c.b * i],
  };
}

/** bundle `I9` */
function cardLight(s, e, t, n) {
  const [i, r, o] = s.direction,
    a = i * e + r * t + o * n;
  if (a <= 0) return 0;
  const l = Math.atan2(s.right[0] * e + s.right[1] * t + s.right[2] * n, a);
  if (Math.abs(l) >= s.halfWidth) return 0;
  const c = Math.atan2(s.up[0] * e + s.up[1] * t + s.up[2] * n, a);
  return Math.abs(c) >= s.halfHeight ? 0 : falloff(l, s.halfWidth, s.softness) * falloff(c, s.halfHeight, s.softness);
}

/** bundle `fu`, `Ol` */
const ENV_W = 512,
  ENV_H = 256;

/** bundle `k9`: an environment baked row by row (so it can be spread over frames), then PMREM-filtered */
export function bakeLook(s) {
  const e = s.cards.map(cardBasis),
    t = new Uint16Array(ENV_W * ENV_H * 4),
    n = DataUtils.toHalfFloat,
    i = n(1),
    r = s.intensity;
  let o = 0;
  return {
    get done() {
      return o >= ENV_H;
    },
    step(a = ENV_H) {
      const l = Math.min(ENV_H, o + a);
      for (; o < l; o++) {
        const c = ((o + 0.5) / ENV_H - 0.5) * Math.PI,
          u = Math.sin(c),
          h = Math.cos(c);
        for (let d = 0; d < ENV_W; d++) {
          const f = ((d + 0.5) / ENV_W - 0.5) * Math.PI * 2,
            p = Math.cos(f) * h,
            m = Math.sin(f) * h;
          let g = s.ambient,
            v = s.ambient,
            _ = s.ambient;
          for (const b of e) {
            const S = cardLight(b, p, u, m);
            S && ((g += b.rgb[0] * S), (v += b.rgb[1] * S), (_ += b.rgb[2] * S));
          }
          const x = (o * ENV_W + d) * 4;
          ((t[x] = n(g * r)), (t[x + 1] = n(v * r)), (t[x + 2] = n(_ * r)), (t[x + 3] = i));
        }
      }
      return o >= ENV_H;
    },
    filter(a) {
      const l = this.texture();
      const c = a.fromEquirectangular(l);
      return (l.dispose(), c);
    },
    // The baked equirect map itself (clone side: see createEnvBlend).
    texture() {
      this.step();
      const l = new DataTexture(t, ENV_W, ENV_H, RGBAFormat, HalfFloatType);
      return (
        (l.mapping = EquirectangularReflectionMapping),
        (l.colorSpace = LinearSRGBColorSpace),
        (l.magFilter = LinearFilter),
        (l.minFilter = LinearFilter),
        (l.generateMipmaps = !1),
        (l.needsUpdate = !0),
        l
      );
    },
  };
}

/** bundle `D9`: compiles the PMREM generator's programs ahead (async), so the first bake doesn't stall a frame */
export function precompilePmrem(s, e) {
  try {
    e._setSize(ENV_W / 4);
    const t = e._allocateTargets();
    e.compileEquirectangularShader();
    const n = new Scene(),
      i = new BufferGeometry();
    i.setAttribute("position", new Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
    for (const l of [e._equirectMaterial, e._ggxMaterial, e._blurMaterial]) l && n.add(new Mesh(i, l));
    const r = s.getRenderTarget();
    s.setRenderTarget(t);
    const o = s.compileAsync(n, new Camera());
    s.setRenderTarget(r);
    const a = () => {
      (t.dispose(), i.dispose());
    };
    return o.then(a, a);
  } catch {
    return Promise.resolve();
  }
}

/**
 * bundle `F9`: the scene's environment, a blend of two looks.
 * CLONE DIFFERENCE: the bundle (three r186) blends the two PMREM outputs, which were 2D CubeUV textures, in a 2D pass.
 * three r187 (installed) makes PMREM a cube render target, which that pass cannot read. PMREM filtering is linear, so
 * filtering the blend of the two equirect maps gives the same environment: `s` renderer, `e` PMREM generator; `from`/
 * `to` of `blend` are the looks' equirect DataTextures (bakeLook().texture()).
 */
export function createEnvBlend(s, e, first) {
  const t = new WebGLRenderTarget(ENV_W, ENV_H, {
      type: HalfFloatType,
      colorSpace: LinearSRGBColorSpace,
      depthBuffer: !1,
      generateMipmaps: !1,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
    }),
    out = { target: null },
    n = new ShaderMaterial({
      uniforms: { from: { value: null }, to: { value: null }, mixed: { value: 0 } },
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader:
        "uniform sampler2D from; uniform sampler2D to; uniform float mixed; varying vec2 vUv; void main() { gl_FragColor = mix(texture2D(from, vUv), texture2D(to, vUv), mixed); }",
      depthTest: !1,
      depthWrite: !1,
      toneMapped: !1,
    }),
    i = new Mesh(new PlaneGeometry(2, 2), n);
  i.frustumCulled = !1;
  const r = new Camera();
  t.texture.mapping = EquirectangularReflectionMapping;
  const blend = (o, a, l) => {
    ((n.uniforms.from.value = o), (n.uniforms.to.value = a), (n.uniforms.mixed.value = l));
    const c = s.getRenderTarget();
    (s.setRenderTarget(t), s.render(i, r), s.setRenderTarget(c), (out.target = e.fromEquirectangular(t.texture, out.target)));
  };
  blend(first, first, 0);
  return {
    texture: out.target.texture,
    blend,
    dispose() {
      (t.dispose(), out.target.dispose(), n.dispose(), i.geometry.dispose());
    },
  };
}

/** bundle `O9`: the radial backdrop behind the head */
export function createBackdrop() {
  const s = new ShaderMaterial({
      uniforms: { inner: { value: new Vector3() }, outer: { value: new Vector3() }, centre: { value: new Vector2(0.5, 0.5) }, radius: { value: 0.85 } },
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.999, 1.0); }",
      fragmentShader:
        "uniform vec3 inner; uniform vec3 outer; uniform vec2 centre; uniform float radius; varying vec2 vUv; void main() { float d = clamp(distance(vec2(vUv.x, 1.0 - vUv.y), centre) / radius, 0.0, 1.0); gl_FragColor = vec4(mix(inner, outer, d), 1.0); }",
      depthTest: !1,
      depthWrite: !1,
      toneMapped: !1,
    }),
    e = new Mesh(new PlaneGeometry(2, 2), s);
  return ((e.frustumCulled = !1), (e.renderOrder = -1), e);
}

/** bundle `xm` */
const hexToVec = (s, e) => {
    const t = parseInt(s.slice(1), 16);
    return e.set(((t >> 16) & 255) / 255, ((t >> 8) & 255) / 255, (t & 255) / 255);
  },
  tmpA = new Vector3(), // bundle `XE`
  tmpB = new Vector3(); // bundle `YE`

/** bundle `N9` */
export function blendBackdrop(s, e, t, n) {
  const { uniforms: i } = s.material,
    r = e.background,
    o = t.background;
  (i.inner.value.copy(hexToVec(r.inner, tmpA)).lerp(hexToVec(o.inner, tmpB), n),
    i.outer.value.copy(hexToVec(r.outer, tmpA)).lerp(hexToVec(o.outer, tmpB), n),
    i.centre.value.set(r.centerX + (o.centerX - r.centerX) * n, r.centerY + (o.centerY - r.centerY) * n),
    (i.radius.value = r.radius + (o.radius - r.radius) * n));
}

/** bundle `y0`: the visuals' pixel-ratio cap */
export const VISUAL_DPR_CAP = 1;
/** bundle `jw`: the paper of a visual in a White section */
export const WHITE_PAPER = [233, 233, 233];
/** bundle `U9`: relative luminance of a hex colour */
export const luminanceOf = (s) => {
  const e = parseInt(s.slice(1), 16);
  return (0.2126 * ((e >> 16) & 255) + 0.7152 * ((e >> 8) & 255) + 0.0722 * (e & 255)) / 255;
};
/** bundle `qy` */
export function hash1(s) {
  const e = Math.sin(s * 91.3458) * 47453.5453;
  return e - Math.floor(e);
}
