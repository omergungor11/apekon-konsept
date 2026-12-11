// @ts-nocheck
/**
 * visuals/product/screen — the "screen" a product visual is shown through: a triangle mesh that builds up from the
 * bottom (mesh, outline trace, then the image). Either a page object in the main WebGL scene (`aV`, following the
 * canvas's CSS box and, on silk, shaded with the background's curtains) or a WebGL context on the canvas itself (`rV`).
 * Port of reference/assets/script.pretty.js L46711–46939.
 */
/* eslint-disable */
import { LinearFilter, Mesh, ShaderMaterial, Texture, Vector2, Vector3, Vector4 } from "three";
import { PAGE_BEND_VERTEX, addPageObject, applyDomMatrix, getBackground, getRenderer, matrixOf, opacityOf, pageBendGeometry } from "@/runtime/gl/scene";
import { BACKGROUND_UNIFORMS_GLSL, BACKGROUND_UNIFORM_NAMES, SILK_SHADE_GLSL } from "@/runtime/gl/surfaceShader";
import { VISUAL_DPR_CAP, WHITE_PAPER } from "./lighting";

/** bundle `sV` */
const SCREEN_VERTEX = "attribute vec2 p;varying vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}";

/** bundle `Jw` (L46716) */
export const SCREEN_FRAGMENT = `precision mediump float;
varying vec2 vUv;
uniform sampler2D source;
uniform vec2 resolution;
uniform float reveal;
uniform vec3 paper; // what the screen builds up from: the surface around it (dark, or White in a White section)
uniform vec3 ink;   // the mesh and the outline trace, against it
#ifdef PAGE
uniform vec2 size;      // the screen's box, CSS px
uniform float radius;   // its corners, CSS px
uniform float opacity;  // the opacity it shows at
uniform float bottomUp; // 1: the source is a buffer (its bottom row first), 0: a canvas (its top row first)
#define SOURCE(p) texture2D(source,vec2((p).x,mix((p).y,1.-(p).y,bottomUp)))
#else
#define SOURCE(p) texture2D(source,p)
#endif
const float SIDE=34.; // triangle side, in pixels
const float H=SIDE*.8660254; // row height
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float luma(vec2 p){return dot(SOURCE(p).rgb,vec3(.299,.587,.114));}
void main(){
  vec2 uv=vec2(vUv.x,1.-vUv.y);
  vec2 q=uv;
  // Triangle mesh in screen pixels: three families of lines (horizontal, and ±60°), 1px wide.
  vec2 px=q*resolution;
  vec3 k=vec3(px.y,dot(px,vec2(.8660254,.5)),dot(px,vec2(-.8660254,.5)))/H;
  vec3 kd=abs(fract(k)-.5);
  float grid=1.-smoothstep(0.,1.1,(.5-max(kd.x,max(kd.y,kd.z)))*H);
  // Outlines: luminance edges of the visual.
  vec2 t=1.5/resolution;
  float e=abs(luma(q+vec2(t.x,0.))-luma(q-vec2(t.x,0.)))+abs(luma(q+vec2(0.,t.y))-luma(q-vec2(0.,t.y)));
  // Plus contour lines through the shading (about 1px wide), so smooth forms read as a mesh too.
  float l=luma(q);
  float iso=abs(fract(l*9.+.5)-.5)/9.;
  float contour=(1.-smoothstep(.6,1.6,iso/(e/3.+.0005)))*smoothstep(.04,.12,l);
  vec3 wire=vec3(max(smoothstep(.03,.22,e),contour*.7));
  vec3 img=SOURCE(q).rgb;
  // Reveal: each triangle arrives whole as the front rises past it (bottom first), with a little noise in its
  // timing; mesh, then a brief outline trace, then the image. A triangle is named by its row and its two slanted
  // line indices (on the unbent coordinates, so the mesh doesn't shift).
  vec2 up=uv*resolution;
  vec3 ki=floor(vec3(up.y,dot(up,vec2(.8660254,.5)),dot(up,vec2(-.8660254,.5)))/H);
  vec2 cell=vec2(2.*ki.y+(ki.x-ki.y-ki.z),ki.z);
  float rows=ceil(resolution.y/H);
  float n=(1.-(ki.x+.5)/rows)*.86+(noise(cell*.3)*.7+hash(cell)*.3)*.14;
  float a=reveal*1.3-.02;
  float gridOn=step(n,a);
  float front=gridOn*(1.-smoothstep(n,n+.06,a));
  float wireOn=smoothstep(n+.03,n+.07,a);
  float imageOn=smoothstep(n+.08,n+.24,a);
  // On the paper, the mesh and the outline trace in ink; the image settling in over them.
  float lines=clamp(wire.r*.55*max(wireOn-imageOn,0.)+.75*grid*(gridOn*(1.-imageOn)*.3+front*.5),0.,1.);
  vec3 c=mix(mix(paper,img,imageOn),ink,lines);
  // Triangles not reached yet are transparent: the screen itself builds up from the bottom.
#ifdef PAGE
  // In its rounded corners (as the page clipped its own canvas), at its opacity.
  vec2 d=abs(vUv*size-size*.5)-(size*.5-radius);
  float inside=clamp(.5-(length(max(d,0.))+min(max(d.x,d.y),0.)-radius),0.,1.);
#ifdef CURTAINS
  // Shaded as the silk it lies on (awkSurfaceShader.js, silkShade): the background's curtains run on across it, a
  // little deeper than on the silk (CURTAIN_STRENGTH times its fall from White), so they read on the screen's greys.
  vec2 cp=vec2(gl_FragCoord.x/pxRatio,view.y-gl_FragCoord.y/pxRatio)+viewOrigin;
  c*=clamp(1.-(1.-silkShade(cp)/.988)*CURTAIN_STRENGTH,0.,1.02);
#endif
  gl_FragColor=vec4(c,gridOn*inside*opacity);
#else
  gl_FragColor=vec4(c,gridOn);
#endif
}`;

/** bundle `rV`: the screen as a WebGL context on the visual's own canvas */
export function createCanvasScreen(s) {
  const e = s.getContext("webgl", { antialias: !1, premultipliedAlpha: !1 });
  if (!e) return null;
  const t = (u, h) => {
      const d = e.createShader(u);
      if ((e.shaderSource(d, h), e.compileShader(d), !e.getShaderParameter(d, e.COMPILE_STATUS))) throw new Error(e.getShaderInfoLog(d));
      return d;
    },
    n = e.createProgram();
  (e.attachShader(n, t(e.VERTEX_SHADER, SCREEN_VERTEX)), e.attachShader(n, t(e.FRAGMENT_SHADER, SCREEN_FRAGMENT)), e.linkProgram(n), e.useProgram(n));
  const i = e.createBuffer();
  (e.bindBuffer(e.ARRAY_BUFFER, i), e.bufferData(e.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), e.STATIC_DRAW));
  const r = e.getAttribLocation(n, "p");
  (e.enableVertexAttribArray(r), e.vertexAttribPointer(r, 2, e.FLOAT, !1, 0, 0));
  const o = e.createTexture();
  (e.bindTexture(e.TEXTURE_2D, o),
    e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MIN_FILTER, e.LINEAR),
    e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MAG_FILTER, e.LINEAR),
    e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_S, e.CLAMP_TO_EDGE),
    e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_T, e.CLAMP_TO_EDGE));
  const a = (u) => e.getUniformLocation(n, u),
    l = { resolution: a("resolution"), reveal: a("reveal") },
    c = !!s.closest(".surface-white");
  return (
    e.uniform3fv(a("paper"), c ? WHITE_PAPER.map((u) => u / 255) : [0, 0, 0]),
    e.uniform3fv(a("ink"), c ? [0.07, 0.07, 0.07] : [1, 1, 1]),
    {
      resize(u, h) {
        ((s.width = Math.max(1, Math.round(u * Math.min(window.devicePixelRatio || 1, VISUAL_DPR_CAP)))),
          (s.height = Math.max(1, Math.round(h * Math.min(window.devicePixelRatio || 1, VISUAL_DPR_CAP)))),
          e.viewport(0, 0, s.width, s.height));
      },
      clear() {
        (e.clearColor(0, 0, 0, 0), e.clear(e.COLOR_BUFFER_BIT));
      },
      release() {
        var u;
        (u = e.getExtension("WEBGL_lose_context")) == null || u.loseContext();
      },
      draw(u, h) {
        !u.width ||
          !u.height ||
          (e.texImage2D(e.TEXTURE_2D, 0, e.RGB, e.RGB, e.UNSIGNED_BYTE, u),
          e.uniform2f(l.resolution, s.width, s.height),
          e.uniform1f(l.reveal, h),
          e.drawArrays(e.TRIANGLE_STRIP, 0, 4));
      },
    }
  );
}

/** bundle `oV`: the page screen's shader on silk, with the background's curtains (read lazily: the GLSL chunks belong
 * to gl/surfaceShader) */
let silkFragment = null;
const screenOnSilk = () =>
  (silkFragment ??= SCREEN_FRAGMENT.replace("precision mediump float;", "precision highp float;").replace(
    "void main(){",
    `#define CURTAIN_STRENGTH 1.3
uniform vec2 view;uniform vec2 viewOrigin;uniform float pxRatio;
${BACKGROUND_UNIFORMS_GLSL.replace(/\bresolution\b/g, "backgroundResolution").replace(/\breveal\b/g, "backgroundReveal")}
${SILK_SHADE_GLSL}
void main(){`,
  ));

/** bundle `aV`: the screen as a page object in the main scene */
export function createPageScreen(s) {
  var u;
  const e = getRenderer();
  if (!e) return null;
  const t = !!s.closest(".surface-white"),
    n = s.closest('[data-surface-layer="silk"], [data-surface-shader="silk"]') ? ((u = getBackground()) == null ? void 0 : u.uniforms) : null,
    i = new Texture();
  ((i.flipY = !1), (i.generateMipmaps = !1), (i.minFilter = LinearFilter));
  const r = {
    source: { value: i },
    resolution: { value: new Vector2(1, 1) },
    reveal: { value: 0 },
    pageBend: { value: new Vector3() },
    paper: { value: new Vector3(...(t ? WHITE_PAPER.map((h) => h / 255) : [0, 0, 0])) },
    ink: { value: new Vector3(...(t ? [0.07, 0.07, 0.07] : [1, 1, 1])) },
    size: { value: new Vector2() },
    radius: { value: 0 },
    opacity: { value: 1 },
    bottomUp: { value: 0 },
  };
  if (n) {
    Object.assign(r, {
      view: { value: new Vector2() },
      viewOrigin: { value: new Vector2() },
      pxRatio: { value: 1 },
      backgroundBox: { value: new Vector4() },
    });
    for (const h of BACKGROUND_UNIFORM_NAMES)
      h === "backgroundBox" || !n[h] || (r[h === "resolution" ? "backgroundResolution" : h === "reveal" ? "backgroundReveal" : h] = n[h]);
  }
  const o = new Mesh(
    pageBendGeometry(),
    new ShaderMaterial({
      defines: n ? { PAGE: "", CURTAINS: "" } : { PAGE: "" },
      vertexShader: PAGE_BEND_VERTEX,
      fragmentShader: n ? screenOnSilk() : SCREEN_FRAGMENT,
      uniforms: r,
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
    }),
  );
  ((o.frustumCulled = !1), (o.matrixAutoUpdate = !1));
  let a = !1,
    l = "";
  const c = addPageObject(
    o,
    () => {
      if (!a || !s.isConnected) return !1;
      const h = s.offsetWidth,
        d = s.offsetHeight,
        f = s.getBoundingClientRect();
      if (!h || !d || f.bottom <= 0 || f.top >= window.innerHeight) return !1;
      const p = opacityOf(s);
      if (!p) return !1;
      if (
        (applyDomMatrix(o, matrixOf(s), h, d),
        r.size.value.set(h, d),
        (r.radius.value = Math.min(parseFloat(getComputedStyle(s).borderTopLeftRadius) || 0, h / 2, d / 2)),
        (r.opacity.value = p),
        n)
      ) {
        const m = e.domElement.getBoundingClientRect();
        (e.getSize(r.view.value),
          r.viewOrigin.value.set(m.left, m.top),
          (r.pxRatio.value = e.getPixelRatio()),
          r.backgroundBox.value.set(m.left, m.top, m.width, m.height));
      }
      return !0;
    },
    s,
  );
  return {
    page: !0,
    resize(h, d) {
      const f = Math.min(window.devicePixelRatio || 1, VISUAL_DPR_CAP);
      r.resolution.value.set(Math.max(1, Math.round(h * f)), Math.max(1, Math.round(d * f)));
    },
    clear() {
      a = !1;
    },
    release() {
      (c(), i.dispose(), o.geometry.dispose(), o.material.dispose());
    },
    draw(h, d) {
      if (h.isTexture) {
        ((r.source.value = h), (r.bottomUp.value = 1), (r.reveal.value = d), (a = !0));
        return;
      }
      if (!h.width || !h.height) return;
      ((r.source.value = i), (r.bottomUp.value = 0));
      const f = `${h.width}x${h.height}`;
      ((i.image !== h || f !== l) && (l && i.dispose(), (i.image = h), (l = f)), (i.needsUpdate = !0), (r.reveal.value = d), (a = !0));
    },
  };
}
