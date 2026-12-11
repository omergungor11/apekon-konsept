/**
 * chrome/sheet — lI: triangle-grid sheet opener (menu overlay, panels)
 * Unit: header-frame · Port of reference/assets/script.pretty.js L54343–54667.
 */
/* eslint-disable */
// @ts-nocheck
const DEFAULT_LINE = "191, 191, 191"; // bundle `DX`

/** bundle `FX` — hash noise */
const noise = (x, y) => {
  let t = (x * 123.34) % 1;
  let n = (y * 456.21) % 1;
  if (t < 0) t += 1;
  if (n < 0) n += 1;
  const k = t * (t + 45.32) + n * (n + 45.32);
  t += k;
  n += k;
  const r = (t * n) % 1;
  return r < 0 ? r + 1 : r;
};
/** bundle `uu` — smoothstep */
const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const ALPHA_STEPS = 16; // bundle `wa`
/** bundle `OX` */
const easeInOutQuart = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
/** bundle `NX` */
const easeOutQuint = (t) => 1 - (1 - t) ** 5;

/** bundle `lI` (L54360) */
export function createSheet(
  element,
  {
    color = "#121212",
    line = DEFAULT_LINE,
    openSeconds = 1.2,
    closeSeconds = 0.6,
    reveal = null,
    side = 30,
    screenGrid = false,
    answer = false,
  }: any = {},
) {
  const sideLen = side; // `c`
  const rowH = sideLen * 0.8660254; // `u`
  const getColor = () => (typeof color == "function" ? color() : color); // `h`
  const canvas = document.createElement("canvas"); // `d`
  canvas.className = "triangle-cover";
  canvas.setAttribute("aria-hidden", "true");
  element.prepend(canvas);
  const ctx = canvas.getContext("2d"); // `f`
  let tris = []; // `p`
  let width = 0; // `m`
  let height = 0; // `g`
  let progress = 0; // `v`
  let from = 0; // `_`
  let to = 0; // `x`
  let startTime = 0; // `b`
  let duration = 1; // `S`
  let raf = 0; // `T`
  let origin = null; // `E`
  const fillBuckets = Array.from({ length: ALPHA_STEPS + 1 }, () => []); // `w`
  const strokeBuckets = Array.from({ length: ALPHA_STEPS + 1 }, () => []); // `A`
  let clipRect = null; // `R`
  let fill = typeof color == "string" ? color : "#121212"; // `L`
  let sweepLine = null; // `I`
  let sweepReveal = null; // `O`
  let scrubKey = null; // `k`
  let scrubSource = null; // `G`
  let scrubbing = false; // `j`
  let sourceCanvas = null; // `W`

  const isCanvas = (v) => v instanceof HTMLCanvasElement; // `ee`
  /** `X` */
  const resolveColor = () => {
    const c = getColor();
    sourceCanvas = isCanvas(c) ? c : null;
    if (sourceCanvas) sourceCanvas.style.visibility = "hidden";
    return sourceCanvas ? null : c;
  };
  /** `U` */
  const showSource = () => {
    if (!sourceCanvas || progress < 1 || sweepLine) return;
    ctx.clearRect(0, 0, width, height);
    sourceCanvas.style.visibility = "";
  };
  /** `oe` */
  const revealBounds = (box) => {
    const r = reveal.getBoundingClientRect();
    const out = { left: r.left - box.left - sideLen, top: r.top - box.top - sideLen, right: r.right - box.left + sideLen, bottom: r.bottom - box.top + sideLen };
    const prev = reveal.previousElementSibling?.getBoundingClientRect();
    const next = reveal.nextElementSibling?.getBoundingClientRect();
    if (prev?.height) out.top = Math.max(out.top, Math.min(r.top, prev.bottom) - box.top);
    if (next?.height) out.bottom = Math.min(out.bottom, Math.max(r.bottom, next.top) - box.top);
    return out;
  };
  /** `ve` — layout the grid */
  const layout = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth || element.clientWidth || window.innerWidth;
    height = canvas.clientHeight || element.clientHeight || window.innerHeight;
    const pw = Math.round(width * dpr);
    const ph = Math.round(height * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const box = canvas.clientWidth ? canvas.getBoundingClientRect() : element.getBoundingClientRect();
    const o = origin ? ("fx" in origin ? { x: origin.fx * width, y: origin.fy * height } : { x: origin.x - box.left, y: origin.y - box.top }) : { x: width, y: 0 };
    const far = Math.max(Math.hypot(o.x, o.y), Math.hypot(width - o.x, o.y), Math.hypot(o.x, height - o.y), Math.hypot(width - o.x, height - o.y));
    if (reveal) clipRect = revealBounds(box);
    tris = [];
    const add = (corners) => {
      const cx = (corners[0][0] + corners[1][0] + corners[2][0]) / 3;
      const cy = (corners[0][1] + corners[1][1] + corners[2][1]) / 3;
      const n = (Math.hypot(cx - o.x, cy - o.y) / far) * 0.82 + noise(cx * 0.013, cy * 0.017) * 0.18;
      const over = !clipRect || (cx > clipRect.left && cx < clipRect.right && cy > clipRect.top && cy < clipRect.bottom);
      tris.push({ corners, n, over });
    };
    if (screenGrid) {
      const r0 = Math.floor(box.top / rowH) - 1;
      const r1 = Math.ceil((box.top + height) / rowH);
      for (let row = r0; row <= r1; row++) {
        const top = row * rowH - box.top;
        const bottom = top + rowH;
        const c0 = Math.floor(box.left / sideLen + row / 2) - 2;
        const c1 = Math.ceil((box.left + width) / sideLen + row / 2) + 1;
        for (let col = c0; col <= c1; col++) {
          const x = (col - row / 2) * sideLen - box.left;
          add([[x - sideLen / 2, bottom], [x + sideLen / 2, bottom], [x, top]]);
          add([[x, top], [x + sideLen, top], [x + sideLen / 2, bottom]]);
        }
      }
      return;
    }
    const rows = Math.ceil(height / rowH) + 1;
    const cols = Math.ceil(width / sideLen) + 2;
    for (let row = 0; row < rows; row++) {
      const top = row * rowH;
      const bottom = top + rowH;
      const shift = row % 2 ? sideLen / 2 : 0;
      for (let col = -1; col < cols; col++) {
        const x = col * sideLen - shift;
        add([[x, bottom], [x + sideLen, bottom], [x + sideLen / 2, top]]);
        add([[x + sideLen / 2, top], [x + sideLen * 1.5, top], [x + sideLen, bottom]]);
      }
    }
  };
  /** `me` */
  const trace = (t) => {
    const [a, b, c] = t.corners;
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.lineTo(c[0], c[1]);
    ctx.closePath();
  };
  /** `qe` */
  const clipToReveal = () => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(clipRect.left, clipRect.top, clipRect.right - clipRect.left, clipRect.bottom - clipRect.top);
    ctx.clip();
  };
  /** `Ve` — draw with a reveal clip */
  const drawRevealed = (p) => {
    if (p >= 1.3) return;
    clipToReveal();
    ctx.beginPath();
    for (const t of tris) if (t.over && p < t.n) trace(t);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
    for (const t of tris) {
      if (p < t.n || p >= t.n + 0.24) continue;
      const fade = smooth(t.n + 0.08, t.n + 0.24, p);
      const edge = 1 - smooth(t.n, t.n + 0.06, p);
      if (t.over && fade < 1) {
        clipToReveal();
        ctx.beginPath();
        trace(t);
        ctx.globalAlpha = 1 - fade;
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.restore();
      }
      const a = (1 - fade) * 0.3 + edge * 0.5;
      if (a > 0.01) {
        ctx.beginPath();
        trace(t);
        ctx.strokeStyle = `rgba(${line}, ${a.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  };
  /** `nt` — sweep strokes */
  const drawSweep = (p) => {
    ctx.lineWidth = 1;
    for (const t of tris) {
      if (p < t.n || p >= t.n + 0.3) continue;
      const a = (1 - smooth(t.n, t.n + 0.3, p)) * 0.35 + (1 - smooth(t.n, t.n + 0.06, p)) * 0.55;
      if (a < 0.01) continue;
      ctx.beginPath();
      trace(t);
      ctx.strokeStyle = `rgba(${sweepLine}, ${a.toFixed(3)})`;
      ctx.stroke();
    }
  };
  /** `Q` — clip-path of the swept element */
  const sweepClip = (p) => {
    let d = "";
    const { dx, dy } = sweepReveal;
    for (const t of tris) {
      if (p < t.n + 0.03) continue;
      const [a, b, c] = t.corners;
      d += `M${(a[0] - dx).toFixed(1)} ${(a[1] - dy).toFixed(1)}L${(b[0] - dx).toFixed(1)} ${(b[1] - dy).toFixed(1)}L${(c[0] - dx).toFixed(1)} ${(c[1] - dy).toFixed(1)}Z`;
    }
    sweepReveal.el.style.clipPath = d ? `path("${d}")` : "polygon(0 0, 0 0, 0 0)";
  };
  /** `he` */
  const endSweepReveal = () => {
    if (!sweepReveal) return;
    const { el, done } = sweepReveal;
    sweepReveal = null;
    el.style.clipPath = "";
    el.style.opacity = "";
    done?.();
  };
  /** `we` — draw */
  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    if (sourceCanvas && sourceCanvas.width && sourceCanvas.height) {
      fill = ctx.createPattern(sourceCanvas, "no-repeat");
      fill.setTransform(new DOMMatrix().scale(width / sourceCanvas.width, height / sourceCanvas.height));
    }
    const p = scrubbing ? progress * 1.24 : (sweepLine || answer ? progress : easeInOutQuart(progress)) * 1.55 - 0.05;
    if (sweepLine) {
      drawSweep(p);
      if (sweepReveal) sweepClip(p);
      return;
    }
    if (reveal) {
      drawRevealed(p);
      return;
    }
    if (p >= 1.3) {
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, width, height);
      return;
    }
    ctx.beginPath();
    for (const t of tris) if (p >= t.n + 0.24) trace(t);
    ctx.fillStyle = fill;
    ctx.fill();
    fillBuckets.forEach((b) => {
      b.length = 0;
    });
    strokeBuckets.forEach((b) => {
      b.length = 0;
    });
    for (const t of tris) {
      if (p < t.n || p >= t.n + 0.24) continue;
      const fade = smooth(t.n + 0.08, t.n + 0.24, p);
      const edge = 1 - smooth(t.n, t.n + 0.06, p);
      const fi = Math.round(fade * ALPHA_STEPS);
      if (fi > 0) fillBuckets[fi].push(t);
      const si = Math.round(((1 - fade) * 0.3 + edge * 0.5) * ALPHA_STEPS);
      if (si > 0) strokeBuckets[si].push(t);
    }
    ctx.fillStyle = fill;
    for (let i = 1; i <= ALPHA_STEPS; i++)
      if (fillBuckets[i].length) {
        ctx.globalAlpha = i / ALPHA_STEPS;
        ctx.beginPath();
        for (const t of fillBuckets[i]) trace(t);
        ctx.fill();
      }
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1;
    for (let i = 1; i <= ALPHA_STEPS; i++)
      if (strokeBuckets[i].length) {
        ctx.strokeStyle = `rgba(${line}, ${(i / ALPHA_STEPS).toFixed(3)})`;
        ctx.beginPath();
        for (const t of strokeBuckets[i]) trace(t);
        ctx.stroke();
      }
  };
  /** `fe` — frame */
  const frame = (now) => {
    raf = 0;
    const k = Math.min(1, (now - startTime) / (duration * 1e3));
    progress = from + (to - from) * (answer ? easeOutQuint(k) : k);
    draw();
    if (k < 1) raf = requestAnimationFrame(frame);
    else if (sweepLine) {
      sweepLine = null;
      progress = 0;
      ctx.clearRect(0, 0, width, height);
      endSweepReveal();
    } else showSource();
  };
  /** `ge` */
  const go = (target, seconds) => {
    scrubbing = false;
    cancelAnimationFrame(raf);
    if (sourceCanvas) sourceCanvas.style.visibility = "hidden";
    if (document.documentElement.classList.contains("reduce-motion")) {
      progress = target;
      draw();
      showSource();
      return;
    }
    from = progress;
    to = target;
    startTime = performance.now();
    duration = Math.max(0.05, seconds * Math.abs(target - from));
    raf = requestAnimationFrame(frame);
  };
  /** `Oe` */
  const onResize = () => {
    if (!element.isConnected) {
      observer.disconnect();
      return;
    }
    layout();
    draw();
  };
  const observer = new ResizeObserver(onResize); // `ue`
  observer.observe(element);
  if (reveal) {
    observer.observe(reveal);
    if (reveal.parentElement && reveal.parentElement !== element) {
      observer.observe(reveal.parentElement);
      [...reveal.parentElement.children].forEach((child) => {
        if (child !== reveal) observer.observe(child);
      });
    }
  }
  return {
    openSeconds,
    closeSeconds,
    open(point) {
      origin = point || null;
      if (sweepLine) progress = 0;
      sweepLine = null;
      fill = resolveColor() ?? fill;
      layout();
      draw();
      go(1, openSeconds);
    },
    close() {
      if (!sweepLine) go(0, closeSeconds);
    },
    sweep(point, strokeColor, seconds = 1.1, revealEl = null) {
      scrubbing = false;
      if (progress > 0 || document.documentElement.classList.contains("reduce-motion")) {
        revealEl?.done?.();
        return;
      }
      endSweepReveal();
      origin = point || null;
      sweepLine = strokeColor;
      layout();
      if (revealEl) {
        const cbox = canvas.getBoundingClientRect();
        const ebox = revealEl.el.getBoundingClientRect();
        sweepReveal = { ...revealEl, dx: ebox.left - cbox.left, dy: ebox.top - cbox.top };
        sweepClip(-1);
        revealEl.el.style.opacity = "1";
      }
      from = 0;
      to = 1;
      startTime = performance.now();
      duration = seconds;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    },
    endSweep() {
      if (!sweepLine) return endSweepReveal();
      cancelAnimationFrame(raf);
      sweepLine = null;
      progress = 0;
      ctx.clearRect(0, 0, width, height);
      endSweepReveal();
    },
    refresh() {
      if (!reveal || !clipRect || !element.isConnected) return;
      const box = canvas.clientWidth ? canvas.getBoundingClientRect() : element.getBoundingClientRect();
      const next = revealBounds(box);
      if (["left", "top", "right", "bottom"].some((k) => Math.abs(next[k] - clipRect[k]) > 0.5)) {
        layout();
        draw();
      }
    },
    scrub(value, point, source = null) {
      scrubbing = true;
      cancelAnimationFrame(raf);
      sweepLine = null;
      const key = point ? JSON.stringify(point) : "";
      if (key !== scrubKey || source !== scrubSource || !tris.length) {
        scrubKey = key;
        scrubSource = source;
        origin = point || null;
        layout();
        if (source) {
          fill = ctx.createPattern(source, "no-repeat");
          fill.setTransform(new DOMMatrix().scale(width / source.width, height / source.height));
        } else fill = resolveColor() ?? fill;
      } else if (value === progress) return;
      progress = value;
      draw();
    },
    set(on, point) {
      scrubbing = false;
      cancelAnimationFrame(raf);
      if (point !== undefined) origin = point;
      sweepLine = null;
      fill = resolveColor() ?? fill;
      layout();
      progress = on ? 1 : 0;
      draw();
      showSource();
    },
  };
}
