// @ts-nocheck
/**
 * intro/loader — awkLoadingScreen.js: counter, WebGL2 loader canvas, AwkPreloader
 * Unit: loader-intro · Port of reference/assets/script.pretty.js L53693–54294.
 *
 * The black loading screen: the emblem goes from dark grey to white with the real load progress, the three-digit
 * counter rolls to it, and on leave the black screen itself breaks into triangles (WebGL2, a 2D canvas fallback)
 * while the intro (intro/intro.ts) flies the emblem to the page emblem.
 */
import { flushDeferredTasks } from "@/runtime/core/tasks";
import { CSS_EASE_OUT } from "@/runtime/core/ease";
import { LETTER_ROLL_MS, LETTER_ROLL_STAGGER_MS } from "@/runtime/chrome/letterRoll";
import { LENS_BEND_GLSL, LENS_EDGE_BLUR_GLSL, sceneSeconds } from "@/runtime/gl/lens";
import { TRIANGLE_REVEAL_GLSL } from "@/runtime/gl/triangleGrid";
import { isReducedMotion, clamp01 } from "@/runtime/sections/reveal";
import { playIntro } from "@/runtime/intro/intro";

/** bundle `mX` */
const smoothstep = (edge0, edge1, x) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
/** bundle `gX` */
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/** bundle `vX` */
const hash2 = (a, b) => {
  const t = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return t - Math.floor(t);
};
/** bundle `_1` — seconds one triangle takes to fade (2D wave / grid shader). */
const CELL_FADE = 0.22;
/** bundle `Im` — px/s the break front travels. */
const BREAK_SPEED = 910;
/** bundle `dg` */
const BREAK_HALF = 150;
/** bundle `_X` */
const WAVE_DELAY_FRACTION = 0.17 / 2.04;
/** bundle `bX` — triangle side in px. */
const CELL_SIZE = 30;
/** bundle `aI` — WAVE_LINE */
const WAVE_LINE = 0.2;
/** bundle `yX` */
const DIGIT_ROLL_MS = LETTER_ROLL_MS;
/** bundle `xX` */
const DIGIT_STAGGER_MS = LETTER_ROLL_STAGGER_MS;
/** bundle `wX` */
const DIGIT_EASE = CSS_EASE_OUT;
/** bundle `SA` */
const DIGIT_CATCH_UP = 2;

/** bundle `SX` — the rolling three-digit counter. Returns `set(progress 0..1)` with a `settled()` promise. */
function createCounter(screen) {
  const value = screen.querySelector(".loader__count-value");
  if (!value) return () => {};
  const line = (text, next) => {
      const el = document.createElement("span");
      el.className = next ? "loader__digit-line loader__digit-line--next" : "loader__digit-line";
      el.textContent = text;
      return el;
    },
    digits = [...value.textContent.trim().padStart(3, "0")].map((char) => {
      const mask = document.createElement("span");
      mask.className = "loader__digit";
      const track = document.createElement("span");
      track.className = "loader__digit-track";
      const shown = line(char, false),
        next = line(char, true);
      track.append(shown, next);
      mask.append(track);
      return { shown, next, track, char, wanted: char, rolling: null };
    });
  value.textContent = "";
  digits.forEach((d) => value.append(d.track.parentNode));
  const roll = (d, delay, catchUp = false) => {
      if (d.rolling || d.wanted === d.char) return;
      if (document.documentElement.classList.contains("reduce-motion") || !d.track.animate) {
        d.char = d.wanted;
        d.shown.textContent = d.char;
        return;
      }
      const to = d.wanted;
      d.next.textContent = to;
      const anim = d.track.animate([{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], {
        duration: DIGIT_ROLL_MS / (catchUp ? DIGIT_CATCH_UP : 1),
        delay,
        easing: DIGIT_EASE,
        fill: "forwards",
      });
      d.rolling = anim;
      anim.onfinish = () => {
        d.char = to;
        d.shown.textContent = to;
        anim.cancel();
        d.rolling = null;
        roll(d, 0, true);
      };
    },
    set = (progress) => {
      const text = String(Math.round(clamp01(progress) * 100)).padStart(3, "0");
      let n = 0;
      digits.forEach((d, i) => {
        if (d.wanted !== text[i]) {
          d.wanted = text[i];
          if (d.rolling) d.rolling.playbackRate = DIGIT_CATCH_UP;
          else roll(d, n++ * DIGIT_STAGGER_MS);
        }
      });
    };
  set.settled = () =>
    new Promise((resolve) => {
      const check = () => (digits.every((d) => !d.rolling && d.char === d.wanted) ? resolve() : requestAnimationFrame(check));
      check();
    });
  return set;
}

/** bundle `MX` */
function createCompletion() {
  let resolve;
  return {
    complete: new Promise((r) => {
      resolve = r;
    }),
    report: (progress) => {
      if (progress >= 0.999) resolve();
    },
  };
}

/** bundle `EX` */
const GRID_VERTEX = `#version 300 es
in vec2 a_pos;
in vec3 a_bary;
in vec2 a_cell; // leave (s), halo (0..1)
uniform vec2 u_size;
out vec3 v_bary;
out vec2 v_cell;
void main() {
    v_bary = a_bary;
    v_cell = a_cell;
    vec2 clip = a_pos / u_size * 2.0 - 1.0;
    gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`;
/** bundle `TX` */
const GRID_FRAGMENT = `#version 300 es
precision highp float;
in vec3 v_bary;
in vec2 v_cell;
uniform float u_time;
uniform float u_leaving;
uniform float u_dpr;
uniform float u_fade;
out vec4 color;
float edge(float widthPx) {
    float d = min(min(v_bary.x, v_bary.y), v_bary.z);
    float px = fwidth(d);
    return 1.0 - smoothstep((widthPx - 0.5) * px, (widthPx + 0.5) * px, d);
}
void main() {
    if (u_leaving < 0.5) {
        // The faint grid: half a pixel inside each triangle, so a shared edge reads as one line.
        float a = 0.13 * v_cell.y * edge(0.5 * u_dpr);
        color = vec4(vec3(0.75) * a, a);
        return;
    }
    float state = clamp((u_time - v_cell.x) / u_fade, 0.0, 1.0);
    if (state >= 1.0) discard;
    float fill = 1.0 - smoothstep(0.2, 1.0, state);
    // Its lines at their brightest about 0.15 of white (the line's 0.75 grey times WAVE_LINE): soft against the black it
    // leaves (at the background's waves' 0.48 they read as harsh outlines).
    float line = state > 0.0 ? ${WAVE_LINE.toFixed(2)} * sin(state * 3.14159265) * edge(u_dpr) : 0.0;
    color = vec4(vec3(0.75) * line, line + (1.0 - line) * fill);
}`;
/** bundle `MA` */
const QUAD_VERTEX = `#version 300 es
in vec2 a_quad;
out vec2 v_uv;
void main() {
    v_uv = a_quad * .5 + .5;
    gl_Position = vec4(a_quad, 0.0, 1.0);
}`;
/** bundle `AX` */
const LENS_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D u_image;
uniform float u_time;
in vec2 v_uv;
out vec4 color;
#define LENS_TEX(uv) texture(u_image, uv)
${LENS_BEND_GLSL}
${LENS_EDGE_BLUR_GLSL}
void main() {
    color = lensSample(v_uv, vec2(.5), 0.0, 0.0, u_time);
}`;
/** bundle `RX` */
const BREAK_FRAGMENT = `#version 300 es
precision highp float;
uniform float u_time;
uniform vec3 uWave;
out vec4 color;
${TRIANGLE_REVEAL_GLSL}
void main() {
    awkWarpRing(awkFront());
    if (awkGap) discard;
    vec2 cell, cc;
    float grid;
    float n = awkTriangle(cell, cc, grid);
    float a = awkFront();
    float q = awkLeaving(cell, n, a);
    float shrunk = q > 0.0 ? awkShrunk(awkLeavingSize(cell, q, u_time)) : -1.0;
    if (shrunk < 0.0) discard;
    float twinkle = awkTwinkle(cell, q, u_time);
    float lines = 0.0;
    if (uWave.z >= 0.0) {
        float lag = uWave.z - length(cc - uWave.xy) + (awkHash(cell) - 0.5) * 60.0;
        if (lag > 0.0) lines = shrunk * ((1.0 - smoothstep(0.0, 24.0, lag)) * 0.9 + (1.0 - smoothstep(0.0, 260.0, lag)) * 0.35);
    }
    lines *= twinkle;
    color = vec4(vec3(0.75) * lines, lines + (1.0 - lines) * twinkle);
}`;

/** bundle `CX` — the WebGL2 renderer of the loader canvas (null when WebGL2 or a shader is unavailable). */
function createGlCanvas(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  let released = false;
  const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      return shader;
    },
    link = (vertex, fragment) => {
      const program = gl.createProgram();
      gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      return program;
    };
  let gridProgram, lensProgram, breakProgram;
  try {
    gridProgram = link(GRID_VERTEX, GRID_FRAGMENT);
    lensProgram = link(QUAD_VERTEX, LENS_FRAGMENT);
    breakProgram = link(QUAD_VERTEX, BREAK_FRAGMENT);
  } catch (error) {
    console.warn("Loading screen: the WebGL2 shader failed.", error);
    return null;
  }
  const gridVao = gl.createVertexArray();
  gl.bindVertexArray(gridVao);
  gl.useProgram(gridProgram);
  const gridBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, gridBuffer);
  const STRIDE = 7;
  [
    ["a_pos", 2, 0],
    ["a_bary", 3, 2],
    ["a_cell", 2, 5],
  ].forEach(([name, size, offset]) => {
    const loc = gl.getAttribLocation(gridProgram, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, STRIDE * 4, offset * 4);
  });
  const [uSize, uTime, uLeaving, uDpr, uFade] = ["u_size", "u_time", "u_leaving", "u_dpr", "u_fade"].map((n) =>
    gl.getUniformLocation(gridProgram, n),
  );
  gl.uniform1f(uFade, CELL_FADE);
  const lensVao = gl.createVertexArray();
  gl.bindVertexArray(lensVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const lensQuad = gl.getAttribLocation(lensProgram, "a_quad");
  gl.enableVertexAttribArray(lensQuad);
  gl.vertexAttribPointer(lensQuad, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(lensProgram);
  gl.uniform1i(gl.getUniformLocation(lensProgram, "u_image"), 0);
  const lensTime = gl.getUniformLocation(lensProgram, "u_time"),
    texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const framebuffer = gl.createFramebuffer(),
    breakVao = gl.createVertexArray();
  gl.bindVertexArray(breakVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const breakQuad = gl.getAttribLocation(breakProgram, "a_quad");
  gl.enableVertexAttribArray(breakQuad);
  gl.vertexAttribPointer(breakQuad, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(
    ["uReveal", "uDpr", "uCentre", "uHalf", "uOrigin", "uFlip", "uCursor", "u_time", "uWave"].map((n) => [
      n,
      gl.getUniformLocation(breakProgram, n),
    ]),
  );
  let dpr = 1;
  gl.clearColor(0, 0, 0, 0);
  let vertexCount = 0;
  const render = (setUniforms, breaking = false) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (breaking) {
      gl.useProgram(breakProgram);
      gl.bindVertexArray(breakVao);
      setUniforms();
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } else {
      gl.useProgram(gridProgram);
      gl.bindVertexArray(gridVao);
      setUniforms();
      gl.drawArrays(gl.TRIANGLES, 0, vertexCount);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(lensProgram);
    gl.bindVertexArray(lensVao);
    gl.uniform1f(lensTime, sceneSeconds());
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  return {
    resize(width, height, ratio) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(gridProgram);
      gl.uniform2f(uSize, width, height);
      gl.uniform1f(uDpr, ratio);
      dpr = ratio;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    setCells(cells) {
      const data = new Float32Array(cells.length * 3 * STRIDE);
      let i = 0;
      for (const cell of cells)
        for (let v = 0; v < 3; v++) {
          data[i++] = cell.points[v * 2];
          data[i++] = cell.points[v * 2 + 1];
          data[i++] = v === 0 ? 1 : 0;
          data[i++] = v === 1 ? 1 : 0;
          data[i++] = v === 2 ? 1 : 0;
          data[i++] = cell.leave;
          data[i++] = cell.halo;
        }
      gl.bindBuffer(gl.ARRAY_BUFFER, gridBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      vertexCount = cells.length * 3;
    },
    draw() {
      render(() => gl.uniform1f(uLeaving, 0));
    },
    wave(_cells, time) {
      render(() => {
        gl.uniform1f(uLeaving, 1);
        gl.uniform1f(uTime, time);
      });
    },
    breakFrame({ time, centre, front, wave, cursor }) {
      render(() => {
        const reveal = 1.46 - (0.58 * front) / BREAK_HALF;
        gl.uniform1f(U.uReveal, (reveal + 0.05) / 1.55);
        gl.uniform1f(U.uDpr, dpr);
        gl.uniform2f(U.uCentre, centre.x, centre.y);
        gl.uniform2f(U.uHalf, BREAK_HALF, BREAK_HALF);
        gl.uniform2f(U.uOrigin, 0, 0);
        gl.uniform1f(U.uFlip, 1);
        gl.uniform3f(U.uCursor, cursor ? cursor.x : 0, cursor ? cursor.y : 0, cursor ? 1 : 0);
        gl.uniform1f(U.u_time, time);
        gl.uniform3f(U.uWave, centre.x, centre.y, wave);
      }, true);
    },
    canBreak: true,
    warmBreak() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.viewport(0, 0, 1, 1);
      gl.useProgram(breakProgram);
      gl.bindVertexArray(breakVao);
      gl.uniform1f(U.uReveal, 2);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    release() {
      if (released) return;
      released = true;
      canvas.style.visibility = "hidden";
      requestAnimationFrame(() => requestAnimationFrame(() => gl.getExtension("WEBGL_lose_context")?.loseContext()));
    },
  };
}

/** bundle `PX` — the 2D canvas fallback (no WebGL2): the wave clears cell by cell. */
function create2dCanvas(canvas) {
  const ctx = canvas.getContext("2d"),
    path = (p) => {
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      ctx.lineTo(p[2], p[3]);
      ctx.lineTo(p[4], p[5]);
      ctx.closePath();
    };
  let width = 0,
    height = 0;
  return {
    resize(w, h, ratio) {
      width = w;
      height = h;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    },
    setCells() {},
    draw(cells) {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      for (const cell of cells) {
        if (cell.halo <= 0) continue;
        path(cell.points);
        ctx.strokeStyle = `rgba(191, 191, 191, ${0.07 * cell.halo})`;
        ctx.stroke();
      }
    },
    wave(cells, time) {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      for (const cell of cells) {
        const state = clamp01((time - cell.leave) / CELL_FADE);
        if (state >= 1) continue;
        path(cell.cover);
        ctx.fillStyle = state > 0 ? `rgba(0, 0, 0, ${1 - smoothstep(0.2, 1, state)})` : "#000";
        ctx.fill();
        if (state > 0) {
          path(cell.points);
          ctx.strokeStyle = `rgba(191, 191, 191, ${WAVE_LINE * Math.sin(state * Math.PI)})`;
          ctx.stroke();
        }
      }
    },
  };
}

/** bundle `LX` — the loading screen: counter, canvas, the triangle break on exit. */
function createLoadingScreen(screen) {
  const canvas = screen.querySelector(".loader__canvas"),
    logo = screen.querySelector(".loading-screen__logo-container"),
    counter = createCounter(screen),
    { complete, report } = createCompletion(),
    surface = createGlCanvas(canvas) || create2dCanvas(canvas);
  let cells = [],
    lastLeave = 0,
    leaving = false,
    elapsed = 0,
    centre = null,
    reach = 0,
    waveSent = false,
    cursor = null;
  const onPointerMove = (e) => {
    if (e.pointerType === "mouse") cursor = { x: e.clientX, y: window.innerHeight - e.clientY };
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  let lastTime = 0,
    frame = 0;
  const layout = () => {
      const W = window.innerWidth,
        H = window.innerHeight;
      surface.resize(W, H, Math.min(2, window.devicePixelRatio || 1));
      const rect = logo.getBoundingClientRect(),
        haloRadius = Math.min(H * 0.46, W * (W < 768 ? 0.58 : 0.42)),
        side = CELL_SIZE,
        rowH = (side * Math.sqrt(3)) / 2,
        at = (col, row) => [(col * side) / 2, row * rowH],
        coverScale = 1 + 0.75 / (side / (2 * Math.sqrt(3))),
        cx = rect.left + rect.width / 2,
        cy = rect.top + rect.height / 2,
        far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
      cells = [];
      lastLeave = 0;
      for (let row = 0; row * rowH < H + rowH; row++)
        for (let col = -1; (col * side) / 2 < W + side; col++) {
          const points =
              (row + col) % 2 === 0
                ? [...at(col, row + 1), ...at(col + 1, row), ...at(col + 2, row + 1)]
                : [...at(col, row), ...at(col + 2, row), ...at(col + 1, row + 1)],
            mx = (points[0] + points[2] + points[4]) / 3,
            my = (points[1] + points[3] + points[5]) / 3,
            dist = Math.hypot(mx - cx, my - cy),
            leave = (dist / far) * 0.8 + hash2(row, col) * 0.12;
          lastLeave = Math.max(lastLeave, leave);
          cells.push({
            points,
            cover: points.map((p, i) => (i % 2 ? my : mx) + (p - (i % 2 ? my : mx)) * coverScale),
            halo: Math.max(0, 1 - dist / (haloRadius * 1.15)),
            leave,
          });
        }
      surface.setCells(cells);
    },
    tick = (now) => {
      frame = 0;
      if (!canvas.isConnected) {
        surface.release?.();
        return;
      }
      if (leaving) {
        elapsed += lastTime ? Math.min(now - lastTime, 1e3 / 20) / 1e3 : 0;
        lastTime = now;
        if (surface.canBreak) {
          const front = elapsed * BREAK_SPEED,
            waveAt = WAVE_DELAY_FRACTION * (reach / BREAK_SPEED);
          if (!waveSent && elapsed >= waveAt) {
            waveSent = true;
            document.dispatchEvent(
              new CustomEvent("awk:background-wave", {
                detail: {
                  x: centre.x / window.innerWidth,
                  y: 1 - centre.y / window.innerHeight,
                  orb: true,
                  line: 1,
                  speed: BREAK_SPEED,
                },
              }),
            );
          }
          const wave = elapsed >= waveAt ? (elapsed - waveAt) * BREAK_SPEED : -1;
          surface.breakFrame({ time: elapsed, centre, front, wave, cursor });
          if (front < reach) frame = requestAnimationFrame(tick);
          else {
            surface.release?.();
            window.removeEventListener("pointermove", onPointerMove);
          }
          return;
        }
        surface.wave(cells, elapsed);
        if (elapsed < lastLeave + CELL_FADE) frame = requestAnimationFrame(tick);
        else surface.release?.();
        return;
      }
    },
    schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
  layout();
  schedule();
  window.addEventListener("resize", () => {
    if (!leaving) {
      layout();
      schedule();
    }
  });
  return {
    minDuration: 1e3,
    progress(p) {
      counter(p);
      report(p);
    },
    settled: () => counter.settled?.() ?? Promise.resolve(),
    async finish() {
      await complete;
      if (!isReducedMotion()) {
        surface.warmBreak?.();
        await wait(200);
      }
    },
    exit() {
      if (isReducedMotion()) {
        surface.release?.();
        return;
      }
      screen.classList.add("is-leaving");
      screen.style.backgroundColor = "transparent";
      const rect = logo.getBoundingClientRect();
      centre = { x: rect.left + rect.width / 2, y: window.innerHeight - (rect.top + rect.height / 2) };
      reach =
        Math.hypot(Math.max(centre.x, window.innerWidth - centre.x), Math.max(centre.y, window.innerHeight - centre.y)) +
        BREAK_HALF * 2.2;
      leaving = true;
      schedule();
    },
  };
}

/**
 * @fileoverview Loading Screen Module for managing loading states and transitions
 * @copyright 2025 Apekon (apekon.com)
 * @author Andreas Zorpidis
 * @license MIT
 *
 * @example
 * // Initialize the preloader (with method chaining)
 * const preloader = AwkPreloader.getInstance().init();
 * or
 * const preloader = AwkPreloader.getInstance();
 * preloader.init();
 */
/** bundle `$r` / `hx` (L54180–54294) — used by: boot */
export class AwkPreloader {
  static #instance: AwkPreloader | null = null; // Go

  static getInstance(): AwkPreloader {
    if (!AwkPreloader.#instance) AwkPreloader.#instance = new AwkPreloader();
    return AwkPreloader.#instance;
  }

  constructor() {
    if (AwkPreloader.#instance) throw new Error("AwkPreloader is a singleton. Use AwkPreloader.getInstance() instead.");
    this.loadingScreen = document.getElementById("loading-screen");
    this.emblem = document.querySelector(".loading-screen__emblem");
    this.shown = 0;
    this.screen = this.loadingScreen ? createLoadingScreen(this.loadingScreen) : null;
    this.isThreeJSPage = false;
    AwkPreloader.#instance = this;
  }

  /** Eases the shown progress toward the target, never faster than `screen.minDuration` for 0 → 100. */
  paint = (now) => {
    this.paintFrame = 0;
    const dt = Math.max(0, now - this.paintedAt);
    this.paintedAt = now;
    const minDuration = this.screen?.minDuration || 0,
      cap = minDuration ? 100 * Math.min(1, Math.max(0, now - this.liveAt) / minDuration) : 100,
      goal = Math.min(this.target, cap);
    this.shown += (goal - this.shown) * (1 - Math.exp(-dt / 120));
    if (goal - this.shown < 0.3) this.shown = goal;
    const grey = Math.round(80 + this.shown * 1.75);
    this.emblem.querySelector("path").setAttribute("fill", `rgb(${grey}, ${grey}, ${grey})`);
    this.screen?.progress(this.shown / 100);
    if (this.shown >= 100) {
      this.resolveFull?.();
      return;
    }
    if (this.shown < this.target) this.paintFrame = requestAnimationFrame(this.paint);
  };

  init() {
    this.handleLoadEvent = () => {
      if (!this.isThreeJSPage) {
        this.setProgress(100);
        this.hide();
      }
    };
    // The original's module script always runs before `load`. Here the runtime is a dynamic import after hydration,
    // which can land after `load` has fired: then run the handler on the next task (after boot's initSceneLoading,
    // which runs synchronously right after init(), so isThreeJSPage is already known).
    if (document.readyState === "complete") setTimeout(this.handleLoadEvent, 0);
    else window.addEventListener("load", this.handleLoadEvent);
    this.safetyTimer = setTimeout(() => this.hide(), 12e3);
    return this;
  }

  destroy() {
    window.removeEventListener("load", this.handleLoadEvent);
    this.remove();
    AwkPreloader.#instance = null;
  }

  initThreeJSLoading(manager) {
    this.isThreeJSPage = true;
    manager.onLoad = () => this.hide();
    manager.onProgress = (url, loaded, total) => this.updateProgress(url, loaded, total);
    manager.onError = (url) => this.handleError(url);
  }

  setProgress(value) {
    if (!this.emblem) return;
    const target = Math.min(100, Math.max(this.target || 0, value));
    if (target === this.target) return;
    this.target = target;
    this.emblem.setAttribute("aria-valuenow", String(Math.round(target)));
    this.liveAt ??= performance.now();
    if (!this.paintFrame) {
      this.paintedAt = performance.now();
      this.paintFrame = requestAnimationFrame(this.paint);
    }
  }

  updateAssetBytes(event) {
    if (!event?.lengthComputable || !event.total) return;
    if (this.bytesBefore === undefined) {
      const entries = [...performance.getEntriesByType("navigation"), ...performance.getEntriesByType("resource")];
      this.bytesBefore = entries
        .filter((e) => !e.name.includes("hdr_map"))
        .reduce((sum, e) => sum + (e.encodedBodySize || e.transferSize || 0), 0);
    }
    this.setProgress((100 * (this.bytesBefore + event.loaded)) / (this.bytesBefore + event.total));
  }

  updateProgress(_url, loaded, total) {
    this.setProgress((loaded / total) * 100);
  }

  hide() {
    if (this.hiding) return;
    this.hiding = true;
    clearTimeout(this.safetyTimer);
    const full = new Promise((resolve) => {
      this.resolveFull = resolve;
    });
    if (this.shown >= 100) this.resolveFull();
    this.setProgress(100);
    full
      .then(() => (this.screen ? this.screen.settled() : null))
      .then(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
      .then(() => flushDeferredTasks())
      .then(() =>
        this.screen
          ? Promise.race([this.screen.finish(), new Promise((resolve) => setTimeout(resolve, 4e3))])
          : new Promise((resolve) => setTimeout(resolve, 200)),
      )
      .catch((error) => console.error("Loading screen ending failed:", error))
      .then(() => {
        if (this.loadingScreen) this.loadingScreen.style.pointerEvents = "none";
        document.body.classList.remove("loading");
        document.body.classList.add("loaded");
        this.screen?.exit();
        playIntro(this.loadingScreen).catch((error) => {
          console.error("Intro failed:", error);
          this.remove();
        });
      });
  }

  show() {
    if (!this.loadingScreen) return;
    this.loadingScreen.style.opacity = "1";
    this.loadingScreen.style.pointerEvents = "auto";
  }

  handleError(error) {
    console.error(`Error loading: ${error}`);
    if (this.loadingScreen) this.loadingScreen.textContent = "Failed to load assets. Please refresh the page.";
  }

  remove() {
    if (this.loadingScreen && this.loadingScreen.parentNode) this.loadingScreen.parentNode.removeChild(this.loadingScreen);
  }
}
