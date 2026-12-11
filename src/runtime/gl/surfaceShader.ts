// @ts-nocheck
/**
 * gl/surfaceShader — awkSurfaceShader.js: silk/graphite surface layers, sheets
 * Unit: gl-surfaces · Port of reference/assets/script.pretty.js L44210–44840.
 *
 * Ported verbatim from the bundle (control flow, constants and GLSL unchanged); minified local names are kept so each
 * line can be diffed against the bundle. Exported names are the cross-module contract (docs/SYMBOLS.md).
 * Client-only module (loaded through src/runtime/boot.ts).
 */
/* eslint-disable */
import {
  Vector2 as be,
  Vector3 as B,
  Vector4 as Bt,
  Mesh as Ct,
  PlaneGeometry as Mi,
  ShaderMaterial as un,
  CustomBlending as pl,
  OneFactor as Es,
  OneMinusSrcAlphaFactor as rs,
} from "three";
import { gsap as je } from "@/runtime/core/lib";
import { CURSOR_FIELD_GLSL as zw } from "./triangleGrid";
import { BACKGROUND_SHADER_PATCHES as eg } from "./backgroundWaves";
import { EDGE_ARC_SPAN as UP, scrollFlow as Wn } from "@/runtime/scroll/autoscroll";
import {
  getBackground as Ic,
  getRenderer as mr,
  addPageObject as ap,
  placeAtRect as u1,
  pageBendGeometry as o1,
  PAGE_BEND_VERTEX as r1,
  opacityOf as l1,
  applyDomMatrix as YL,
  matrixOf as zf,
  getCursorUniform as f1,
} from "@/runtime/gl/scene";

// bundle `Vw` (L44210), `Pf`, `is`, `Gy`, `BP` (TRIANGLE_ARRIVAL), `_G` … `SG`, `Ww`, `HP`, `Ch`, `ab` (L44219–44343)
function Vw(s, e) {
  const t = s.dataset;
  if (t.edgeArc === void 0) return [0, 0];
  const n = Math.min(window.innerHeight, e * UP),
    i = (parseFloat(t.edgeArc) || 0) * n,
    r = t.edgeArcBottom !== void 0 ? (parseFloat(t.edgeArcBottom) || 0) * n : i,
    o = (a) => Math.round(a * 10) / 10;
  return [o(i * Wn.rounded), o(r * Wn.rounded)];
}
const Pf = { silk: 0, graphite: 1 },
  is = 2,
  Gy = 220,
  BP = `
${zw}
float triangleHash(vec2 cell,float s){return fract(sin(dot(cell,vec2(127.1+s,311.7-s)))*43758.5453);}
// The triangle at cp: its id (cell) and centre (cc, CSS px), and how far it has arrived (0 to 1).
float triangleAt(vec2 cp,vec4 reveal,out vec2 cell,out vec2 cc){
    const float S=30.*.8660254;
    vec3 ki=floor(vec3(cp.y,dot(cp,vec2(.8660254,.5)),dot(cp,vec2(-.8660254,.5)))/S);
    cell=vec2(2.*ki.y+(ki.x-ki.y-ki.z),ki.z);
    cc.y=S*(ki.x+.5);cc.x=.5*((S*(ki.y+.5)-.5*cc.y)+(.5*cc.y-S*(ki.z+.5)))/.8660254;
    float p=(reveal.z-length(cc-reveal.xy)-(triangleHash(cell,0.)-.5)*50.)/${Gy.toFixed(1)};
    // Its own moment within the band.
    return clamp((p-.35*triangleHash(cell,7.3))/.65,0.,1.);
}
float triangleArrival(vec2 cp,vec4 reveal,float t,vec3 cursor){
    const float S=30.*.8660254;
    // Near the mouse each triangle is moved away from it whole (cursorField at its centre): hardly deep in the band, near
    // the settled white (the inner ring), more and more toward its arriving edge (by its centre's place in the band, not
    // its own timing): the one pushed over this point is found among the few that could be (cursorCandidate); where none
    // is (they have parted), nothing shows.
    vec2 est=cursorField(cp,cursor,1.);
    vec2 cell,cc,cellB,ccB;
    vec2 warp=vec2(0.);
    bool found=false;
    for(int i=0;i<8;i++){
        float q0=triangleAt(cursorCandidate(cp,est,i),reveal,cell,cc);
        float inner=clamp((reveal.z-length(cc-reveal.xy))/${Gy.toFixed(1)},0.,1.);
        vec2 d=cursorField(cc,cursor,(1.-inner)*(1.-inner)*(1.-inner));
        triangleAt(cp-d,reveal,cellB,ccB);
        if(cellB==cell){warp=d;found=true;break;}
    }
    if(!found)return 0.;
    cp-=warp;
    float q=triangleAt(cp,reveal,cell,cc);
    if(q<=0.)return 0.;
    vec3 k=vec3(cp.y,dot(cp,vec2(.8660254,.5)),dot(cp,vec2(-.8660254,.5)))/S;
    vec3 ki=floor(k);
    // Grown from its centre: the point is inside the triangle scaled by s about its centre when, in each of the grid's
    // three strips, its place across the strip (fract(k)) scaled back about the centre's stays within the strip.
    // (Pulsing in size as it twinkles, in time, the more the further from whole: alive while the scroll holds still.)
    float s=(1.-pow(1.-q,3.))*(1.-(1.-q)*.55*(.5+.5*sin(t*(2.+2.*triangleHash(cell,1.9))+6.2832*triangleHash(cell,8.3))));
    vec3 kc=vec3(cc.y,dot(cc,vec2(.8660254,.5)),dot(cc,vec2(-.8660254,.5)))/S-ki;
    vec3 f=kc+(k-ki-kc)/max(s,.001);
    if(any(lessThan(f,vec3(0.)))||any(greaterThan(f,vec3(1.))))return 0.;
    float twinkle=.5+.5*sin(t*(5.+4.*triangleHash(cell,3.1))+6.2832*triangleHash(cell,5.9));
    return 1.-(1.-q)*.75*twinkle;
}`,
  _G = 30,
  bG = 0.009,
  zP = 1.5,
  yG = 1,
  xG = 0.06 + 0.14 * yG,
  wG = "attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}",
  SG = (() => {
    const s = eg.indexOf("float heightAt(vec2 p){"),
      e = "*smoothstep(0.,1.,reveal);}",
      t = eg.indexOf(e, s);
    if (s < 0 || t < 0) throw new Error("Surface shader: the background's heightAt was not found");
    return eg.slice(s, t + e.length);
  })(),
  Ww = `
uniform vec4 backgroundBox; // the background's canvas: left, top, width, height in CSS px
// The background's own (awkShaderBackground.js), for its heightAt and its light.
uniform vec2 resolution;
uniform vec2 pointer;       // its eased pointer, 0..1, y up
uniform float time;
uniform float reveal;
uniform float clock;
uniform float surge;
uniform float surgePhase;
uniform float zoom;         // the background's depth with the scroll
uniform float audioLevel;
uniform float audioHigh;
uniform float audioRingAge[3];
uniform float audioRingStrength[3];
uniform vec2 audioRingOrigin[3];
uniform float audioRingRadius[3];

float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
${SG}
vec3 foldNormal(vec2 p,float depth){float h=heightAt(p);float e=.006;return normalize(vec3((h-heightAt(p+vec2(e,0.)))/e*depth,(h-heightAt(p+vec2(0.,e)))/e*depth,1.));}
// A point in CSS px (from the top left of the screen) in the background's coordinates: its uv, and p as its shader has it.
vec2 backgroundUv(vec2 css){return vec2((css.x-backgroundBox.x)/backgroundBox.z,1.-(css.y-backgroundBox.y)/backgroundBox.w);}
vec2 backgroundP(vec2 uv){return (uv-.5)*vec2(resolution.x/resolution.y,1.)*2.;}
// The background's light on a fold (its broad highlight, edge light and sheen, with its vignette and centre band).
float backgroundLit(vec3 n,vec2 uv){
    vec3 light=normalize(vec3((pointer.x-.5)*1.4-.5,(pointer.y-.5)*.6+.8,1.));
    vec3 reflected=reflect(vec3(0.,0.,-1.),n);
    float broad=pow(max(dot(reflected,light),0.),8.);
    float edge=pow(max(dot(reflected,normalize(vec3(-.8,.3,.7))),0.),60.);
    float sheen=smoothstep(.60,.92,reflected.y)*.12;
    float vignette=1.-smoothstep(.15,1.55,length((uv-.5)*vec2(1.,.8)));
    float center=1.-.22*exp(-pow((uv.y-.50)*5.,2.));
    return (broad*.65+edge*.3+sheen*1.3)*vignette*center;
}
`,
  HP = `
float silkShade(vec2 cp){
    vec2 uv=backgroundUv(cp);
    vec3 n=foldNormal(backgroundP(uv),1.);
    float lit=clamp(backgroundLit(n,uv)*1.7,0.,1.);
    const float depth=${xG.toFixed(3)};
    return clamp(.988-depth*lit-depth*.35*(1.-n.z),1.-depth*1.2,.992);
}
`,
  Ch = [
    "backgroundBox",
    "resolution",
    "pointer",
    "time",
    "reveal",
    "zoom",
    "clock",
    "surge",
    "surgePhase",
    "audioLevel",
    "audioHigh",
    "audioRingAge",
    "audioRingStrength",
    "audioRingOrigin",
    "audioRingRadius",
  ],
  ab = new Float32Array(6);
// bundle `GP` (L44344), `qw` (L44384), `MG`, `EG`, `TG`, `AG` (L44488–44539)
function GP(s, e, { width: t, height: n, time: i, clock: r }) {
  var c;
  const o = Ic(),
    a = o == null ? void 0 : o.uniforms,
    l = o == null ? void 0 : o.canvas.getBoundingClientRect();
  a && l != null && l.width
    ? (s.uniform4f(e.backgroundBox, l.left, l.top, l.width, l.height),
      s.uniform2f(e.resolution, a.resolution.value.x, a.resolution.value.y),
      s.uniform2f(e.pointer, a.pointer.value.x, a.pointer.value.y),
      s.uniform1f(e.reveal, a.reveal.value),
      s.uniform1f(e.clock, a.clock.value),
      s.uniform1f(e.surge, a.surge.value),
      s.uniform1f(e.surgePhase, a.surgePhase.value),
      s.uniform1f(e.zoom, ((c = a.zoom) == null ? void 0 : c.value) ?? 1),
      s.uniform1f(e.audioLevel, a.audioLevel.value),
      s.uniform1f(e.audioHigh, a.audioHigh.value),
      s.uniform1fv(e.audioRingAge, a.audioRingAge.value),
      s.uniform1fv(e.audioRingStrength, a.audioRingStrength.value),
      a.audioRingOrigin.value.forEach((u, h) => {
        ((ab[h * 2] = u.x), (ab[h * 2 + 1] = u.y));
      }),
      s.uniform2fv(e.audioRingOrigin, ab),
      s.uniform1fv(e.audioRingRadius, a.audioRingRadius.value),
      s.uniform1f(e.time, a.time.value))
    : (s.uniform4f(e.backgroundBox, 0, 0, t, n),
      s.uniform2f(e.resolution, t, n),
      s.uniform2f(e.pointer, 0.5, 0.5),
      s.uniform1f(e.reveal, 1),
      s.uniform1f(e.clock, r),
      s.uniform1f(e.surge, 0),
      s.uniform1f(e.surgePhase, 0),
      s.uniform1f(e.zoom, 1),
      s.uniform1f(e.audioLevel, 0),
      s.uniform1f(e.audioHigh, 0),
      s.uniform1fv(e.audioRingAge, [-1, -1, -1]),
      s.uniform1fv(e.audioRingStrength, [0, 0, 0]),
      s.uniform2fv(e.audioRingOrigin, [0, 0, 0, 0, 0, 0]),
      s.uniform1fv(e.audioRingRadius, [0, 0, 0]),
      s.uniform1f(e.time, i));
}
const qw = `precision highp float;
uniform vec2 view;          // CSS px
uniform vec2 viewOrigin;    // the canvas's top left on the screen, CSS px (0 for the page's)
uniform float pxRatio;      // buffer px per CSS px
uniform float fade;         // the opacity the page shows the sections at (premultiplied)
#ifdef PLANE
// Under an element (addSurfacePlane): its own box (uv over it), in its corners, dimmed as it asks.
varying vec2 vUv;
uniform vec2 uSize;         // the element's box, CSS px
uniform float uRadius;      // its corners, CSS px
uniform float uDim;         // 0 to 1: towards the site's Grey
// A triangle reveal it shows through (its element's _awkOrbReveal, core/awkThreeScene.js revealWithOrb), as the copies
// of its text do (utils/awkBendCopy.js, the same grid, front and noise): x, y the front's centre and z its reach (CSS px,
// from the screen's bottom left), w the screen's height; w 0: none. Its triangles arrive as TRIANGLE_ARRIVAL has them
// (arrivalTime: its clock, seconds).
uniform vec4 triangleReveal;
uniform float arrivalTime;
uniform vec3 arrivalCursor; // the mouse, its arriving triangles shifting away from it (cursorPush)
${BP}
#endif
uniform vec4 rects[${is}];   // left, top, right, bottom in CSS px
uniform float kinds[${is}];  // KINDS, -1 when unused
uniform vec3 edges[${is}];  // the top and bottom edges' arches (CSS px, the middle leading upward; negative: downward), lit seam (1)
${Ww}
${HP}
void main(){
    vec2 cp=vec2(gl_FragCoord.x/pxRatio,view.y-gl_FragCoord.y/pxRatio)+viewOrigin;
#ifdef PLANE
    float shown=triangleReveal.w>0.?triangleArrival(vec2(cp.x,triangleReveal.w-cp.y),triangleReveal,arrivalTime,arrivalCursor):1.;
    if(shown<=0.)discard;
#endif
    // The triangle grid (as the main background's waves): the cell, its centre, and its edges (grid, 1 on them). The
    // edges light up only where the surface is lit (graphite below); elsewhere they are the surface's own colour.
    const float H=${_G.toFixed(1)}*.8660254;
    vec3 k=vec3(cp.y,dot(cp,vec2(.8660254,.5)),dot(cp,vec2(-.8660254,.5)))/H;
    vec3 ki=floor(k);
    vec2 cell=vec2(2.*ki.y+(ki.x-ki.y-ki.z),ki.z);
    vec2 cc;cc.y=H*(ki.x+.5);cc.x=.5*((H*(ki.y+.5)-.5*cc.y)+(.5*cc.y-H*(ki.z+.5)))/.8660254;
    vec3 kd=abs(fract(k)-.5);
    float grid=1.-smoothstep(0.,1.1,(.5-max(kd.x,max(kd.y,kd.z)))*H*pxRatio);
    float seed=hash21(cell);

    vec2 uv=backgroundUv(cp);
    vec2 p=backgroundP(uv);

    vec4 outColor=vec4(0.);
    for(int i=0;i<${is};i++){
        if(kinds[i]<0.)continue;
        vec4 r=rects[i];
        if(cp.x<r.x||cp.x>r.z||cp.y<r.y||cp.y>r.w)continue;
        // The arched edges (edges() in the script): parabolas, the middle leading upward by the arch and the sides
        // trailing (or the other way round, the middle leading down), antialiased.
        float across=(cp.x-r.x)/max(1.,r.z-r.x)*2.-1.;
        float a2=across*across;
        float arc=edges[i].x;
        float topY=r.y+max(arc,0.)*a2+max(-arc,0.)*(1.-a2);
        float under=edges[i].y;
        float botY=r.w-max(under,0.)*(1.-a2)-max(-under,0.)*a2;
        float inside=clamp(cp.y-topY+.5,0.,1.)*clamp(botY-cp.y+.5,0.,1.);
        if(inside<=0.)continue;

        vec3 color;
        if(kinds[i]<.5){
            // Silk: the main background's negative: its own folds and light (the same streaks, continuing it) as soft
            // grey on White, falling by up to SILK_DEPTH where the dark background is brightest; elsewhere White.
            color=vec3(silkShade(cp))*vec3(1.,.996,.988);
        }else{
            // Graphite: its own dark Grey, each triangle a facet tilted its own way over the background's folds, lit by
            // the background's light (awkShaderBackground.js: a broad highlight leaning toward the cursor, a sharp edge
            // light and a sheen from above): the light runs along the same folds as there, so its streaks follow the
            // background's curves. Each triangle takes the light at its centre (whole triangles), more or less as its
            // facet faces it, and the lines between the triangles light up only there; in the dark, none.
            vec2 uvc=backgroundUv(cc);
            vec3 fold=foldNormal(backgroundP(uvc),1.);
            vec3 n=normalize(fold*vec3(.5,.5,1.)+vec3((seed-.5)*.55,(hash21(cell+1.7)-.5)*.55,0.));
            vec3 light=normalize(vec3((pointer.x-.5)*1.4-.5,(pointer.y-.5)*.6+.8,1.));
            float lit=clamp(backgroundLit(fold,uvc)*1.4,0.,1.);
            float facing=.55+.45*max(dot(n,light),0.);
            float base=.071+(seed-.5)*.006;
            color=vec3(base+.2*lit*facing);
            color+=grid*.14*lit;
            color*=vec3(1.,.995,.985);
        }
        // The seam: a fine line and a short glow just inside the arches.
        if(edges[i].z>.5){
            float d=max(0.,min(cp.y-topY,botY-cp.y));
            float seam=exp(-d*d/3.)+.3*exp(-d/12.);
            if(kinds[i]<.5)color*=1.-.07*seam;
            else color+=vec3(.32*seam*(.3+clamp(backgroundLit(foldNormal(p,1.),uv)*1.5,0.,1.)));
        }
        float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
        color+=(grain-.5)/255.;
        outColor=vec4(color*inside,inside); // premultiplied
        break;
    }
#ifdef PLANE
    vec2 q=abs(vUv*uSize-uSize*.5)-(uSize*.5-uRadius);
    float corner=length(max(q,0.))+min(max(q.x,q.y),0.)-uRadius;
    outColor*=clamp(.5-corner,0.,1.);
    outColor.rgb=outColor.rgb*(1.-uDim)+vec3(.071)*outColor.a*uDim;
    outColor*=shown;
#endif
    gl_FragColor=outColor*fade;
}`;
function MG(s, e, t, n) {
  const i = s.previousElementSibling;
  if (!(i != null && i.matches("[data-surface-shader]"))) return 0;
  const r = i.getBoundingClientRect();
  if (Math.abs(r.bottom - e.top) > 1.5) return 0;
  const o = Vw(i, r.width)[1];
  return ((t[n * 3] = o), Math.abs(o));
}
function EG(s, e, t, n) {
  t.set([...Vw(s, e.width), s.hasAttribute("data-edge-light") ? 1 : 0], n * 3);
}
function TG(s, e) {
  const t = (c, u) => {
      const h = s.createShader(c);
      return (s.shaderSource(h, u), s.compileShader(h), h);
    },
    n = t(s.VERTEX_SHADER, wG),
    i = t(s.FRAGMENT_SHADER, qw),
    r = s.createProgram();
  (s.attachShader(r, n), s.attachShader(r, i), s.linkProgram(r));
  const o = s.getExtension("KHR_parallel_shader_compile"),
    a = () => {
      if (!s.getProgramParameter(r, s.LINK_STATUS)) {
        (console.warn(
          "Surface shader unavailable, keeping flat surfaces:",
          s.getShaderInfoLog(n) || s.getShaderInfoLog(i) || s.getProgramInfoLog(r),
        ),
          e(null));
        return;
      }
      e(AG(s, r));
    };
  if (!o) {
    a();
    return;
  }
  const l = () => (s.getProgramParameter(r, o.COMPLETION_STATUS_KHR) ? a() : requestAnimationFrame(l));
  requestAnimationFrame(l);
}
function AG(s, e) {
  s.useProgram(e);
  const t = s.createBuffer();
  (s.bindBuffer(s.ARRAY_BUFFER, t), s.bufferData(s.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), s.STATIC_DRAW));
  const n = s.getAttribLocation(e, "position");
  return (
    s.enableVertexAttribArray(n),
    s.vertexAttribPointer(n, 2, s.FLOAT, !1, 0, 0),
    Object.fromEntries(
      ["view", "viewOrigin", "pxRatio", "fade", "rects", "kinds", "edges", ...Ch].map((i) => [i, s.getUniformLocation(e, i)]),
    )
  );
}
// bundle `ln`, `Td`, `ig`, `VP` (L44543), `RG`, `WP`, `CG`, `Xw` (L44627)
let ln;
const Td = [];
let ig = null;
function VP() {
  if (ln !== void 0) return ln != null && ln.failed ? null : ln;
  ln = null;
  const s = document.createElement("canvas");
  ((s.className = "surface-shader"), s.setAttribute("aria-hidden", "true"), (s.style.visibility = "hidden"));
  const e = s.getContext("webgl", { premultipliedAlpha: !0, alpha: !0, antialias: !1, powerPreference: "high-performance" });
  if (!e) return null;
  ln = { canvas: s, gl: e, u: null, width: 0, height: 0, ratio: 1, clock: 0 };
  const t = () => {
    const i = s.getBoundingClientRect();
    ((ln.width = i.width || window.innerWidth),
      (ln.height = i.height || window.innerHeight),
      (ln.ratio = Math.min(window.devicePixelRatio || 1, zP)),
      (s.width = Math.round(ln.width * ln.ratio)),
      (s.height = Math.round(ln.height * ln.ratio)),
      e.viewport(0, 0, s.width, s.height));
  };
  ((ln.resize = t), t(), window.addEventListener("resize", t, { passive: !0 }), new ResizeObserver(t).observe(s));
  const n = (i, r) => {
    const o = document.documentElement.classList,
      a = o.contains("reduce-motion") || o.contains("pause-3d");
    a || (ln.clock += Math.min(0.05, r / 1e3));
    for (let c = Td.length - 1; c >= 0; c--) Td[c].host.isConnected || Td.splice(c, 1);
    let l = !1;
    for (const c of Td) l = CG(c, a) || l;
    ig == null || ig(a, l);
  };
  return (
    TG(e, (i) => {
      if (!i) {
        ln.failed = !0;
        return;
      }
      ((ln.u = i), je.ticker.add(n));
    }),
    ln
  );
}
function RG() {
  return !!(ln != null && ln.u);
}
function WP(s, e, t, n, i = null) {
  var f;
  const { gl: r, u: o, width: a, height: l, ratio: c, clock: u } = ln,
    h = (f = Ic()) == null ? void 0 : f.uniforms,
    d = h ? h.time.value : n ? 0 : u + window.scrollY * bG;
  (r.uniform2f(o.view, a, l),
    r.uniform2f(o.viewOrigin, 0, 0),
    r.uniform1f(o.pxRatio, c),
    r.uniform1f(o.fade, 1),
    r.uniform4fv(o.rects, s),
    r.uniform1fv(o.kinds, e),
    r.uniform3fv(o.edges, t),
    GP(r, o, { width: a, height: l, time: d, clock: u }),
    i && (r.enable(r.SCISSOR_TEST), r.scissor(...i)),
    r.clearColor(0, 0, 0, 0),
    r.clear(r.COLOR_BUFFER_BIT),
    r.drawArrays(r.TRIANGLES, 0, 3),
    i && r.disable(r.SCISSOR_TEST));
}
function CG(s, e) {
  const { host: t, canvas: n, ctx: i, kind: r } = s;
  if (!n.clientWidth || getComputedStyle(t).visibility === "hidden") return !1;
  const o = n.getBoundingClientRect();
  if (o.bottom <= 0 || o.top >= window.innerHeight || !o.width || !o.height) return !1;
  const a = Math.min(window.devicePixelRatio || 1, zP),
    l = Math.round(n.clientWidth * a),
    c = Math.round(n.clientHeight * a);
  (n.width !== l || n.height !== c) && ((n.width = l), (n.height = c));
  const u = l / o.width,
    h = c / o.height,
    d = ln.ratio,
    f = Math.max(0, o.left * d),
    p = Math.max(0, o.top * d),
    m = Math.min(ln.canvas.width, o.right * d) - f,
    g = Math.min(ln.canvas.height, o.bottom * d) - p,
    v = [Math.floor(f), Math.floor(ln.canvas.height - p - g), Math.ceil(m) + 1, Math.ceil(g) + 1];
  return (
    WP([o.left, o.top, o.right, o.bottom, 0, 0, 0, 0], [Pf[r] ?? Pf.graphite, -1], [0, 0, 0, 0, 0, 0], e, v),
    i.clearRect(0, 0, l, c),
    m > 0 && g > 0 && i.drawImage(ln.canvas, f, p, m, g, (f / d - o.left) * u, (p / d - o.top) * h, (m / d) * u, (g / d) * h),
    !0
  );
}
function Xw(s, e = "graphite") {
  if (!VP()) return null;
  const t = document.createElement("canvas");
  return (
    (t.className = "surface-layer"),
    t.setAttribute("aria-hidden", "true"),
    s.prepend(t),
    Td.push({ host: s, canvas: t, ctx: t.getContext("2d"), kind: e }),
    t
  );
}
// bundle `AE`, `PG` (L44639), `qP` (L44691), `LG` (L44773), `IG` (L44781)
let AE = !1;
function PG(s, e, t, n) {
  var c;
  const i = mr(),
    r = (c = Ic()) == null ? void 0 : c.uniforms;
  if (!i || !r) return !1;
  const o = {
    view: { value: new be() },
    viewOrigin: { value: new be() },
    pxRatio: { value: 1 },
    fade: { value: 1 },
    rects: { value: Array.from({ length: is }, () => new Bt()) },
    kinds: { value: new Array(is).fill(-1) },
    edges: { value: Array.from({ length: is }, () => new B()) },
    backgroundBox: { value: new Bt() },
  };
  for (const u of Ch) u !== "backgroundBox" && r[u] && (o[u] = r[u]);
  const a = new Ct(
    new Mi(1, 1),
    new un({
      vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: qw,
      uniforms: o,
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      blending: pl,
      blendSrc: Es,
      blendDst: rs,
      blendSrcAlpha: Es,
      blendDstAlpha: rs,
    }),
  );
  a.frustumCulled = !1;
  const l = new be();
  return (
    ap(a, () => {
      const u = s();
      if (!u) return !1;
      const h = i.domElement.getBoundingClientRect();
      (i.getSize(l),
        u1(a, { x: 0, y: 0, w: l.x, h: l.y }),
        o.view.value.copy(l),
        o.viewOrigin.value.set(h.left, h.top),
        (o.pxRatio.value = i.getPixelRatio()),
        (o.fade.value = u),
        o.backgroundBox.value.set(h.left, h.top, h.width, h.height));
      for (let d = 0; d < is; d++) (o.rects.value[d].fromArray(e, d * 4), (o.kinds.value[d] = t[d]), o.edges.value[d].fromArray(n, d * 3));
      return !0;
    }),
    !0
  );
}
function qP(s, e = "silk") {
  var c;
  const t = mr(),
    n = (c = Ic()) == null ? void 0 : c.uniforms;
  if (!t || !n) return null;
  const i = {
    view: { value: new be() },
    viewOrigin: { value: new be() },
    pxRatio: { value: 1 },
    fade: { value: 1 },
    rects: { value: [new Bt(-1e6, -1e6, 1e6, 1e6), ...Array.from({ length: is - 1 }, () => new Bt())] },
    kinds: { value: [Pf[e] ?? Pf.silk, ...new Array(is - 1).fill(-1)] },
    edges: { value: Array.from({ length: is }, () => new B()) },
    backgroundBox: { value: new Bt() },
    uSize: { value: new be() },
    uRadius: { value: 0 },
    uDim: { value: 0 },
    triangleReveal: { value: new Bt() },
    arrivalTime: { value: 0 },
    arrivalCursor: { value: new B() },
    pageBend: { value: new B() },
  };
  for (const u of Ch) u !== "backgroundBox" && n[u] && (i[u] = n[u]);
  const r = new Ct(
    o1(),
    new un({
      vertexShader: r1,
      fragmentShader: `#define PLANE
${qw}`,
      uniforms: i,
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      blending: pl,
      blendSrc: Es,
      blendDst: rs,
      blendSrcAlpha: Es,
      blendDstAlpha: rs,
    }),
  );
  ((r.frustumCulled = !1), (r.matrixAutoUpdate = !1));
  const o = new be();
  let a = null;
  const l = () => {
    (a == null || a(), (a = null), r.geometry.dispose(), r.material.dispose());
  };
  return (
    (a = ap(
      r,
      () => {
        if (!s.isConnected) return (queueMicrotask(l), !1);
        const u = s.offsetWidth,
          h = s.offsetHeight,
          d = s.getBoundingClientRect();
        if (!u || !h || d.bottom <= 0 || d.top >= window.innerHeight) return !1;
        const f = l1(s);
        if (!f) return !1;
        const p = getComputedStyle(s);
        YL(r, zf(s), u, h);
        const m = t.domElement.getBoundingClientRect();
        (t.getSize(o),
          i.view.value.copy(o),
          i.viewOrigin.value.set(m.left, m.top),
          (i.pxRatio.value = t.getPixelRatio()),
          i.backgroundBox.value.set(m.left, m.top, m.width, m.height),
          (i.fade.value = f),
          i.uSize.value.set(u, h),
          (i.uRadius.value = Math.min(parseFloat(p.borderTopLeftRadius) || 0, u / 2, h / 2)),
          (i.uDim.value = Math.min(1, Math.max(0, parseFloat(p.getPropertyValue("--surface-dim")) || 0))));
        const g = s._awkOrbReveal;
        return (
          g ? i.triangleReveal.value.set(g.x, g.y, g.reach, g.height) : (i.triangleReveal.value.w = 0),
          (i.arrivalTime.value = (performance.now() / 1e3) % 1e3),
          i.arrivalCursor.value.copy(f1()),
          !0
        );
      },
      s,
    )),
    l
  );
}
function LG(s = document) {
  s.querySelectorAll("[data-surface-layer]").forEach((e) => {
    e._awkSurface ||
      e.querySelector(":scope > .surface-layer") ||
      ((e._awkSurface = qP(e, e.dataset.surfaceLayer)),
      e._awkSurface ? e.classList.add("has-page-surface") : Xw(e, e.dataset.surfaceLayer));
  });
}
function IG() {
  if (AE) return;
  AE = !0;
  const s = (c) => {
      let u = 1;
      for (
        let h = c;
        h && h !== document.documentElement && ((u *= parseFloat(getComputedStyle(h).opacity) || 0), u !== 0);
        h = h.parentElement
      );
      return Math.round(u * 1e3) / 1e3;
    },
    e = new Float32Array(is * 4),
    t = new Float32Array(is),
    n = new Float32Array(is * 3);
  let i = 0;
  const r = () => {
    (t.fill(-1), n.fill(0), (i = 0));
    let c = null;
    const u = window.innerHeight;
    for (const h of document.querySelectorAll("[data-surface-shader]")) {
      if (i === is) break;
      const d = Pf[h.dataset.surfaceShader];
      if (d === void 0) continue;
      const f = h.getBoundingClientRect();
      if (f.bottom <= 0 || f.top >= u || f.height === 0) continue;
      (c || (c = h), (t[i] = d), EG(h, f, n, i));
      const p = MG(h, f, n, i);
      (e.set([f.left, f.top - p, f.right, f.bottom], i * 4), i++);
    }
    return i ? s(c) : 0;
  };
  if (PG(r, e, t, n)) {
    document.documentElement.classList.add("surface-shaders");
    return;
  }
  if (!VP()) return;
  document.documentElement.classList.add("surface-shaders");
  const { canvas: o } = ln;
  (document.body.append(o), ln.resize());
  let a = !1,
    l = "";
  ig = (c, u) => {
    var p, m;
    const h = r();
    if (!i) {
      (a && ((o.style.visibility = "hidden"), (a = !1)), (l = ""));
      return;
    }
    if (
      (a || ((o.style.visibility = ""), (a = !0)), o.style.opacity !== String(h) && (o.style.opacity = h === 1 ? "" : String(h)), h === 0)
    ) {
      l = "";
      return;
    }
    const d = (p = Ic()) == null ? void 0 : p.uniforms,
      f = `${d ? d.time.value : c ? 0 : ln.clock}|${d ? `${d.pointer.value.x},${d.pointer.value.y},${d.clock.value},${(m = d.zoom) == null ? void 0 : m.value}` : ""}|${e.join()}|${n.join()}|${ln.width}x${ln.height}`;
    (f === l && !u) || ((l = f), WP(e, t, n, c));
  };
}

export {
  Vw as edgeArcOf,
  Gy as TRIANGLE_REVEAL_EDGE_PX,
  Ww as BACKGROUND_UNIFORMS_GLSL,
  HP as SILK_SHADE_GLSL,
  Ch as BACKGROUND_UNIFORM_NAMES,
  GP as syncBackgroundUniforms,
  RG as isSurfaceShaderReady,
  Xw as createSurfaceLayer,
  qP as createPageSurface,
  LG as initSurfaceLayers,
  IG as initSurfaceShaders,
  // also used by gl/bendCopy
  BP as TRIANGLE_ARRIVAL_GLSL,
};
