// @ts-nocheck
/**
 * gl/lens — lens bend/edge blur GLSL chunks + frozen clock (fP)
 * Unit: gl-scene · Port of reference/assets/script.pretty.js L40275–40340.
 * Client-only module (loaded through src/runtime/boot.ts).
 */
/** bundle `Uw` — the lens's base bend at the screen edges. */
export const LENS_BEND = 0.14;
/** bundle `S4` */
const LENS_BREATH = 0.25;
/** bundle `M4` */
const LENS_POINTER_SIDE = 0.6;
/** bundle `E4` */
const LENS_INTERACTION = 0.06;
/** bundle `T4` */
const LENS_SCROLL = 0.08;

/** bundle `kv` */
export const LENS_BEND_GLSL = `
float lensBend(vec2 uv, vec2 pointer, float interaction, float scroll, float time){
    vec2 fromCentre=uv-.5;
    // Strongest at the sides, a little at the top and bottom; none in the middle.
    float side=smoothstep(.12,.5,abs(fromCentre.x));
    float rim=max(side,smoothstep(.3,.5,abs(fromCentre.y))*.35);
    // The pointer's side bends further (its horizontal distance, in screen widths).
    float near=1.-smoothstep(0.,.55,abs(pointer.x-uv.x));
    float strength=${LENS_BEND.toFixed(3)}*(1.+${LENS_BREATH.toFixed(2)}*sin(time*.55))*(1.+${LENS_POINTER_SIDE.toFixed(2)}*near*side)
        +${LENS_INTERACTION.toFixed(3)}*interaction+${LENS_SCROLL.toFixed(3)}*scroll;
    // A soft wave running along the edges.
    float wave=.5+.5*sin(uv.y*8.+time*1.2+sin(uv.y*3.1-time*.7)*1.4);
    return strength*rim*rim*(.8+.4*wave);
}
`;

/** bundle `A4` */
const LENS_SPLIT = 0.18;
/** bundle `R4` */
const LENS_BLUR_RADIUS = 2.5;

/** bundle `Bw` */
export const LENS_EDGE_BLUR_GLSL = `
#ifdef LENS_EDGE_BLUR
uniform vec2 lensPx;
#endif
vec4 lensSample(vec2 uv, vec2 pointer, float interaction, float scroll, float time){
    vec2 fromCentre=uv-.5;
    float bend=lensBend(uv,pointer,interaction,scroll,time);
    vec2 toward=fromCentre*(1.-bend);
    vec2 split=fromCentre*bend*${LENS_SPLIT.toFixed(3)};
    vec4 red=LENS_TEX(.5+toward+split);
    vec4 whole=LENS_TEX(.5+toward);
    vec4 blue=LENS_TEX(.5+toward-split);
    float colour=max(max(red.r,max(red.g,red.b))-min(red.r,min(red.g,red.b)),
        max(max(whole.r,max(whole.g,whole.b))-min(whole.r,min(whole.g,whole.b)),
            max(blue.r,max(blue.g,blue.b))-min(blue.r,min(blue.g,blue.b))));
    vec4 parted=vec4(red.r,whole.g,blue.b,max(whole.a,max(red.a,blue.a)));
    float keep=smoothstep(.006,.03,colour);
#ifdef LENS_KEEP
    keep=max(keep,1.-min(whole.a,min(red.a,blue.a)));
#endif
    vec4 sampled=mix(parted,whole,keep);
#ifdef LENS_EDGE_BLUR
    // Blurred toward the sides, with the bend: six plain samples round it, blended in as the bend grows.
    float grown=bend/${LENS_BEND.toFixed(3)};
    float radius=grown*${LENS_BLUR_RADIUS.toFixed(2)};
    float blend=smoothstep(.05,.7,grown);
    if(blend>.001){
        vec2 o=lensPx*radius;
        vec2 at=.5+toward;
        vec4 blurred=(LENS_TEX(at+vec2(o.x,0.))+LENS_TEX(at-vec2(o.x,0.))
            +LENS_TEX(at+vec2(.5*o.x,.866*o.y))+LENS_TEX(at-vec2(.5*o.x,.866*o.y))
            +LENS_TEX(at+vec2(-.5*o.x,.866*o.y))+LENS_TEX(at-vec2(-.5*o.x,.866*o.y)))/6.;
        sampled=mix(sampled,(sampled+blurred*2.)/3.,blend);
    }
#endif
    return sampled;
}
`;

let frozenAt: number | null = null; // tE

/** bundle `fP` — seconds since page load; frozen while `html.reduce-motion` is on. */
export function sceneSeconds(): number {
  return document.documentElement.classList.contains("reduce-motion")
    ? (frozenAt ??= performance.now() / 1e3)
    : ((frozenAt = null), performance.now() / 1e3);
}
