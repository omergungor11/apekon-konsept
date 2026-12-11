// @ts-nocheck
/**
 * gl/backgroundWaves — awkShaderBackground.js: fullscreen background shader + waves
 * Unit: gl-surfaces · Port of reference/assets/script.pretty.js L42735–43099.
 *
 * Ported verbatim from the bundle (control flow, constants and GLSL unchanged); minified local names are kept so each
 * line can be diffed against the bundle. Exported names are the cross-module contract (docs/SYMBOLS.md).
 * Client-only module (loaded through src/runtime/boot.ts).
 */
/* eslint-disable */
import { CURSOR_FIELD_GLSL as zw } from "./triangleGrid";

// bundle `pH` (L42735) … `SH`, `MH` (L42762), `eg` (L42766, the scene's background fragment shader: pH with the
// patches applied), `EH`, `tl`, `TH`, `AH` … `kH`
const pH = `precision highp float;varying vec2 vUv;uniform vec2 resolution;uniform vec2 pointer;uniform float time;uniform float reveal;
    float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float heightAt(vec2 p){float drift=time*.065;p+=.13*vec2(sin(p.y*2.1+drift),cos(p.x*1.5-drift));vec2 hand=(pointer-.5)*vec2(resolution.x/resolution.y,1.)*2.;float influence=exp(-dot(p-hand,p-hand)*1.6);float fold=p.x*.83+p.y*.56+.32*sin(p.y*1.7-p.x*.45+drift);return (sin(fold*4.5+drift)*.22+sin(fold*8.7-drift*.6)*.045+influence*.18)*smoothstep(0.,1.,reveal);}
    float goldFlake(vec2 p,vec3 reflected,float scale,float threshold){vec2 grid=p*scale;vec2 cell=floor(grid);float seed=hash21(cell);vec2 offset=vec2(hash21(cell+2.7),hash21(cell+8.3))-.5;vec2 local=fract(grid)-.5-offset*.46;float shape=smoothstep(.115,.018,length(local*vec2(1.,1.7)));float exists=step(threshold,seed);float angle=seed*6.283+time*(.08+hash21(cell+4.1)*.13);vec3 facet=normalize(vec3(cos(angle)*.72,sin(angle)*.72,.69));float glint=pow(max(dot(reflected,facet),0.),18.);return shape*exists*(.16+glint*2.8);}
    void main(){vec2 uv=vUv;vec2 p=(uv-.5)*vec2(resolution.x/resolution.y,1.)*2.;float h=heightAt(p);float e=.006;vec3 n=normalize(vec3((h-heightAt(p+vec2(e,0.)))/e,(h-heightAt(p+vec2(0.,e)))/e,1.));vec3 light=normalize(vec3((pointer.x-.5)*1.4-.5,(pointer.y-.5)*.6+.8,1.));vec3 reflected=reflect(vec3(0.,0.,-1.),n);float broad=pow(max(dot(reflected,light),0.),12.);float edge=pow(max(dot(reflected,normalize(vec3(-.8,.3,.7))),0.),60.);float sheen=smoothstep(.60,.92,reflected.y)*.12;float vignette=1.-smoothstep(.2,1.15,length((uv-.5)*vec2(1.,.8)));float center=1.-.5*exp(-pow((uv.y-.50)*5.,2.));vec3 color=vec3(.035,.036,.038)+vec3(.18,.18,.175)*(broad*.65+edge*.25+sheen)*vignette*center;float drift=time*.065;vec2 flakeP=p+n.xy*.105;flakeP+=.13*vec2(sin(p.y*2.1+drift),cos(p.x*1.5-drift));flakeP+=vec2(drift*.055,-drift*.026);float flakes=goldFlake(flakeP,reflected,9.5,.965)+goldFlake(flakeP+vec2(.37,-.18),reflected,15.5,.986);vec3 gold=mix(vec3(.34,.12,.018),vec3(1.,.68,.19),clamp(flakes,0.,1.));color+=gold*flakes*vignette*smoothstep(.08,1.,reveal);float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);color+=(grain-.5)/255.;color=mix(vec3(.005),color*1.05,smoothstep(0.,1.,reveal));gl_FragColor=vec4(color,1.);}`,
  bc = 650,
  tf = 260,
  ib = [5, 10],
  mH = 4,
  wu = 30,
  Ma = 2,
  cE = 90,
  gH = 0.42,
  vH = 2,
  _H = 0.25,
  uE = () => ib[0] + Math.random() * (ib[1] - ib[0]),
  hE = (s) =>
    [...document.querySelectorAll(s)].some((e) => {
      const t = e.getBoundingClientRect();
      return t.height > 0 && t.bottom > 0 && t.top < window.innerHeight;
    }),
  bH = () => hE('[data-background-waves="random"]') && !hE('[data-background-waves="off"]'),
  yH = 1.12,
  xH = 0,
  wH = 0.18,
  dE = 0,
  SH = 0.3;
function MH(s, e, t) {
  if (!s.includes(e)) throw new Error(`Shader background patch no longer applies: ${e}`);
  return s.replace(e, t);
}
const eg = [
    ["uniform float reveal;", "uniform float reveal;uniform float goldFlakes;uniform float flakesIn;"],
    ["color+=gold*flakes*vignette*smoothstep(.08,1.,reveal);", "color+=gold*flakes*vignette*goldFlakes;"],
    [
      "return shape*exists*(.16+glint*2.8);",
      "float born=hash21(cell+11.7)*.85;float arrive=smoothstep(born,born+.15,flakesIn);float flash=arrive*(1.-smoothstep(born+.15,born+.45,flakesIn));return shape*exists*arrive*(.16+glint*2.8+flash*3.);",
    ],
    ["float broad=pow(max(dot(reflected,light),0.),12.);", "float broad=pow(max(dot(reflected,light),0.),8.);"],
    ["float vignette=1.-smoothstep(.2,1.15,", "float vignette=1.-smoothstep(.15,1.55,"],
    ["float center=1.-.5*exp(", "float center=1.-.22*exp("],
    [
      "vec3 color=vec3(.035,.036,.038)+vec3(.18,.18,.175)*(broad*.65+edge*.25+sheen)",
      "vec3 color=vec3(.045,.046,.049)+vec3(.32,.32,.31)*(broad*.65+edge*.3+sheen*1.3)",
    ],
    [
      "uniform float flakesIn;",
      "uniform float flakesIn;uniform float audioLevel;uniform float audioPunch;uniform float audioHigh;uniform float audioRingAge[3];uniform float audioRingStrength[3];uniform vec2 audioRingOrigin[3];uniform float audioRingRadius[3];uniform float clock;uniform float surge;uniform float surgePhase;",
    ],
    ["float heightAt(vec2 p){float drift=time*.065;", "float heightAt(vec2 p){float drift=time*.065+surgePhase;"],
    [
      "return (sin(fold*4.5+drift)*.22+sin(fold*8.7-drift*.6)*.045+influence*.18)*smoothstep(0.,1.,reveal);}",
      "float ring=0.;for(int i=0;i<3;i++){float a=audioRingAge[i];if(a>=0.){float d=length(p-audioRingOrigin[i])-audioRingRadius[i]-a*1.4;ring+=audioRingStrength[i]*exp(-a*.95)*exp(-d*d*7.)*cos(d*13.);}}return (sin(fold*4.5+drift)*.22*(1.+audioLevel*.6+surge*1.1)+sin(fold*8.7-drift*.6)*.045*(1.+surge*.8)+sin(fold*21.-clock*2.4)*.016*audioHigh+influence*.18+ring*.07)*smoothstep(0.,1.,reveal);}",
    ],
    ["*(broad*.65+edge*.3+sheen*1.3)", "*(broad*.65+edge*.3+sheen*1.3)*(1.+audioPunch*.35)*(1.+surge*.35)"],
    ["color+=gold*flakes*vignette*goldFlakes;", "color+=gold*flakes*vignette*goldFlakes*(1.+audioHigh*1.6);"],
    [
      "uniform float clock;",
      `uniform float clock;uniform float pxRatio;uniform float cursorOn;uniform vec3 triWave[3];uniform float triWaveStrength[3];uniform float triWaveLine[3];${zw}`,
    ],
    [
      "gl_FragColor=vec4(color,1.);}",
      `{const float H=${wu.toFixed(1)}*.8660254;vec2 cp=gl_FragCoord.xy/pxRatio;vec3 sw=triWave[${Ma}];bool gap=false;if(sw.z>=0.&&cursorOn>0.){vec3 cur=vec3(pointer*resolution/pxRatio,cursorOn);vec2 est=cursorField(cp,cur,1.);vec2 warp=vec2(0.);gap=true;for(int j=0;j<8;j++){vec2 c=cursorCandidate(cp,est,j);vec3 k0=floor(vec3(c.y,dot(c,vec2(.8660254,.5)),dot(c,vec2(-.8660254,.5)))/H);vec2 cell0=vec2(2.*k0.y+(k0.x-k0.y-k0.z),k0.z);vec2 c0;c0.y=H*(k0.x+.5);c0.x=.5*((H*(k0.y+.5)-.5*c0.y)+(.5*c0.y-H*(k0.z+.5)))/.8660254;float lag0=sw.z*${bc.toFixed(1)}-length(c0-sw.xy)+(hash21(cell0)-.5)*${(wu * 2).toFixed(1)};float inner=clamp((sw.z*${bc.toFixed(1)}-length(c0-sw.xy))/${tf.toFixed(1)},0.,1.);vec2 d=lag0>0.?cursorField(c0,cur,(1.-inner)*(1.-inner)*(1.-inner)):vec2(0.);vec2 b=cp-d;if(floor(vec3(b.y,dot(b,vec2(.8660254,.5)),dot(b,vec2(-.8660254,.5)))/H)==k0){warp=d;gap=false;break;}}cp-=warp;}vec3 k=vec3(cp.y,dot(cp,vec2(.8660254,.5)),dot(cp,vec2(-.8660254,.5)))/H;vec3 ki=floor(k);vec2 cell=vec2(2.*ki.y+(ki.x-ki.y-ki.z),ki.z);vec2 cc;cc.y=H*(ki.x+.5);cc.x=.5*((H*(ki.y+.5)-.5*cc.y)+(.5*cc.y-H*(ki.z+.5)))/.8660254;vec3 kd=abs(fract(k)-.5);float grid=1.-smoothstep(0.,1.1,(.5-max(kd.x,max(kd.y,kd.z)))*H*pxRatio);vec3 kf=k-ki;vec3 kc=vec3(cc.y,dot(cc,vec2(.8660254,.5)),dot(cc,vec2(-.8660254,.5)))/H-ki;vec3 lines=vec3(0.);vec3 faces=vec3(0.);vec3 popLines=vec3(0.);vec3 popFaces=vec3(0.);for(int i=0;i<3;i++){vec3 w=triWave[i];if(w.z>=0.){float strength=abs(triWaveStrength[i]);float d=length(cc-w.xy);if(triWaveStrength[i]<0.){vec2 view=resolution/pxRatio;d=length(max(w.xy,view-w.xy))-d;}float lag=w.z*${bc.toFixed(1)}-d+(hash21(cell)-.5)*${(wu * 2).toFixed(1)};if(lag>0.){float front=1.-smoothstep(0.,${(wu * 0.8).toFixed(1)},lag);float trail=1.-smoothstep(0.,${tf.toFixed(1)},lag);float t=lag/${tf.toFixed(1)}*.9+hash21(cell+3.1)*${wH.toFixed(3)}+float(i)*.37;vec3 hue=mix(vec3(1.),.5+.5*cos(6.2832*(t+vec3(0.,.33,.67))),${xH.toFixed(3)});vec3 lineTerm=strength*triWaveLine[i]*(front*.5+trail*${SH.toFixed(3)}*hue);vec3 faceTerm=strength*trail*hue;if(i==${Ma}){if(gap)continue;float q=clamp((lag-${(cE * 0.35).toFixed(1)}*hash21(cell+7.3))/${(cE * 0.65).toFixed(1)},0.,1.);if(q>0.){float s=(1.-pow(1.-q,3.))*(1.-(1.-q)*.8*(.5+.5*sin(clock*(2.5+2.5*hash21(cell+1.9))+6.2832*hash21(cell+8.3))));vec3 ff=kc+(kf-kc)/max(s,.001);if(!any(lessThan(ff,vec3(0.)))&&!any(greaterThan(ff,vec3(1.)))){vec3 e=min(ff,1.-ff);float g=1.-smoothstep(0.,1.1,min(e.x,min(e.y,e.z))*H*s*pxRatio);float tw=1.-(1.-q)*(.5+.5*sin(clock*(5.+4.*hash21(cell+3.7))+6.2832*hash21(cell+5.9)));popLines+=g*tw*lineTerm;popFaces+=(1.-g)*tw*faceTerm;}}}else{lines+=lineTerm;faces+=faceTerm;}}}}color+=grid*min(lines,vec3(1.))*.45+(1.-grid)*min(faces,vec3(1.))*${dE.toFixed(3)}+min(popLines,vec3(1.))*.45+min(popFaces,vec3(1.))*${dE.toFixed(3)};}gl_FragColor=vec4(color,1.);}`,
    ],
    ["vec3 gold=mix(vec3(.34,.12,.018),vec3(1.,.68,.19),", "vec3 gold=mix(vec3(.15,.155,.165),vec3(.93,.95,.98),"],
    ["void main(){vec2 uv=vUv;", "uniform float bleed;void main(){vec2 uv=vUv;"],
    [
      "gl_FragColor=vec4(color,1.);",
      "if(bleed>.001){float footFall=exp(-uv.y*1.8);float footCatch=pow(max(dot(reflected,normalize(vec3(0.,-.55,.84))),0.),2.5);color+=vec3(.88,.91,.96)*bleed*(footCatch*footFall*.42+exp(-uv.y*6.)*.05);}gl_FragColor=vec4(color,1.);",
    ],
    [
      "color=mix(vec3(.005),color*1.05,smoothstep(0.,1.,reveal));",
      `float sweep=uv.x*.6+(1.-uv.y)*.4;color=mix(vec3(.005),color*${(1.05 * yH).toFixed(4)},smoothstep(sweep-.35,sweep+.05,reveal*1.4-.05));`,
    ],
    ["uniform float surgePhase;", "uniform float surgePhase;uniform float zoom;"],
    ["float heightAt(vec2 p){", "float heightAt(vec2 p){p/=zoom;"],
    ["vec2 hand=(pointer-.5)*vec2(resolution.x/resolution.y,1.)*2.;", "vec2 hand=(pointer-.5)*vec2(resolution.x/resolution.y,1.)*2./zoom;"],
    ["vec2 flakeP=p+n.xy*.105;", "vec2 flakeP=p/zoom+n.xy*.105;"],
    ["gl_FragColor=vec4(color,1.);", "gl_FragColor=vec4(color,1.-clamp(flakes*goldFlakes*40.,0.,1.));"],
  ].reduce((s, [e, t]) => MH(s, e, t), pH),
  EH =
    "precision highp float;varying vec2 vUv;uniform sampler2D sceneTexture;uniform vec2 resolution;uniform vec2 pointer;uniform float interaction;uniform float time;uniform float reveal;float sceneLuma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}void main(){vec2 uv=vUv;vec2 px=1./resolution;float aspect=resolution.x/resolution.y;vec2 cursorDelta=(uv-pointer)*vec2(aspect,1.);float cursorRadius=length(cursorDelta);float cursorField=exp(-cursorRadius*cursorRadius*34.);vec2 cursorDirection=normalize(cursorDelta+vec2(.0001));float refraction=cursorField*(.00022+interaction*.00135)*reveal;uv+=cursorDirection/vec2(aspect,1.)*refraction;vec2 fromCenter=uv-.5;float edge=smoothstep(.08,.72,length(fromCenter));vec2 direction=normalize(fromCenter+vec2(.0001));float split=(.28+edge*.72+cursorField*(.62+interaction*2.15))*1.15*reveal;vec3 base;base.r=texture2D(sceneTexture,uv+direction*px*split).r;base.g=texture2D(sceneTexture,uv).g;base.b=texture2D(sceneTexture,uv-direction*px*split).b;vec3 glow=vec3(0.);vec2 spread=px*vec2(4.5,4.5);glow+=texture2D(sceneTexture,uv+vec2(spread.x,0.)).rgb;glow+=texture2D(sceneTexture,uv-vec2(spread.x,0.)).rgb;glow+=texture2D(sceneTexture,uv+vec2(0.,spread.y)).rgb;glow+=texture2D(sceneTexture,uv-vec2(0.,spread.y)).rgb;glow+=texture2D(sceneTexture,uv+spread).rgb;glow+=texture2D(sceneTexture,uv-spread).rgb;glow/=6.;float threshold=smoothstep(.48,.92,sceneLuma(glow));base+=glow*threshold*.105*(1.+cursorField*(.55+interaction*1.2))*reveal;float vignette=1.-smoothstep(.42,.98,length(fromCenter*vec2(.86,1.)));base*=1.025;base=pow(max(base,vec3(0.)),vec3(.88))*1.045;float grain=hash21(gl_FragCoord.xy+fract(time)*173.);base+=(grain-.5)*(.010+.006*edge);float scan=sin(gl_FragCoord.y*1.42+time*.32)*.0025;base+=scan;gl_FragColor=vec4(base,1.);}",
  tl = "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",
  TH = new URLSearchParams(window.location.search).get("post") === "1",
  AH = 3e3,
  RH = 900,
  CH = 2600,
  PH = 0.05,
  fE = 3,
  pE = 3,
  LH = 0.009,
  IH = 6,
  mE = 1400,
  sb = 3.2,
  kH = 5;
// bundle `DH` (L42830)
function DH(s) {
  const e = new s.Vector2(0.5, 0.5),
    t = { x: 0.5, y: 0.5 },
    n = {
      time: { value: 0 },
      pointer: { value: e },
      resolution: { value: new s.Vector2(window.innerWidth, window.innerHeight) },
      reveal: { value: 0 },
      goldFlakes: { value: 1 },
      flakesIn: { value: 0 },
      audioLevel: { value: 0 },
      audioPunch: { value: 0 },
      audioHigh: { value: 0 },
      audioRingAge: { value: [-1, -1, -1] },
      audioRingStrength: { value: [0, 0, 0] },
      audioRingOrigin: { value: [new s.Vector2(), new s.Vector2(), new s.Vector2()] },
      audioRingRadius: { value: [0, 0, 0] },
      clock: { value: 0 },
      pxRatio: { value: 1 },
      triWave: { value: [new s.Vector3(0, 0, -1), new s.Vector3(0, 0, -1), new s.Vector3(0, 0, -1)] },
      triWaveStrength: { value: [0, 0, 0] },
      triWaveLine: { value: [1, 1, 1] },
      cursorOn: { value: 0 },
      surge: { value: 0 },
      surgePhase: { value: 0 },
      zoom: { value: 1 },
      rays: { value: 1 },
      bleed: { value: 0 },
      envTurn: { value: 0 },
    },
    i = {
      sceneTexture: { value: null },
      resolution: { value: new s.Vector2(window.innerWidth, window.innerHeight) },
      pointer: { value: e },
      interaction: { value: 0 },
      time: { value: 0 },
      reveal: { value: 0 },
    };
  let r = performance.now();
  const o = {
      level: 0,
      bassFast: 0,
      bassSlow: 0,
      high: 0,
      raw: null,
      peaks: { level: 0.1, bass: 0.1, high: 0.1 },
      wasHit: !1,
      sinceRing: 1,
    },
    a = 3.2;
  let l = 0,
    c = mH,
    u = !1,
    h = 0,
    d = () => !1,
    f = 0,
    p = null,
    m = 0,
    g = 1;
  const v = { rays: 1, goldFlakes: 1 };
  let _ = !1,
    x = null,
    b = null,
    S = 0;
  const T = 0.25;
  let E = r,
    w = window.scrollY,
    A = 0,
    R = !1,
    L = !1,
    I = !1,
    O = w,
    k = 0,
    G = O,
    j = O,
    W = O,
    ee = 0,
    X = window.scrollY;
  const U = (fe) => Math.sign(fe) * mE * (1 - Math.exp(-Math.abs(fe) / mE)),
    oe = () => {
      (R || ((O = w + A), (k = 0), (G = O), (j = O), (X = w)), (R = !0), (_ = !0), (L = !0), (I = !1), (W = G), (ee = 0));
    };
  let ve = null,
    me = null;
  const qe = (fe) => {
      ((t.x = fe.clientX / window.innerWidth), (t.y = 1 - fe.clientY / window.innerHeight));
    },
    Ve = () => {
      t.x = t.y = 0.5;
    };
  (window.addEventListener(
    "pointerdown",
    (fe) => {
      fe.pointerType !== "touch" || ve !== null || fe.target.closest("a,button") || ((ve = fe.pointerId), qe(fe));
    },
    { passive: !0 },
  ),
    window.addEventListener(
      "pointermove",
      (fe) => {
        (fe.pointerType !== "touch" && (me = { x: fe.clientX, y: window.innerHeight - fe.clientY }),
          !(fe.pointerType === "touch" && fe.pointerId !== ve) && qe(fe));
      },
      { passive: !0 },
    ));
  const nt = (fe) => {
    fe.pointerId === ve && ((ve = null), Ve());
  };
  (window.addEventListener("pointerup", nt, { passive: !0 }),
    window.addEventListener("pointercancel", nt, { passive: !0 }),
    document.documentElement.addEventListener("pointerleave", () => {
      ((me = null), ve === null && Ve());
    }));
  const Q = [1, 1],
    he = (fe, ge, Oe, ue = 1, q = 1) => {
      document.documentElement.classList.contains("reduce-motion") ||
        ((Q[fe] = q), n.triWave.value[fe].set(ge.x, ge.y, 0), (n.triWaveStrength.value[fe] = Oe), (n.triWaveLine.value[fe] = ue));
    };
  let we = 0;
  return (
    (d = () => performance.now() < we),
    document.addEventListener("awk:background-wave-hold", (fe) => {
      var ge;
      we = Math.max(we, performance.now() + (((ge = fe.detail) == null ? void 0 : ge.seconds) ?? 1) * 1e3);
    }),
    document.addEventListener("awk:background-wave", (fe) => {
      const { x: ge = 0.5, y: Oe = 0.5, reverse: ue = !1, orb: q = !1, line: $, speed: J } = fe.detail ?? {};
      if (!q && d()) return;
      const F = n.triWave.value.slice(0, Ma);
      let ae = F.findIndex((Te) => Te.z < 0);
      (ae < 0 && (ae = F[0].z >= F[1].z ? 0 : 1),
        he(ae, { x: ge * window.innerWidth, y: (1 - Oe) * window.innerHeight }, ue ? -1 : 1, $ ?? (q ? gH : 1), J ? J / bc : 1),
        (c = uE()));
    }),
    {
      uniforms: { background: n, post: i },
      tilt(fe, ge) {
        me || ve !== null || ((t.x = 0.5 + fe * 0.35), (t.y = 0.5 - ge * 0.35));
      },
      holdScroll() {
        oe();
      },
      releaseScroll() {
        I = !0;
      },
      rebaseScroll() {
        (oe(), (I = !0));
      },
      setAudio(fe) {
        o.raw = fe;
      },
      setZoom(fe) {
        g = fe;
      },
      scrubWave(fe, ge) {
        const Oe = n.triWave.value[Ma];
        if (fe <= 0 || fe >= 1 || document.documentElement.classList.contains("reduce-motion")) return ((Oe.z = -1), fe >= 1 ? 1 / 0 : 0);
        const ue = Math.hypot(Math.max(ge.x, window.innerWidth - ge.x), Math.max(ge.y, window.innerHeight - ge.y)) + tf + wu * 2;
        return (
          Oe.set(ge.x, window.innerHeight - ge.y, (fe * ue) / bc),
          (n.triWaveStrength.value[Ma] = 1),
          (n.triWaveLine.value[Ma] = 1),
          fe * ue
        );
      },
      setScrollLight(fe, ge) {
        ((v.rays = fe), (v.goldFlakes = ge));
      },
      setTone(fe) {
        x = fe;
      },
      stir(fe = 1) {
        S = Math.max(S, Math.min(1, fe));
      },
      setRippleOrigin(fe) {
        (fe && fe.x, fe && fe.y, fe && fe.radius);
      },
      restartReveal() {
        r = performance.now();
      },
      setSize(fe, ge) {
        (n.resolution.value.set(fe, ge), (n.pxRatio.value = fe / Math.max(1, window.innerWidth)), i.resolution.value.set(fe, ge));
      },
      update(fe = performance.now()) {
        const ge = Math.min(Math.max((fe - E) / 1e3, 0), PH);
        E = fe;
        const Oe = (Z, de, Ce, Ae) => Z + (de - Z) * (1 - Math.exp(-ge * (de > Z ? Ce : Ae))),
          ue = o.raw,
          q = { level: 0, bass: 0, high: 0 };
        if (ue)
          for (const Z of ["level", "bass", "high"])
            ((o.peaks[Z] = Math.max(ue[Z], o.peaks[Z] - ge * 0.05, 0.06)), (q[Z] = Math.min(1, ue[Z] / o.peaks[Z])));
        const $ = ue ? ue.gain : 0;
        m += ($ - m) * (1 - Math.exp(-ge * 2));
        const J = (Z, de, Ce) => {
          const Ae = Math.min(1, Math.max(0, (Z - de) / (Ce - de)));
          return Ae * Ae * (3 - 2 * Ae);
        };
        ((o.level = Oe(o.level, J(q.level, 0.68, 1) * $, 6, 1.5)),
          (o.bassFast = Oe(o.bassFast, q.bass * $, 18, 6)),
          (o.bassSlow = Oe(o.bassSlow, q.bass * $, 1.2, 1.2)),
          (o.high = Oe(o.high, J(q.high, 0.5, 1) * $, 14, 4)));
        const F = Math.min(1, Math.max(0, (o.bassFast - o.bassSlow * 1.02) * 4)),
          ae = x !== null && b !== null && ge > 0 ? Math.abs(x - b) / ge : 0;
        ((b = x), (S *= Math.exp(-ge * 1.1)));
        const Te = Math.max(ue ? Math.min(1, ae * 2.5) : 0, S);
        ((n.surge.value = Oe(n.surge.value, Te, 8, 1.2)), (n.zoom.value = Oe(n.zoom.value, g, fE, fE)));
        let Ie = !0;
        for (const Z of ["rays", "goldFlakes"]) {
          const de = n[Z];
          ((de.value = _ ? Oe(de.value, v[Z], pE, pE) : v[Z]), Math.abs(de.value - v[Z]) > 0.002 && (Ie = !1));
        }
        (_ && Ie && !L && (_ = !1),
          (n.surgePhase.value += ge * n.surge.value * 1),
          (n.audioLevel.value = o.level),
          (n.audioPunch.value = F),
          (n.audioHigh.value = o.high));
        const ze = n.audioRingAge.value;
        n.audioRingStrength.value;
        for (let Z = 0; Z < 3; Z++) (ze[Z] >= 0 && (ze[Z] += ge), ze[Z] > a && (ze[Z] = -1));
        o.sinceRing += ge;
        const ut = F > 0.3;
        ((o.wasHit = ut), (l += ge));
        const Y = Math.hypot(window.innerWidth, window.innerHeight) + tf + wu * 2;
        if (
          (n.triWave.value.slice(0, Ma).forEach((Z, de) => {
            (Z.z >= 0 && (Z.z += ge * Q[de]), Z.z * bc > Y && (Z.z = -1));
          }),
          (c -= ge),
          (h -= ge),
          h <= 0 && ((h = _H), (u = bH())),
          !u || d())
        )
          c = Math.max(c, vH);
        else if (c <= 0) {
          c = uE();
          const Z = n.triWave.value.slice(0, Ma).findIndex((de) => de.z < 0);
          Z >= 0 && he(Z, me ?? { x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight }, 0.7 + Math.random() * 0.3);
        }
        const ct = Math.hypot(t.x - e.x, t.y - e.y);
        ((i.interaction.value += (Math.min(1, ct * 9) - i.interaction.value) * (1 - Math.exp(-ge * 7))),
          (n.cursorOn.value += ((me ? 1 : 0) - n.cursorOn.value) * (1 - Math.exp(-ge * 4))));
        const Xe = 1 - Math.exp(-ge * 3.2);
        if (((e.x += (t.x - e.x) * Xe), (e.y += (t.y - e.y) * Xe), R)) {
          const Z = window.scrollY - X;
          ((X = window.scrollY),
            L ? ((ee += Z), (G = W + U(ee))) : (G += Z),
            I && ((L = !1), (I = !1)),
            (j += (G - j) * (1 - Math.exp(-ge * kH))));
          const de = sb * sb * (j - O) - 2 * sb * k;
          ((k += de * ge),
            (O += k * ge),
            !L && Math.abs(G - O) < 0.5 && Math.abs(j - G) < 0.5 && Math.abs(k) < 1 && ((R = !1), (w = window.scrollY), (A = O - w)));
        } else ((w += (window.scrollY - w) * (1 - Math.exp(-ge * IH))), (O = w + A));
        const z = Math.min(1, (fe - r) / AH),
          P = z < 0.5 ? 4 * z ** 3 : 1 - Math.pow(-2 * z + 2, 3) / 2;
        p === null && (p = O);
        const ne = 1 - (1 - T) * m;
        ((f += (O - p) * LH * ne),
          (p = O),
          (n.time.value = l + f),
          (n.clock.value = l),
          (n.reveal.value = P),
          (n.flakesIn.value = Math.min(1, Math.max(0, (fe - r - RH) / CH))),
          (i.time.value = l),
          (i.reveal.value = P));
      },
    }
  );
}

export {
  bc as WAVE_SPEED,
  eg as BACKGROUND_SHADER_PATCHES,
  EH as POST_FRAGMENT,
  tl as FULLSCREEN_VERTEX,
  TH as POST_DEBUG,
  DH as createShaderBackground,
};
