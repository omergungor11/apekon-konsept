// @ts-nocheck
/**
 * visuals/product/canvasVisuals — the 2D-canvas visuals: "light" (a lit sphere, the head's fallback), "signals"
 * (Tamplo's live multichannel traces) and "manuscript" (WriterSpec's lines being read).
 * Port of reference/assets/script.pretty.js L46102–46430 and L46695–46710.
 */
/* eslint-disable */
import { VISUAL_DPR_CAP, WHITE_PAPER, hash1 } from "./lighting";

/** bundle `B9`: the sphere sprite's largest radius, px */
const SPHERE_MAX = 170;

/** bundle `z9`: a shaded sphere rendered per pixel into a cached sprite */
function drawSphere(s, e, t, n) {
  const i = e * 2;
  (!s.sphere || s.sphere.width !== i) &&
    ((s.sphere = document.createElement("canvas")),
    (s.sphere.width = s.sphere.height = i),
    (s.sphereCtx = s.sphere.getContext("2d")),
    (s.sphereImage = s.sphereCtx.createImageData(i, i)));
  const r = s.sphereImage.data;
  let o = t * 1.1,
    a = n * 1.1,
    l = 0.75;
  const c = Math.hypot(o, a, l);
  ((o /= c), (a /= c), (l /= c));
  let u = o,
    h = a,
    d = l + 1;
  const f = Math.hypot(u, h, d);
  ((u /= f), (h /= f), (d /= f));
  const p = 0.46,
    m = 1 / e;
  for (let g = 0; g < i; g++) {
    const v = (g + 0.5 - e) * m;
    for (let _ = 0; _ < i; _++) {
      const x = (_ + 0.5 - e) * m,
        b = x * x + v * v,
        S = (g * i + _) * 4;
      if (b >= 1) {
        r[S + 3] = 0;
        continue;
      }
      const T = Math.sqrt(1 - b),
        E = x * o + v * a + T * l,
        w = Math.max(0, (E + 0.12) / 1.12),
        A = Math.max(0, x * u + v * h + T * d),
        R = Math.pow(A, 90) * 1.6 + Math.pow(A, 14) * 0.12,
        L = 0.04 + 0.96 * Math.pow(1 - T, 5),
        I = 0.08 + 0.16 * Math.max(0, -v),
        O = 0.07 * Math.max(0, v),
        k = 1 - 0.55 * Math.max(0, (v - 0.55) / 0.45) * (1 - T);
      let G = (p * (w * 0.95 + 0.03 + O) + R * Math.max(0, Math.sign(E)) + L * I) * k;
      ((G = 1 - Math.exp(-G * 1.55)), (G = Math.pow(G, 1 / 2.2)));
      const j = Math.min(255, Math.round(G * 255));
      ((r[S] = r[S + 1] = r[S + 2] = j), (r[S + 3] = Math.round(Math.min(1, (1 - Math.sqrt(b)) * e * 1.2) * 255)));
    }
  }
  return (s.sphereCtx.putImageData(s.sphereImage, 0, 0), s.sphere);
}

/** bundle `H9`: the "light" visual */
function drawLight(s, e, t, n) {
  const i = Math.min(e, t) * 0.24,
    r = e * (n.banner ? 0.5 : 0.64),
    o = t * 0.44,
    a = o + i,
    l = n.lx,
    c = n.ly,
    u = s.createLinearGradient(0, 0, 0, t);
  (u.addColorStop(0, "#151515"),
    u.addColorStop(Math.min(0.95, a / t), "#0e0e0e"),
    u.addColorStop(1, "#050505"),
    (s.fillStyle = u),
    s.fillRect(0, 0, e, t));
  const h = s.createRadialGradient(r + l * i * 1.4, o + c * i, 0, r + l * i * 1.4, o + c * i, i * 3.2);
  (h.addColorStop(0, "rgba(250,250,250,0.09)"), h.addColorStop(1, "rgba(250,250,250,0)"), (s.fillStyle = h), s.fillRect(0, 0, e, t));
  const d = 0.5 + Math.max(0, 0.6 - Math.abs(c)),
    f = r - l * i * 0.9 * d;
  (s.save(), s.translate(f, a), s.scale(1 + Math.abs(l) * 0.6 * d, 0.18));
  const p = s.createRadialGradient(0, 0, 0, 0, 0, i * 1.3);
  (p.addColorStop(0, "rgba(0,0,0,0.6)"),
    p.addColorStop(0.5, "rgba(0,0,0,0.3)"),
    p.addColorStop(1, "rgba(0,0,0,0)"),
    (s.fillStyle = p),
    s.beginPath(),
    s.arc(0, 0, i * 1.3, 0, Math.PI * 2),
    s.fill(),
    s.restore(),
    s.save(),
    s.translate(r, a),
    s.scale(1, 0.12));
  const m = s.createRadialGradient(0, 0, 0, 0, 0, i * 0.55);
  (m.addColorStop(0, "rgba(0,0,0,0.85)"),
    m.addColorStop(1, "rgba(0,0,0,0)"),
    (s.fillStyle = m),
    s.beginPath(),
    s.arc(0, 0, i * 0.55, 0, Math.PI * 2),
    s.fill(),
    s.restore());
  const g = s.getTransform().a || 1,
    v = Math.max(24, Math.min(SPHERE_MAX, Math.round(i * g))),
    _ = drawSphere(n, v, l, c);
  ((s.imageSmoothingEnabled = !0), (s.imageSmoothingQuality = "high"), s.drawImage(_, r - i, o - i, i * 2, i * 2));
}

/** bundle `G9`: the light's direction, after the pointer or drifting */
function stepLight(s, e, t, n, i, r) {
  const o = Math.min(n, i) * 0.24,
    a = n * (s.banner ? 0.5 : 0.64),
    l = i * 0.44;
  let c, u;
  t
    ? ((c = Math.max(-1, Math.min(1, (t.x - a) / (o * 2.2)))), (u = Math.max(-1, Math.min(1, (t.y - l) / (o * 2.2)))))
    : ((c = Math.cos(e * 0.35) * 0.75), (u = -0.45 + Math.sin(e * 0.5) * 0.3));
  const h = 1 - Math.exp(-r * 5);
  ((s.lx = (s.lx ?? c) + (c - (s.lx ?? c)) * h), (s.ly = (s.ly ?? u) + (u - (s.ly ?? u)) * h));
}

/** bundle `db`, `Qh`, `$E`, `V9`: channels, sample rate (Hz), px per second, level window (samples) */
const CHANNELS = 9,
  RATE = 90,
  PX_PER_SECOND = 80,
  LEVEL_WINDOW = 36;

/** bundle `W9`: one channel's oscillators */
function createChannel(s) {
  const e = (t) => hash1(s * 17.31 + t);
  return {
    phases: [e(1), e(2), e(3), e(4)].map((t) => t * Math.PI * 2),
    rates: [0.8 + e(5) * 0.8, 4.5 + e(6) * 2, 8.5 + e(7) * 2.5, 18 + e(8) * 8],
    envelope: e(9),
    envelopeTarget: e(10),
    noise: 0,
    spike: [],
    spiked: !1,
    samples: [],
    level: 0,
  };
}

/** bundle `KE`: the channel's next sample (t: the pointer's focus on it) */
function sampleChannel(s, e, t) {
  const [n, i, r, o] = s.rates.map((c, u) => Math.sin(e * c * Math.PI * 2 + s.phases[u]));
  if (
    (Math.random() < 0.004 && (s.envelopeTarget = Math.random()),
    (s.envelope += (s.envelopeTarget - s.envelope) * 0.02),
    (s.noise = s.noise * 0.82 + (Math.random() * 2 - 1) * 0.18),
    !s.spike.length && Math.random() < 0.0012 * (1 + t * 2))
  ) {
    const c = Math.random() < 0.5 ? 1 : -1;
    ((s.spike = [0.6, 2.2, 1.1, -0.9, -0.5, -0.2].map((u) => u * c)), (s.spiked = !0));
  }
  const a = s.spike.length ? s.spike.shift() : 0;
  return (n * 0.32 + i * 0.14 + r * 0.42 * s.envelope + o * 0.07 + s.noise * 0.4) * (1 + t * 1.8) + a * (0.8 + t);
}

/** bundle `q9`: the "signals" visual */
function drawSignals(s, e, t, n, i, r, o) {
  const a = t * (n.banner ? 0.17 : 0.14),
    l = t * (n.banner ? 0.84 : 0.74),
    c = e * (n.banner ? 0.07 : 0.06),
    u = e * (n.banner ? 0.8 : 0.82),
    h = (l - a) / (CHANNELS - 1),
    d = PX_PER_SECOND / RATE,
    f = Math.ceil((u - c) / d) + 2;
  if (!n.channels) {
    ((n.channels = Array.from({ length: CHANNELS }, (A, R) => createChannel(R + 1))), (n.clock = 0), (n.pending = 0), (n.total = 0), (n.events = []));
    for (let A = 0; A < f; A++)
      ((n.clock += 1 / RATE),
        n.total++,
        n.channels.forEach((R) => {
          (R.samples.push(sampleChannel(R, n.clock, 0)), (R.spiked = !1));
        }));
  }
  const p = r ? r.y : a + (Math.sin(i * 0.35) * 0.5 + 0.5) * (l - a),
    m = n.channels.map((A, R) => Math.exp(-((a + R * h - p) ** 2) / (2 * (h * 0.8) ** 2)) * (r ? 1 : 0.6));
  for (n.pending += Math.min(o, 0.05) * RATE; n.pending >= 1; )
    ((n.pending -= 1),
      (n.clock += 1 / RATE),
      n.total++,
      n.channels.forEach((A, R) => {
        (A.samples.push(sampleChannel(A, n.clock, m[R])),
          A.samples.length > f && A.samples.shift(),
          A.spiked && ((A.spiked = !1), n.events.push({ channel: R, at: n.total, id: 100 + Math.floor(Math.random() * 900) })));
      }));
  ((s.fillStyle = n.paper), s.fillRect(0, 0, e, t));
  const g = Math.max(10, Math.round(t * 0.017));
  s.font = `${g}px Arial, sans-serif`;
  const v = n.pending * d,
    _ = (A) => u - A * d - v,
    x = a - h * 1.05;
  ((s.fillStyle = `rgba(${n.ink},${0.35 + 0.55 * (Math.sin(i * Math.PI * 2) > 0 ? 1 : 0)})`),
    s.beginPath(),
    s.arc(c + g * 0.35, x - g * 0.35, g * 0.32, 0, Math.PI * 2),
    s.fill(),
    (s.fillStyle = `rgba(${n.ink},0.75)`),
    s.fillText("REC", c + g * 1.1, x),
    (s.fillStyle = `rgba(${n.ink},0.4)`),
    s.fillText(`${RATE} Hz   ${CHANNELS} channels   ${n.clock.toFixed(1)} s`, c + g * 3.6, x));
  const b = PX_PER_SECOND,
    S = (n.clock % 1) * b + v;
  s.lineWidth = 1;
  for (let A = 0, R = u - S; R > c; A++, R -= b)
    ((s.strokeStyle = `rgba(${n.ink},0.06)`),
      s.beginPath(),
      s.moveTo(Math.round(R) + 0.5, a - h * 0.5),
      s.lineTo(Math.round(R) + 0.5, l + h * 0.4),
      s.stroke(),
      A % 2 === 0 && ((s.fillStyle = `rgba(${n.ink},0.22)`), s.fillText(`${(Math.floor(n.clock) - A).toFixed(0)} s`, R + 3, l + h * 0.85)));
  (n.channels.forEach((A, R) => {
    const L = a + R * h,
      I = m[R];
    if (((s.fillStyle = `rgba(${n.ink},${0.28 + I * 0.5})`), s.fillText(`CH${String(R + 1).padStart(2, "0")}`, c, L - h * 0.34), n.light))
      s.strokeStyle = `rgba(${n.ink},${0.6 + I * 0.4})`;
    else {
      const k = s.createLinearGradient(c, 0, u, 0);
      (k.addColorStop(0, `rgba(${n.ink},0.04)`),
        k.addColorStop(0.55, `rgba(${n.ink},${0.18 + I * 0.3})`),
        k.addColorStop(1, `rgba(${n.ink},${0.55 + I * 0.45})`),
        (s.strokeStyle = k));
    }
    ((s.lineWidth = 1 + I * 0.7), s.beginPath());
    const O = A.samples.length;
    for (let k = 0; k < O; k++) {
      const G = _(O - 1 - k);
      if (G < c) continue;
      const j = L + A.samples[k] * h * 0.2;
      k === 0 || G - d < c ? s.moveTo(G, j) : s.lineTo(G, j);
    }
    s.stroke();
  }),
    (n.events = n.events.filter((A) => _(n.total - A.at) > c)),
    s.setLineDash([3, 3]));
  for (const A of n.events) {
    const R = _(n.total - A.at),
      L = a + A.channel * h,
      I = Math.min(1, (R - c) / (e * 0.12)) * 0.7;
    ((s.strokeStyle = `rgba(${n.ink},${I * 0.8})`),
      s.beginPath(),
      s.moveTo(Math.round(R) + 0.5, L - h * 0.45),
      s.lineTo(Math.round(R) + 0.5, L + h * 0.45),
      s.stroke(),
      (s.fillStyle = `rgba(${n.ink},${I})`));
    const O = `EVT ${A.id}`,
      k = s.measureText(O).width;
    s.fillText(O, R + 4 + k > u - 6 ? R - 4 - k : R + 4, L - h * 0.3);
  }
  (s.setLineDash([]),
    (s.strokeStyle = `rgba(${n.ink},0.18)`),
    s.beginPath(),
    s.moveTo(Math.round(u) + 0.5, a - h * 0.5),
    s.lineTo(Math.round(u) + 0.5, l + h * 0.4),
    s.stroke());
  const T = u + e * 0.025,
    E = e * (n.banner ? 0.07 : 0.06),
    w = 1 - Math.exp(-o * 6);
  n.channels.forEach((A, R) => {
    const L = a + R * h,
      I = A.samples[A.samples.length - 1] || 0,
      O = L + I * h * 0.2,
      k = A.spike.length > 0;
    ((s.fillStyle = `rgb(${n.ink})`),
      s.beginPath(),
      s.arc(u, O, 1.8 + m[R] * 1.4 + (k ? 1.5 : 0), 0, Math.PI * 2),
      s.fill(),
      k && ((s.strokeStyle = `rgba(${n.ink},0.45)`), s.beginPath(), s.arc(u, O, 7, 0, Math.PI * 2), s.stroke()));
    let G = 0;
    const j = Math.max(0, A.samples.length - LEVEL_WINDOW);
    for (let X = j; X < A.samples.length; X++) G += A.samples[X] * A.samples[X];
    const W = Math.sqrt(G / Math.max(1, A.samples.length - j));
    A.level += (W - A.level) * w;
    const ee = Math.min(1, A.level / 1.1);
    ((s.fillStyle = `rgba(${n.ink},0.08)`),
      s.fillRect(T, L - 1, E, 2),
      (s.fillStyle = `rgba(${n.ink},${0.45 + m[R] * 0.5})`),
      s.fillRect(T, L - 1, E * ee, 2),
      (s.fillStyle = `rgba(${n.ink},${0.3 + m[R] * 0.5})`),
      s.fillText(`${Math.round(A.level * 42)} µV`, T, L - h * 0.34));
  });
}

/** bundle `X9`: the manuscript's word bars */
function layoutBars(s, e) {
  const t = [],
    n = s * 0.04,
    i = s * 0.96,
    r = e * 0.12,
    o = e * 0.9,
    a = Math.max(18, e * 0.042),
    l = Math.max(6, a * 0.32);
  let c = 1,
    u = 0;
  for (let h = r, d = 0; h < o; h += a, d++) {
    if (d % 7 === 6) continue;
    const f = d % 7 === 5 ? i - (i - n) * (0.2 + hash1(d) * 0.3) : i;
    for (let p = n; p < f - 20; ) {
      const m = Math.min(f - p, (0.04 + hash1(c++) * 0.1) * s);
      (t.push({ x: p, y: h, w: m, h: l, glow: 0, index: u++ }), (p += m + Math.max(8, s * 0.009)));
    }
  }
  return t;
}

/** bundle `Y9`: the "manuscript" visual */
function drawManuscript(s, e, t, n, i, r, o) {
  ((!n.bars || n.w !== e || n.h !== t) && ((n.bars = layoutBars(e, t)), (n.w = e), (n.h = t)), (s.fillStyle = n.paper), s.fillRect(0, 0, e, t));
  const a = Math.max(70, e * 0.09),
    l = (i * 6) % (n.bars.length + 20);
  let c = null;
  const u = 1 - Math.exp(-o * 8);
  for (const h of n.bars) {
    let d;
    if (r) {
      const m = Math.hypot(h.x + h.w / 2 - r.x, h.y - r.y);
      d = m < a ? 1 - m / a : 0;
    } else {
      const m = Math.abs(h.index - l);
      d = m < 3 ? 1 - m / 3 : 0;
    }
    h.glow += (d - h.glow) * u;
    const f = !n.banner && h.y > t * 0.55 && h.x < (e < 700 ? e : e * 0.6) ? 0.35 : 1,
      p = n.light ? 0.3 : 0.13;
    ((s.fillStyle = `rgba(${n.ink},${(p + h.glow * (1 - p)) * f})`),
      s.fillRect(h.x, h.y, h.w, h.h),
      h.glow > 0.55 && (!c || h.glow > c.glow) && (c = h));
  }
  if (c) {
    const h = `${c.index % 2 ? "R" : "WS"}-${String(((c.index * 7) % 90) + 10).padStart(3, "0")}`,
      d = c.x + c.w / 2,
      f = Math.max(10, Math.round(t * 0.017));
    ((s.globalAlpha = Math.min(1, (c.glow - 0.55) / 0.3)),
      (s.strokeStyle = `rgba(${n.ink},0.6)`),
      (s.lineWidth = 1),
      s.beginPath(),
      s.moveTo(d, c.y - 3),
      s.lineTo(d, c.y - f * 1.4),
      s.stroke(),
      (s.fillStyle = `rgb(${n.ink})`),
      (s.font = `${f}px Arial, sans-serif`),
      (s.textAlign = "center"),
      s.fillText(h, d, c.y - f * 1.8),
      (s.textAlign = "start"),
      (s.globalAlpha = 1));
  }
}

/** bundle `mb` (L46695): the 2D visuals by name */
export const CANVAS_VISUALS = {
  light: { step: stepLight, draw: (s, e, t, n) => drawLight(s, e, t, n) },
  signals: { draw: drawSignals },
  manuscript: { draw: drawManuscript },
};

/** bundle `ZE`: a 2D visual drawn into canvas `s` (styled after `t`, the page's canvas) */
export function createCanvasVisual(s, e, t = s) {
  const n = s.getContext("2d"),
    i = !!t.closest(".surface-white"),
    r = { banner: t.dataset.layout === "banner", light: i, paper: i ? `rgb(${WHITE_PAPER})` : "#0a0a0a", ink: i ? "18,18,18" : "250,250,250" };
  return {
    resize(o, a) {
      const l = Math.min(window.devicePixelRatio || 1, VISUAL_DPR_CAP);
      ((s.width = Math.max(1, Math.round(o * l))), (s.height = Math.max(1, Math.round(a * l))), n.setTransform(l, 0, 0, l, 0, 0));
    },
    render(o, a, l, c, u) {
      var h;
      ((h = e.step) == null || h.call(e, r, o, a, l, c, u), e.draw(n, l, c, r, o, a, u));
    },
  };
}
