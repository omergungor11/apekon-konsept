// @ts-nocheck
/**
 * gl/triangleGrid — shared triangle-grid GLSL chunk + helpers
 * Unit: gl-surfaces · Port of reference/assets/script.pretty.js L42377–42546.
 *
 * Ported verbatim from the bundle (control flow, constants and GLSL unchanged); minified local names are kept so each
 * line can be diffed against the bundle. Exported names are the cross-module contract (docs/SYMBOLS.md).
 * Client-only module (loaded through src/runtime/boot.ts).
 */
/* eslint-disable */
import { BufferGeometry as Pt, BufferAttribute as sn, Box3 as ti, Vector3 as B, Vector2 as be } from "three";
import { GLTFLoader as mP } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder as _P } from "three/examples/jsm/libs/meshopt_decoder.module.js";

// bundle `lE`, `cH`, `uH`, `zw` (cursorField GLSL), `g0`, `hH`, `nb`, `ya` (L42377–42478)
const lE = 30,
  cH = 160,
  uH = 24,
  zw = `
vec2 cursorField(vec2 p,vec3 cursor,float w){
  vec2 away=p-cursor.xy;
  float r=length(away);
  return away/max(r,.001)*${uH.toFixed(1)}*cursor.z*w*smoothstep(0.,64.,r)*(1.-smoothstep(64.,${cH.toFixed(1)},r));
}
// The i-th place (0 to 7) to look for the triangle pushed over the point p (est: the push at p itself): p, then where
// the push at p would have come from, and six points around that, half a triangle away.
vec2 cursorCandidate(vec2 p,vec2 est,int i){
  if(i==0)return p;
  if(i==1)return p-est;
  float a=float(i)*1.0472;
  return p-est+12.*vec2(cos(a),sin(a));
}`,
  g0 = `
uniform float uReveal;
uniform float uDpr;
uniform vec2 uCentre;
uniform vec2 uHalf;
uniform vec2 uOrigin;
uniform float uFlip;
uniform vec3 uCursor; // the mouse (core/awkThreeScene.js cursorPush): where, CSS px from the bottom left; z 0 to 1 while over the page
float awkHash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float awkNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(awkHash(i),awkHash(i+vec2(1.,0.)),f.x),mix(awkHash(i+vec2(0.,1.)),awkHash(i+vec2(1.,1.)),f.x),f.y);}
float awkFront(){return uReveal*1.55-.05;}
// The grid displaced by this much (CSS px) where the fragment is: set by awkWarpRing, so the triangles near the mouse
// are drawn moved away from it, whole (a pixel looks up the triangle pushed over it, not only its own cell's).
vec2 awkWarp=vec2(0.);
float awkTriangle(out vec2 cell,out vec2 cc,out float grid){
  const float H=${lE.toFixed(1)}*.8660254;
  vec2 cp=(gl_FragCoord.xy-uOrigin)/uDpr-awkWarp;
  vec3 k=vec3(cp.y,dot(cp,vec2(.8660254,.5)),dot(cp,vec2(-.8660254,.5)))/H;
  vec3 ki=floor(k);
  cell=vec2(2.*ki.y+(ki.x-ki.y-ki.z),ki.z);
  cc.y=H*(ki.x+.5);
  cc.x=.5*((H*(ki.y+.5)-.5*cc.y)+(.5*cc.y-H*(ki.z+.5)))/.8660254;
  vec3 kd=abs(fract(k)-.5);
  grid=1.-smoothstep(0.,1.1,(.5-max(kd.x,max(kd.y,kd.z)))*H*uDpr);
  float n=length((cc-uCentre)/uHalf)/1.4142*.82+(awkNoise(cell*.3)*.7+awkHash(cell)*.3)*.18;
  return mix(n,1.-n,uFlip);
}
// The fragment in its triangle shrunk to s (0 to 1) about the triangle's centre: -1 when outside it, else how close it
// is to that smaller triangle's edges, as awkTriangle's grid (1 on them). For a triangle that grows in or shrinks away.
float awkShrunk(float s){
  const float H=${lE.toFixed(1)}*.8660254;
  vec2 cp=(gl_FragCoord.xy-uOrigin)/uDpr-awkWarp;
  vec3 k=vec3(cp.y,dot(cp,vec2(.8660254,.5)),dot(cp,vec2(-.8660254,.5)))/H;
  vec3 ki=floor(k);
  vec2 cc;
  cc.y=H*(ki.x+.5);
  cc.x=.5*((H*(ki.y+.5)-.5*cc.y)+(.5*cc.y-H*(ki.z+.5)))/.8660254;
  vec3 kc=vec3(cc.y,dot(cc,vec2(.8660254,.5)),dot(cc,vec2(-.8660254,.5)))/H-ki;
  vec3 f=kc+(k-ki-kc)/max(s,.001);
  if(any(lessThan(f,vec3(0.)))||any(greaterThan(f,vec3(1.))))return -1.;
  vec3 e=min(f,1.-f);
  return 1.-smoothstep(0.,1.1,min(e.x,min(e.y,e.z))*H*s*uDpr);
}
${zw}
// While the orb breaks (uFlip 1: a triangle leaves as the front comes back past it, a falling from n + 0.46 to n): how
// far a triangle still is, 0 gone to 1 whole, each at its own moment within that (as the About reveal's triangles
// arrive, components/awkSurfaceShader.js TRIANGLE_ARRIVAL, the other way round): it shrinks into its centre.
float awkLeaving(vec2 cell,float n,float a){
  float life=clamp((a-n)/.46,0.,1.);
  return clamp((life-.3*awkHash(cell+7.3))/.7,0.,1.);
}
// While the orb breaks, each triangle near the mouse is moved away from it whole (cursorField at its centre): hardly on
// the ring's inner side (nearly gone, by the white), more and more outward (as the ring there is whole; by its centre's
// place, smoothly, as awkTriangle's time without its noise): awkWarp set to the push of the triangle that lands on the
// fragment, found among the few that could (cursorCandidate); awkGap where none does (they have parted: nothing drawn).
bool awkGap=false;
void awkWarpRing(float a){
  vec2 p=(gl_FragCoord.xy-uOrigin)/uDpr;
  vec2 est=cursorField(p,uCursor,1.);
  vec2 cell,cc,cellB,ccB;
  float grid;
  for(int i=0;i<8;i++){
    awkWarp=p-cursorCandidate(p,est,i);
    awkTriangle(cell,cc,grid);
    float outer=clamp((a-1.+length((cc-uCentre)/uHalf)/1.4142*.82+.09)/.46,0.,1.);
    awkWarp=cursorField(cc,uCursor,outer);
    awkTriangle(cellB,ccB,grid);
    if(cellB==cell)return;
  }
  awkWarp=vec2(0.);
  awkGap=true;
}
// Its twinkle as it goes (t: a clock in seconds): 1 whole, flickering more the further gone.
float awkTwinkle(vec2 cell,float q,float t){
  return 1.-(1.-q)*(.5+.5*sin(t*(5.+4.*awkHash(cell+3.7))+6.2832*awkHash(cell+5.9)));
}
// Its size as it goes: shrinking with q, and pulsing in time, the more the further gone (so the ring is alive while
// the scroll holds still).
float awkLeavingSize(vec2 cell,float q,float t){
  return (1.-pow(1.-q,3.))*(1.-(1.-q)*.8*(.5+.5*sin(t*(2.5+2.5*awkHash(cell+1.9))+6.2832*awkHash(cell+8.3))));
}`,
  hH = 64,
  nb = 0.6,
  ya = 6;
// bundle `dH` (L42479), `bP` (L42490), `yP` (L42518), `xP` (L42530)
function dH(s) {
  const e = new Pt();
  for (const t of ["position", "normal"]) {
    const n = s.attributes[t];
    if (!n) continue;
    const i = new Float32Array(n.count * 3);
    for (let r = 0; r < n.count; r++) i.set([n.getX(r), n.getY(r), n.getZ(r)], r * 3);
    e.setAttribute(t, new sn(i, 3));
  }
  return (s.index && e.setIndex(s.index.clone()), e);
}
function bP(s) {
  return new mP()
    .setMeshoptDecoder(_P)
    .loadAsync(s)
    .then((e) => {
      e.scene.updateMatrixWorld(!0);
      const t = [];
      if (
        (e.scene.traverse((r) => {
          r.isMesh && t.push(dH(r.geometry).applyMatrix4(r.matrixWorld));
        }),
        !t.length)
      )
        throw new Error("No mesh in " + s);
      const n = new ti();
      t.forEach((r) => {
        (r.computeBoundingBox(), n.union(r.boundingBox));
      });
      const i = n.getCenter(new B());
      return (
        t.forEach((r) => {
          (r.translate(-i.x, -i.y, -i.z), r.computeBoundingBox());
        }),
        t.sort((r, o) => r.boundingBox.min.x - o.boundingBox.min.x),
        { parts: t, size: n.getSize(new B()) }
      );
    });
}
function yP() {
  return {
    uReveal: { value: 0 },
    uDpr: { value: 1 },
    uCentre: { value: new be() },
    uHalf: { value: new be(1, 1) },
    uOrigin: { value: new be() },
    uFlip: { value: 0 },
    uCursor: { value: new B() },
  };
}
const Jh = new B();
function xP(s, { camera: e, model: t, size: n, width: i, height: r, dpr: o }) {
  let a = 1 / 0,
    l = 1 / 0,
    c = -1 / 0,
    u = -1 / 0;
  for (let h = 0; h < 8; h++)
    (Jh.set(h & 1 ? n.x / 2 : -n.x / 2, h & 2 ? n.y / 2 : -n.y / 2, h & 4 ? n.z / 2 : -n.z / 2)
      .applyMatrix4(t.matrixWorld)
      .project(e),
      (a = Math.min(a, Jh.x)),
      (c = Math.max(c, Jh.x)),
      (l = Math.min(l, Jh.y)),
      (u = Math.max(u, Jh.y)));
  ((s.uDpr.value = o),
    s.uCentre.value.set(((a + c + 2) / 4) * i, ((l + u + 2) / 4) * r),
    s.uHalf.value.set(Math.max(1, ((c - a) / 4) * i), Math.max(1, ((u - l) / 4) * r)));
}

export {
  g0 as TRIANGLE_REVEAL_GLSL,
  bP as loadGlbModel,
  yP as createRevealUniforms,
  xP as fitRevealToModel,
  // also used inside this unit (backgroundWaves, surfaceShader, viewHelpers)
  zw as CURSOR_FIELD_GLSL,
  hH as TRAIL_BRUSH_PX,
  nb as TRAIL_FADE_SECONDS,
  ya as TRAIL_SCALE,
};
