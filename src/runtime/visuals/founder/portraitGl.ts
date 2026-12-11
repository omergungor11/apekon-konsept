// @ts-nocheck
/**
 * visuals/founder/portraitGl — the founder portrait's shader and its two hosts: a page layer in the main WebGL scene
 * (`vV`, with the name drawn over it in difference) or a WebGL canvas of its own in the pin (`_V`).
 * Port of reference/assets/script.pretty.js L47147–47483.
 */
/* eslint-disable */
import { CanvasTexture, CustomBlending, LinearFilter, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, Vector2, Vector3, Vector4 } from "three";
import { addPageObject, getBackground, getRenderer, placeAtRect, rectInCanvas } from "@/runtime/gl/scene";
import { BACKGROUND_UNIFORMS_GLSL, BACKGROUND_UNIFORM_NAMES, syncBackgroundUniforms } from "@/runtime/gl/surfaceShader";

/** bundle `hV`: the own canvas's pixel-ratio cap */
const OWN_DPR_CAP = 1.5;
/** bundle `ou`: the trail buffer's downscale (CSS px per trail px) */
export const TRAIL_SCALE = 8;
/** bundle `tT`: the trail brush's radius, as a share of the pin's smaller side */
export const TRAIL_RADIUS = 0.15;
/** bundle `dV`: the trail's fade per 60 Hz frame */
export const TRAIL_FADE = 0.07;

/** bundle `fV` */
const OWN_VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

/** bundle `rL` (L47152); built lazily because its background chunk (`Ww`) belongs to gl/surfaceShader */
let fragment = null;
const portraitFragment = () =>
  (fragment ??= `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;        // canvas, device px
uniform float uDpr;
uniform vec4 uRect;       // portrait box in device px (x, y from the top, w, h)
uniform vec2 uArcs;       // its top and bottom edges' arches, device px (the scroll's momentum: middle leading upward)
uniform float uImgAspect;
uniform float uOpen;      // 0 → 1 as the portrait opens
uniform float uP;         // stage progress
uniform float uTime;
uniform float uTrailOn;
uniform sampler2D uPhoto;
uniform sampler2D uClay;  // the clay portrait, aligned to the photo
uniform sampler2D uTrail;
uniform vec2 uPin;        // the canvas's top left on the screen, CSS px (for the background's light)
#ifdef PAGE_LAYER
varying vec2 vUv;         // on the shape over the pin
uniform float uFade;      // the opacity the page shows it at
uniform sampler2D uName;  // the name's mask (alpha), over uNameRect: device px in the pin, from its top left
uniform vec4 uNameRect;   // 0 size: no name
uniform vec3 uNameColor;
#endif
${BACKGROUND_UNIFORMS_GLSL}
const float SIDE=30.;     // triangle side, CSS px
const float H=SIDE*.8660254;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
// The photo fills the box like object-fit: cover at 50% 30%, under the same zoom and lift the CSS version used.
vec2 photoUv(vec2 local){
  float ra=uRect.z/uRect.w;
  vec2 s=vec2(1.);
  if(uImgAspect>ra) s.x=ra/uImgAspect; else s.y=uImgAspect/ra;
  float z=1.4-.4*uOpen;
  local=(local-.5)/z+.5-vec2(0.,(.5-uP)*.04);
  return local*s+(1.-s)*vec2(.5,.3);
}
float luma(vec2 uv){return dot(texture2D(uPhoto,uv).rgb,vec3(.299,.587,.114));}
float clayLuma(vec2 uv){return dot(texture2D(uClay,uv).rgb,vec3(.299,.587,.114));}
void main(){
#ifdef PAGE_LAYER
  vec2 px=vec2(vUv.x,1.-vUv.y)*uRes;
#else
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
#endif
  vec2 cp=px/uDpr;

  // The triangle this pixel is in (its row and two slanted line indices, on a triangle grid in CSS px), with a point
  // near its centre so a whole triangle arrives at once.
  vec3 k=vec3(cp.y,dot(cp,vec2(.8660254,.5)),dot(cp,vec2(-.8660254,.5)))/H;
  vec3 ki=floor(k);
  vec2 cell=vec2(2.*ki.y+(ki.x-ki.y-ki.z),ki.z);
  vec2 cc;
  cc.y=H*(ki.x+.5);
  cc.x=.5*((H*(ki.y+.5)-.5*cc.y)+(.5*cc.y-H*(ki.z+.5)))/.8660254;

  // Portrait: the photograph and the clay portrait beneath it, graded alike.
  vec2 local=(px-uRect.xy)/uRect.zw;
  // Its top and bottom edges bent with the scroll's momentum (parabolas, the middle leading), antialiased.
  float a2=(local.x*2.-1.)*(local.x*2.-1.);
  float topOff=max(uArcs.x,0.)*a2+max(-uArcs.x,0.)*(1.-a2);
  float botOff=max(uArcs.y,0.)*(1.-a2)+max(-uArcs.y,0.)*a2;
  float yPx=local.y*uRect.w;
  float inside=step(0.,local.x)*step(local.x,1.)*clamp(yPx-topOff+.5,0.,1.)*clamp(uRect.w-botOff-yPx+.5,0.,1.);
  vec2 uv=photoUv(local);
  float shade=.35+.65*uOpen;
  float gray=clamp((luma(uv)-.5)*1.08+.5,0.,1.);
  float clay=clamp((dot(texture2D(uClay,uv).rgb,vec3(.299,.587,.114))-.5)*1.08+.5,0.,1.);

  // Reveal: triangles open from the centre outward (a little noise in their timing), like the product visuals: each
  // fades in as mesh, then a brief trace of the clay portrait's outlines, then the
  // clay itself, and the photograph develops over it, highlights first.
  vec2 rc=(uRect.xy+uRect.zw*.5)/uDpr;
  vec2 hs=uRect.zw*.5/uDpr;
  float n=length((cc-rc)/hs)/1.4142*.82+(noise(cell*.3)*.7+hash(cell)*.3)*.18;
  float a=uOpen*1.55-.05; // nothing shows until the stage starts to play
  float on=step(n,a)*inside;
  // Each triangle fades in over a stretch of the reveal instead of appearing at once.
  float appear=smoothstep(n,n+.12,a)*inside;
  float wireOn=smoothstep(n+.03,n+.07,a);
  float fill=smoothstep(n+.08,n+.24,a);
  float dev=smoothstep(n+.16,n+.54,a);
  float photo=clamp(dev*1.6-(1.-gray)*.6,0.,1.);

  // Triangle mesh: the edges of the triangle grid, about 1px wide, lit by the main background's light at the triangle's
  // centre (as the Experience section's graphite surface, awkSurfaceShader.js): bright where it falls, none in the dark.
  vec3 kd=abs(fract(k)-.5);
  float grid=1.-smoothstep(0.,1.1,(.5-max(kd.x,max(kd.y,kd.z)))*H*uDpr);
  vec2 uvc=backgroundUv(cc+uPin);
  float lit=clamp(backgroundLit(foldNormal(backgroundP(uvc),1.),uvc)*1.4,0.,1.);
  vec3 lineColor=vec3(.2+.16*lit)*vec3(1.,.995,.985); // the Experience lines' soft grey, never quite gone in the dark
  // Outlines of the clay portrait: its luminance edges, plus contour lines through the shading.
  vec2 d=1.5/uRect.zw;
  float e=abs(clayLuma(photoUv(local+vec2(d.x,0.)))-clayLuma(photoUv(local-vec2(d.x,0.))))
         +abs(clayLuma(photoUv(local+vec2(0.,d.y)))-clayLuma(photoUv(local-vec2(0.,d.y))));
  float iso=abs(fract(clay*9.+.5)-.5)/9.;
  float contour=(1.-smoothstep(.6,1.6,iso/(e/3.+.0005)))*smoothstep(.04,.12,clay);
  float wire=max(smoothstep(.03,.22,e),contour*.7);

  // Under the pointer's trail, read at the triangle's centre (so whole triangles switch), each at its own threshold:
  // the photograph gives way to the sculpted layer, with the triangle's edges lit while it turns.
  float t=texture2D(uTrail,cc*uDpr/uRes).r*uTrailOn;
  float th=.1+hash(cell+3.1)*.22;
  float hover=smoothstep(th,th+.1,t)*dev;
  float turning=hover*(1.-hover)*4.;
  photo*=1.-hover;

  vec3 col=vec3(mix(clay,gray,photo))*shade;
  // Grain that settles as the portrait opens.
  col+=(hash(px+fract(uTime*7.)*97.)-.5)*(.03+.07*(1.-uOpen));
  // Mesh and outlines while the triangle fills in; arrived triangles are opaque, those not reached yet transparent.
  col=col*fill+vec3(wire*.55*max(wireOn-fill,0.));
  // The reveal's lines fade in as their triangle appears and out as it fills, in the Experience lines' grey; the
  // pointer's, while triangles turn under its trail, keep their own light, so they show wherever the pointer goes.
  float lineFade=appear*(1.-fill);
  col+=grid*(lineColor*lineFade+vec3(.75)*on*(turning*.5+hover*.12));
#ifdef PAGE_LAYER
  // Premultiplied, with the name over it in difference, as its CSS blend in the pin's group: against the portrait
  // where there is one, plain where there is none.
  vec4 portrait=vec4(clamp(col,0.,1.)*appear,appear);
  vec2 nameUv=(px-uNameRect.xy)/max(uNameRect.zw,vec2(1.));
  float m=0.;
  if(uNameRect.z>0.&&nameUv.x>=0.&&nameUv.y>=0.&&nameUv.x<=1.&&nameUv.y<=1.)m=texture2D(uName,nameUv).a;
  vec3 under=portrait.a>0.?portrait.rgb/portrait.a:vec3(0.);
  vec3 blended=uNameColor*(1.-portrait.a)+portrait.a*abs(under-uNameColor);
  gl_FragColor=vec4(m*blended+(1.-m)*portrait.rgb,m+(1.-m)*portrait.a)*uFade;
#else
  gl_FragColor=vec4(clamp(col,0.,1.),appear);
#endif
}`);

/** bundle `pV` */
const LAYER_VERTEX = "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";

/** bundle `mV` */
function createProgram(s) {
  const e = (n, i) => {
      const r = s.createShader(n);
      if ((s.shaderSource(r, i), s.compileShader(r), !s.getShaderParameter(r, s.COMPILE_STATUS))) throw new Error(s.getShaderInfoLog(r));
      return r;
    },
    t = s.createProgram();
  if (
    (s.attachShader(t, e(s.VERTEX_SHADER, OWN_VERTEX)),
    s.attachShader(t, e(s.FRAGMENT_SHADER, portraitFragment())),
    s.linkProgram(t),
    !s.getProgramParameter(t, s.LINK_STATUS))
  )
    throw new Error(s.getProgramInfoLog(t));
  return t;
}

/** bundle `gb` */
function createTexture(s, e) {
  const t = s.createTexture();
  return (
    s.activeTexture(s.TEXTURE0 + e),
    s.bindTexture(s.TEXTURE_2D, t),
    s.texParameteri(s.TEXTURE_2D, s.TEXTURE_MIN_FILTER, s.LINEAR),
    s.texParameteri(s.TEXTURE_2D, s.TEXTURE_MAG_FILTER, s.LINEAR),
    s.texParameteri(s.TEXTURE_2D, s.TEXTURE_WRAP_S, s.CLAMP_TO_EDGE),
    s.texParameteri(s.TEXTURE_2D, s.TEXTURE_WRAP_T, s.CLAMP_TO_EDGE),
    t
  );
}

/** bundle `gV` */
function uploadTexture(s, e, t, n) {
  (s.activeTexture(s.TEXTURE0 + e), s.bindTexture(s.TEXTURE_2D, t), s.texImage2D(s.TEXTURE_2D, 0, s.RGBA, s.RGBA, s.UNSIGNED_BYTE, n));
}

/** bundle `nT` */
export function loadImage(s) {
  return new Promise((e, t) => {
    const n = new Image();
    ((n.decoding = "async"), (n.onload = () => e(n)), (n.onerror = t), (n.src = s));
  });
}

/** bundle `vV`: the portrait as a page layer of the main scene, over the pin `s`; `e()` draws its uniforms (false: hidden) */
export function createPortraitLayer(s, e) {
  var f;
  const t = getRenderer(),
    n = (f = getBackground()) == null ? void 0 : f.uniforms;
  if (!t || !n) return null;
  const i = (p) => {
      const m = new CanvasTexture(p);
      return ((m.flipY = !1), (m.generateMipmaps = !1), (m.minFilter = LinearFilter), (m.magFilter = LinearFilter), m);
    },
    r = {},
    o = i(document.createElement("canvas")),
    a = new WeakMap(),
    l = (p, m) => {
      const g = `${m.width}x${m.height}`;
      (a.has(p) && a.get(p) !== g && p.dispose(), a.set(p, g), (p.image = m), (p.needsUpdate = !0));
    },
    c = {
      uRes: { value: new Vector2() },
      uDpr: { value: 1 },
      uRect: { value: new Vector4() },
      uArcs: { value: new Vector2() },
      uImgAspect: { value: 1 },
      uOpen: { value: 0 },
      uP: { value: 0 },
      uTime: { value: 0 },
      uTrailOn: { value: 0 },
      uPhoto: { value: null },
      uClay: { value: null },
      uTrail: { value: null },
      uPin: { value: new Vector2() },
      uFade: { value: 1 },
      uName: { value: o },
      uNameRect: { value: new Vector4() },
      uNameColor: { value: new Vector3(1, 1, 1) },
      backgroundBox: { value: new Vector4() },
    };
  for (const p of BACKGROUND_UNIFORM_NAMES) p !== "backgroundBox" && n[p] && (c[p] = n[p]);
  const u = new ShaderMaterial({
      vertexShader: LAYER_VERTEX,
      fragmentShader: `#define PAGE_LAYER
${portraitFragment()}`,
      uniforms: c,
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
      blendSrcAlpha: OneFactor,
      blendDstAlpha: OneMinusSrcAlphaFactor,
    }),
    h = new Mesh(new PlaneGeometry(1, 1), u);
  h.frustumCulled = !1;
  const d = addPageObject(h, () => {
    if (e() === !1) return !1;
    placeAtRect(h, rectInCanvas(s));
    const p = t.domElement.getBoundingClientRect();
    return (c.backgroundBox.value.set(p.left, p.top, p.width, p.height), !0);
  });
  return {
    layered: !0,
    ratio: () => t.getPixelRatio(),
    size() {},
    texture(p, m) {
      (r[p] || ((r[p] = i(m)), (c[`u${p[0].toUpperCase()}${p.slice(1)}`].value = r[p])), l(r[p], m));
    },
    name(p, m, g) {
      m ? (l(o, p), c.uNameRect.value.set(m.x, m.y, m.w, m.h), c.uNameColor.value.set(...g)) : c.uNameRect.value.set(0, 0, 0, 0);
    },
    draw(p) {
      (c.uRes.value.set(p.width, p.height),
        (c.uDpr.value = p.dpr),
        c.uRect.value.set(...p.rect),
        c.uArcs.value.set(...p.arcs),
        (c.uImgAspect.value = p.imgAspect),
        (c.uOpen.value = p.open),
        (c.uP.value = p.p),
        (c.uTime.value = p.time),
        (c.uTrailOn.value = p.trailOn),
        c.uPin.value.set(...p.pin),
        (c.uFade.value = p.fade));
    },
    release() {
      (d(), h.geometry.dispose(), u.dispose(), Object.values(r).forEach((p) => p.dispose()), o.dispose());
    },
  };
}

/** bundle `_V`: the portrait on a WebGL canvas of its own (`.founder__canvas`), prepended to the pin `s`; `e`: on context loss */
export function createPortraitCanvas(s, e) {
  const t = document.createElement("canvas");
  ((t.className = "founder__canvas"), t.setAttribute("aria-hidden", "true"));
  const n = t.getContext("webgl", { antialias: !1, premultipliedAlpha: !1, alpha: !0 });
  if (!n) return null;
  let i;
  try {
    i = createProgram(n);
  } catch {
    return null;
  }
  n.useProgram(i);
  const r = n.createBuffer();
  (n.bindBuffer(n.ARRAY_BUFFER, r), n.bufferData(n.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), n.STATIC_DRAW));
  const o = n.getAttribLocation(i, "p");
  (n.enableVertexAttribArray(o), n.vertexAttribPointer(o, 2, n.FLOAT, !1, 0, 0));
  const a = {};
  for (const u of [
    "uRes",
    "uDpr",
    "uRect",
    "uArcs",
    "uImgAspect",
    "uOpen",
    "uP",
    "uTime",
    "uTrailOn",
    "uPhoto",
    "uClay",
    "uTrail",
    "uPin",
    ...BACKGROUND_UNIFORM_NAMES,
  ])
    a[u] = n.getUniformLocation(i, u);
  const l = { photo: createTexture(n, 0), trail: createTexture(n, 1), clay: createTexture(n, 2) },
    c = { photo: 0, trail: 1, clay: 2 };
  return (
    n.uniform1i(a.uPhoto, 0),
    n.uniform1i(a.uTrail, 1),
    n.uniform1i(a.uClay, 2),
    t.addEventListener("webglcontextlost", e),
    s.prepend(t),
    {
      layered: !1,
      ratio: () => Math.min(window.devicePixelRatio || 1, OWN_DPR_CAP),
      size(u, h) {
        ((t.width = u), (t.height = h), n.viewport(0, 0, u, h));
      },
      texture(u, h) {
        uploadTexture(n, c[u], l[u], h);
      },
      name() {},
      draw(u) {
        (n.uniform2f(a.uRes, u.width, u.height),
          n.uniform1f(a.uDpr, u.dpr),
          n.uniform4f(a.uRect, ...u.rect),
          n.uniform2f(a.uArcs, ...u.arcs),
          n.uniform1f(a.uImgAspect, u.imgAspect),
          n.uniform1f(a.uOpen, u.open),
          n.uniform1f(a.uP, u.p),
          n.uniform1f(a.uTime, u.time),
          n.uniform1f(a.uTrailOn, u.trailOn),
          n.uniform2f(a.uPin, ...u.pin),
          syncBackgroundUniforms(n, a, { width: window.innerWidth, height: window.innerHeight, time: u.time, clock: u.time }),
          n.drawArrays(n.TRIANGLE_STRIP, 0, 4));
      },
      release() {
        var u;
        (t.removeEventListener("webglcontextlost", e), (u = n.getExtension("WEBGL_lose_context")) == null || u.loseContext(), t.remove());
      },
    }
  );
}
