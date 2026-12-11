// @ts-nocheck
/**
 * gl/viewHelpers — wP / fH / MP helpers (pointer trail, triangle reveal material patch, ease)
 * Unit: gl-surfaces · Port of reference/assets/script.pretty.js L42547–42734.
 *
 * Ported verbatim from the bundle (control flow, constants and GLSL unchanged); minified local names are kept so each
 * line can be diffed against the bundle. Exported names are the cross-module contract (docs/SYMBOLS.md).
 * Client-only module (loaded through src/runtime/boot.ts).
 */
/* eslint-disable */
import { Vector2 as be, CanvasTexture as Zf, LinearFilter as Zt } from "three";
import {
  TRIANGLE_REVEAL_GLSL as g0,
  createRevealUniforms as yP,
  fitRevealToModel as xP,
  TRAIL_BRUSH_PX as hH,
  TRAIL_FADE_SECONDS as nb,
  TRAIL_SCALE as ya,
} from "./triangleGrid";

// bundle `Ny` (L42547), `wP` (L42556), `fH` (L42672), `SP` (L42709), `MP` (L42710)
const Ny = `
uniform sampler2D uTrail;
uniform vec2 uSize;
uniform float uTrailOn;
float awkHover(vec2 cell,vec2 cc){
  float trail=texture2D(uTrail,cc/uSize).a; // alpha: the stroke is drawn as transparency
  float th=.22+awkHash(cell+3.1)*.3;
  return smoothstep(th,th+.12,trail)*uTrailOn;
}`;
class wP {
  constructor({ onlyMoving: e = !1 } = {}) {
    ((this.onlyMoving = e),
      (this.canvas = document.createElement("canvas")),
      (this.ctx = this.canvas.getContext("2d")),
      (this.brush = document.createElement("canvas")));
    const t = hH / ya;
    this.brush.width = this.brush.height = Math.ceil(t * 2);
    const n = this.brush.getContext("2d"),
      i = n.createRadialGradient(t, t, 0, t, t, t);
    (i.addColorStop(0, "rgba(255,255,255,0.35)"),
      i.addColorStop(1, "rgba(255,255,255,0)"),
      (n.fillStyle = i),
      n.fillRect(0, 0, this.brush.width, this.brush.height),
      (this.uniforms = { uTrail: { value: null }, uSize: { value: new be(1, 1) }, uTrailOn: { value: 1 } }),
      (this.pointer = null),
      (this.lastStamp = null),
      (this.last = performance.now()),
      (this.until = 0),
      (this.marks = []),
      this.resize(2, 2));
  }
  resize(e, t) {
    var o;
    this.uniforms.uSize.value.set(e, t);
    const n = Math.max(2, Math.ceil(e / ya)),
      i = Math.max(2, Math.ceil(t / ya));
    if (this.uniforms.uTrail.value && n === this.canvas.width && i === this.canvas.height) return;
    ((this.canvas.width = n), (this.canvas.height = i), (o = this.uniforms.uTrail.value) == null || o.dispose());
    const r = new Zf(this.canvas);
    ((r.generateMipmaps = !1), (r.minFilter = Zt), (this.uniforms.uTrail.value = r), (this.lastStamp = null));
  }
  point(e) {
    this.pointer = e;
  }
  get strength() {
    return this.uniforms.uTrailOn.value;
  }
  set strength(e) {
    this.uniforms.uTrailOn.value = e;
  }
  active(e) {
    return this.strength > 0 && (!!this.pointer || this.marks.length > 0 || e <= this.until);
  }
  sweep(e, t, n, i = 1) {
    this.marks.push({ kind: "sweep", from: e, to: t, seconds: n, strength: i, start: null, done: 0 });
  }
  ring(e, t, n, i = 1) {
    this.marks.push({ kind: "ring", centre: e, radius: t, seconds: n, strength: i, start: null });
  }
  stamp(e, t) {
    const n = this.brush.width / 2;
    this.ctx.drawImage(this.brush, e / ya - n, t / ya - n);
  }
  drawMarks(e) {
    const t = this.brush.width * ya * 0.25;
    this.marks = this.marks.filter((n) => {
      n.start ?? (n.start = e);
      const i = Math.min(1, (e - n.start) / 1e3 / n.seconds),
        r = 1 - (1 - i) ** 3;
      if (((this.ctx.globalAlpha = n.strength), n.kind === "sweep")) {
        const o = n.to.x - n.from.x,
          a = n.to.y - n.from.y,
          l = Math.max(1, Math.ceil((Math.hypot(o, a) * (r - n.done)) / t));
        for (let c = 1; c <= l; c++) {
          const u = n.done + ((r - n.done) * c) / l;
          this.stamp(n.from.x + o * u, n.from.y + a * u);
        }
        n.done = r;
      } else {
        const o = n.radius * r,
          a = Math.max(8, Math.ceil((2 * Math.PI * o) / t));
        for (let l = 0; l < a; l++) {
          const c = (l / a) * Math.PI * 2;
          this.stamp(n.centre.x + Math.cos(c) * o, n.centre.y + Math.sin(c) * o);
        }
      }
      return ((this.ctx.globalAlpha = 1), i < 1);
    });
  }
  draw(e, t = !1) {
    const n = this.pointer && !t;
    t && (this.marks = []);
    const i = this.marks.length > 0;
    if (!n && !i && e > this.until) {
      ((this.last = e), (this.lastStamp = null));
      return;
    }
    const r = this.ctx;
    r.globalCompositeOperation = "destination-out";
    const o = Math.min(1, (e - this.last) / 1e3 / nb);
    if (
      ((this.last = e),
      (r.fillStyle = `rgba(0,0,0,${o})`),
      r.fillRect(0, 0, this.canvas.width, this.canvas.height),
      (r.globalCompositeOperation = "source-over"),
      n)
    ) {
      const a = this.pointer.x / ya,
        l = this.pointer.y / ya;
      if (!(this.onlyMoving && this.lastStamp && Math.hypot(a - this.lastStamp.x, l - this.lastStamp.y) < 0.5)) {
        this.until = e + nb * 4e3;
        const u = this.lastStamp || { x: a, y: l },
          h = Math.max(1, Math.ceil(Math.hypot(a - u.x, l - u.y) / 2)),
          d = this.brush.width / 2;
        for (let f = 1; f <= h; f++) r.drawImage(this.brush, u.x + ((a - u.x) * f) / h - d, u.y + ((l - u.y) * f) / h - d);
        this.lastStamp = { x: a, y: l };
      }
    } else this.lastStamp = null;
    (i && ((this.until = e + nb * 4e3), this.drawMarks(e)), (this.uniforms.uTrail.value.needsUpdate = !0));
  }
  dispose() {
    var e;
    ((e = this.uniforms.uTrail.value) == null || e.dispose(), (this.uniforms.uTrail.value = null));
  }
}
function fH(s, e) {
  ((s.transparent = !0),
    (s.onBeforeCompile = (t) => {
      (Object.assign(t.uniforms, e),
        (t.fragmentShader = t.fragmentShader
          .replace(
            "#include <common>",
            `#include <common>
${g0}
${Ny}`,
          )
          .replace(
            "#include <dithering_fragment>",
            `#include <dithering_fragment>
{
  vec2 cell,cc;
  float grid;
  float n=awkTriangle(cell,cc,grid);
  float a=awkFront();
  if(a<n) discard;
  float front=1.-smoothstep(n,n+.06,a);
  float wireOn=smoothstep(n+.03,n+.07,a);
  float fill=smoothstep(n+.08,n+.24,a);
  // Under the pointer's trail the chrome gives way to the wireframe, with a bright line where it is turning.
  float hover=awkHover(cell,cc);
  float turning=hover*(1.-hover)*4.;
  wireOn=max(wireOn,hover);
  fill*=1.-hover;
  front=max(front,turning);
  float outline=smoothstep(.55,.95,1.-abs(dot(normalize(normal),vec3(0.,0.,1.))))*.55*max(wireOn-fill,0.);
  float lines=max(grid*((1.-fill)*.3+front*.5+hover*.35),outline); // under the trail the mesh stays visible
  // At the material's opacity (a view fading with the page, core/awkThreeScene.js; 1 otherwise).
  gl_FragColor=vec4(gl_FragColor.rgb*fill+vec3(.75)*lines*(1.-fill),max(fill,lines)*opacity);
}`,
          )));
    }));
}
const SP = (s) => (s < 0.5 ? 2 * s * s : 1 - (-2 * s + 2) ** 2 / 2);
class MP {
  constructor(e) {
    ((this.trail = new wP()), (this.uniforms = { ...yP(), ...this.trail.uniforms }), fH(e, this.uniforms));
  }
  get reveal() {
    return this.uniforms.uReveal.value;
  }
  set reveal(e) {
    this.uniforms.uReveal.value = e;
  }
  resize(e, t) {
    this.trail.resize(e, t);
  }
  point(e) {
    this.trail.point(e);
  }
  update({ now: e, camera: t, model: n, size: i, width: r, height: o, dpr: a, still: l = !1 }) {
    (this.trail.draw(e, l),
      xP(this.uniforms, { camera: t, model: n, size: i, width: r, height: o, dpr: a }),
      this.trail.uniforms.uSize.value.set(r, o));
  }
  dispose() {
    this.trail.dispose();
  }
}

export { Ny as HOVER_TRAIL_GLSL, wP as PointerTrail, SP as easeInOutQuad, MP as ModelReveal, fH as patchRevealMaterial };
