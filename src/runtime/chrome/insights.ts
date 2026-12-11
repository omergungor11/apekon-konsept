// @ts-nocheck
/**
 * chrome/insights — insights tracker (awk-insights storage, data-insight)
 * Unit: cursor-say · Port of reference/assets/script.pretty.js L7970–8344.
 */
/* eslint-disable */
import { AwkAudioPlayer } from "@/runtime/chrome/player";

const vy = "awk-insights",
  Kk = 3e4,
  jk = 30 * 60 * 1e3,
  Jk = 5e3,
  l_ = { reader: 700, skimmer: 1800, minSeconds: 12 },
  Zk = 230,
  Qk = 30,
  eD = 2500,
  tD = 900,
  nD = 6e3,
  iD = 11,
  Km = () => ({
    learning: !0,
    remember: !1,
    visits: 0,
    visitTimes: [],
    lastSeen: 0,
    timeMs: 0,
    hours: {},
    lastSection: null,
    scroll: { px: 0, seconds: 0 },
    sections: {},
    read: {},
    reread: {},
    interests: {},
    input: { wheel: 0, trackpad: 0, touch: 0, keyboard: 0 },
    depth: {},
    decisions: { count: 0, ms: 0 },
    firstStops: {},
    passedOver: 0,
    musicMs: 0,
    skips: 0,
    microphone: !1,
    ownSong: !1,
    copies: 0,
    playPx: 0,
    surprises: [],
    tabAways: 0,
    setup: {},
  }),
  sD = () => {
    try {
      const s = JSON.parse(localStorage.getItem(vy));
      return s ? { ...Km(), ...s, remember: !0 } : Km();
    } catch {
      return Km();
    }
  },
  _y = (s) =>
    (s || "")
      .replace(/\s+/g, " ")
      .replace(/^\d+\s*/, "")
      .trim(),
  rD = (s) => (s.textContent.match(/\S+/g) || []).length,
  Uc = (s, e = 0) =>
    Object.entries(s)
      .filter(([, t]) => t >= e)
      .sort((t, n) => n[1] - t[1]),
  oD = (s) => {
    var e;
    return s && (s.dataset.insightName || _y((e = s.querySelector(".section-label")) == null ? void 0 : e.textContent));
  };

/** bundle `Fo` (L8344) — used by: boot, chrome/a11y */
export class AwkInsights {
  static instance: any = null;
  data: any;
  newVisit: any;
  previousStop: any;
  lastActive: any;
  scrolled: any;
  hovered: any;
  pointedAt: any;
  seenSections: any;
  firstStop: any;
  lastPointer: any;
  lastY: any;
  away: any;
  static getInstance(): any {
    return (AwkInsights.instance ??= new AwkInsights());
  }
  init() {
    if (this.data) return this;
    this.data = sD();
    const e = Date.now();
    if (((this.newVisit = this.data.remember && this.data.learning && e - this.data.lastSeen > jk), this.newVisit)) {
      ((this.data.visits += 1), (this.data.visitTimes = [...this.data.visitTimes, e].slice(-12)));
      const n = new Date().getHours();
      ((this.data.hours[n] = (this.data.hours[n] || 0) + 1), (this.previousStop = this.data.lastSection));
    }
    ((this.lastActive = performance.now()),
      (this.scrolled = 0),
      (this.hovered = null),
      (this.pointedAt = null),
      (this.seenSections = []),
      (this.firstStop = null),
      (this.lastPointer = null));
    const t = () => {
      this.lastActive = performance.now();
    };
    for (const n of ["pointermove", "keydown", "touchstart", "wheel", "scroll"]) window.addEventListener(n, t, { passive: !0 });
    return (
      window.addEventListener("scroll", () => this.onScroll(), { passive: !0 }),
      window.addEventListener("wheel", (n) => this.onWheel(n), { passive: !0 }),
      window.addEventListener("touchstart", () => this.count("touch"), { passive: !0 }),
      window.addEventListener("keydown", (n) => {
        ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Space", "Home", "End"].includes(n.code) && this.count("keyboard");
      }),
      window.addEventListener("pointermove", (n) => this.onPointer(n), { passive: !0 }),
      document.addEventListener("mouseover", (n) => this.onOver(n)),
      document.addEventListener("click", (n) => this.onClick(n), !0),
      document.addEventListener("copy", () => {
        this.data.learning && (this.data.copies += 1);
      }),
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          ((this.away = !0), this.save());
          return;
        }
        (this.away && this.data.learning && (this.data.tabAways += 1), (this.away = !1));
      }),
      document.addEventListener("awk:insight", (n) => {
        var r;
        const i = (r = n.detail) == null ? void 0 : r.surprise;
        !i ||
          !this.data.learning ||
          (this.data.surprises.includes(i) || this.data.surprises.push(i), i === "email" && (this.data.copies += 1));
      }),
      window.addEventListener("pagehide", () => this.save()),
      (this.lastY = window.scrollY),
      this.readSetup(),
      setInterval(() => this.tick(), 1e3),
      setInterval(() => this.save(), Jk),
      this
    );
  }
  get learning() {
    var e;
    return ((e = this.data) == null ? void 0 : e.learning) ?? !0;
  }
  setLearning(e) {
    ((this.data.learning = e), this.save());
  }
  get remembering() {
    var e;
    return !!((e = this.data) != null && e.remember);
  }
  setRemember(e) {
    if (((this.data.remember = e), e)) (this.data.visits || ((this.data.visits = 1), (this.data.visitTimes = [Date.now()])), this.save());
    else
      try {
        localStorage.removeItem(vy);
      } catch {}
  }
  forget() {
    const { learning: e, remember: t, setup: n } = this.data;
    ((this.data = {
      ...Km(),
      learning: e,
      remember: t,
      setup: n,
      visits: t ? 1 : 0,
      visitTimes: t ? [Date.now()] : [],
      lastSeen: Date.now(),
    }),
      (this.previousStop = null),
      this.save());
  }
  save() {
    var e;
    if ((e = this.data) != null && e.remember) {
      this.data.lastSeen = Date.now();
      try {
        localStorage.setItem(vy, JSON.stringify(this.data));
      } catch {}
    }
  }
  count(e) {
    this.data.learning && (this.data.input[e] += 1);
  }
  readSetup() {
    var a;
    if (!this.data.learning) return;
    const e = (l) => window.matchMedia(l).matches,
      t = Math.min(screen.width, screen.height) || window.innerWidth,
      n = e("(pointer: coarse)"),
      i = (navigator.language || "").split("-")[0];
    let r = i;
    try {
      r = new Intl.DisplayNames(["en"], { type: "language" }).of(i) || i;
    } catch {}
    const o = (Intl.DateTimeFormat().resolvedOptions().timeZone || "").split("/").pop().replace(/_/g, " ");
    ((this.data.setup = {
      ...this.data.setup,
      device: n ? (t < 600 ? "phone" : "tablet") : window.screen.width >= 2e3 ? "large screen" : "computer",
      scheme: e("(prefers-color-scheme: dark)") ? "dark" : "light",
      contrast: e("(prefers-contrast: more)"),
      language: r,
      zone: o,
      saveData: !!((a = navigator.connection) != null && a.saveData),
    }),
      setTimeout(() => {
        let l = 0;
        const c = performance.now(),
          u = (h) => {
            ((l += 1), h - c < 2e3 ? requestAnimationFrame(u) : document.hidden || (this.data.setup.fps = Math.round(l / ((h - c) / 1e3))));
          };
        requestAnimationFrame(u);
      }, 6e3));
  }
  onWheel(e) {
    const t = Math.abs(e.deltaY),
      n = (r) => Math.abs(t - Math.round(t / r) * r) < 1,
      i = e.deltaMode !== 0 || (t >= 50 && !e.deltaX && (n(100) || n(120)));
    this.count(i ? "wheel" : "trackpad");
  }
  onScroll() {
    ((this.scrolled += Math.abs(window.scrollY - this.lastY)), (this.lastY = window.scrollY));
  }
  onPointer(e) {
    var i, r;
    const t = { x: e.clientX, y: e.clientY },
      n = this.lastPointer;
    ((this.lastPointer = t),
      !(!n || !this.data.learning) &&
        (r = (i = e.target).closest) != null &&
        r.call(i, "[data-orb], [data-tickle-say]") &&
        (this.data.playPx += Math.hypot(t.x - n.x, t.y - n.y)));
  }
  onOver(e) {
    var n, i, r, o, a;
    this.hovered = ((i = (n = e.target).closest) == null ? void 0 : i.call(n, "[data-insight]")) || null;
    const t = (o = (r = e.target).closest) == null ? void 0 : o.call(r, "a, button");
    t !== ((a = this.pointedAt) == null ? void 0 : a.element) &&
      (this.pointedAt &&
        !this.pointedAt.clicked &&
        performance.now() - this.pointedAt.since > tD &&
        this.data.learning &&
        (this.data.passedOver += 1),
      (this.pointedAt = t ? { element: t, since: performance.now(), clicked: !1 } : null));
  }
  onClick(e) {
    var i, r, o;
    if (!this.data.learning) return;
    const t = (r = (i = e.target).closest) == null ? void 0 : r.call(i, "a, button");
    if (!t) return;
    if (((o = this.pointedAt) == null ? void 0 : o.element) === t && !this.pointedAt.clicked) {
      const a = performance.now() - this.pointedAt.since;
      (a < 1e4 && ((this.data.decisions.count += 1), (this.data.decisions.ms += a)), (this.pointedAt.clicked = !0));
    }
    const n = (t.getAttribute("aria-label") || "").toLowerCase();
    if (
      (/next song|previous song/.test(n) && (this.data.skips += 1),
      /microphone/.test(n) && (this.data.microphone = !0),
      /own song/.test(n) && (this.data.ownSong = !0),
      !this.firstStop && t.matches("a[href]") && !t.matches('[href^="mailto:"], [target="_blank"]'))
    ) {
      const a = _y(t.getAttribute("aria-label") || t.textContent);
      a && a.length < 40 && ((this.firstStop = a), this.newVisit && (this.data.firstStops[a] = (this.data.firstStops[a] || 0) + 1));
    }
  }
  tick() {
    var u, h;
    const e = this.data,
      t = this.scrolled;
    if (((this.scrolled = 0), !e.learning || document.hidden || performance.now() - this.lastActive > Kk)) return;
    ((e.timeMs += 1e3), t > 20 && ((e.scroll.px += t), (e.scroll.seconds += 1)));
    const n = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2),
      i = (u = n == null ? void 0 : n.closest) == null ? void 0 : u.call(n, "section"),
      r = oD(i);
    if (r) {
      ((e.sections[r] = (e.sections[r] || 0) + 1e3), (e.lastSection = r));
      const d = i._awkWords ?? (i._awkWords = rD(i));
      if (d >= Qk) {
        const f = (d / Zk) * 6e4;
        e.read[r] = Math.min(1, (e.read[r] || 0) + 1e3 / f);
      }
      this.seenSections.at(-1) !== r &&
        (this.seenSections.includes(r) && (e.reread[r] = (e.reread[r] || 0) + 1), this.seenSections.push(r));
    }
    new Set(
      [(h = n == null ? void 0 : n.closest) == null ? void 0 : h.call(n, "[data-insight]"), this.hovered].filter((d) => d && d.isConnected),
    ).forEach((d) => {
      var p;
      const f = d.dataset.insight || _y((p = d.querySelector("h1, h2, h3, h4")) == null ? void 0 : p.textContent);
      f && (e.interests[f] = (e.interests[f] || 0) + 1e3);
    });
    const a = location.pathname.replace(/\/$/, "") || "/",
      l = Math.min(1, (window.scrollY + window.innerHeight) / Math.max(1, document.documentElement.scrollHeight));
    e.depth[a] = Math.max(e.depth[a] || 0, l);
    const c = AwkAudioPlayer.getInstance().audio;
    c && !c.paused && (e.musicMs += 1e3);
  }
  report() {
    const e = this.data,
      t = e.setup || {},
      n = (v) => Math.max(1, Math.round(v / 6e4)),
      i = [],
      r = Math.round(e.timeMs / 6e4);
    if (
      (e.remember
        ? i.push(e.visits > 1 ? `Visit ${e.visits}${r ? `, ${r} min in all` : ""}` : `First visit${r ? `, ${r} min so far` : ""}`)
        : i.push(`This visit${r ? `, ${r} min so far` : ""}`),
      e.visits > 2 && e.timeMs >= 12e4 && i.push(`About ${n(e.timeMs / e.visits)} min a visit`),
      e.visitTimes.length >= 3)
    ) {
      const v = e.visitTimes.slice(1).map((x, b) => x - e.visitTimes[b]),
        _ = v.reduce((x, b) => x + b, 0) / v.length / 864e5;
      i.push(
        _ < 1.5
          ? "You come back daily"
          : _ < 5
            ? "You come back every few days"
            : _ < 10
              ? "You come back weekly"
              : "You come back now and then",
      );
    }
    const o = Uc(e.hours);
    if (e.visits > 1 && o.length) {
      const v = Number(o[0][0]);
      i.push(`You tend to visit ${v < 5 ? "late at night" : v < 12 ? "in the morning" : v < 18 ? "in the afternoon" : "in the evening"}`);
    }
    (this.previousStop && i.push(`Last time you stopped at ${this.previousStop}`),
      e.tabAways >= 3 && i.push(`You stepped away ${e.tabAways} times`));
    const a = [];
    if (e.scroll.seconds >= l_.minSeconds) {
      const v = e.scroll.px / e.scroll.seconds;
      a.push(v < l_.reader ? "You read carefully" : v > l_.skimmer ? "You skim quickly" : "You take it at a steady pace");
    }
    const l = Object.values(e.read);
    if (l.length >= 2) {
      const v = l.reduce((_, x) => _ + x, 0) / l.length;
      a.push(v > 0.6 ? "You read most of the text" : v < 0.25 ? "You scan the headlines" : "You read some of the text");
    }
    const c = Uc(e.sections, 5e3)[0];
    c && a.push(`Longest in ${c[0]}`);
    const u = Uc(e.reread, 1)[0];
    u && a.push(`You went back to ${u[0]}`);
    const h = e.depth["/"] || e.depth["/index.html"];
    h && a.push(h >= 0.98 ? "You have seen the whole home page" : `You have seen ${Math.round(h * 100)}% of the home page`);
    const d = [],
      f = Uc(e.interests, eD)
        .slice(0, 2)
        .map(([v]) => v);
    f.length && d.push(`Interested in ${f.join(" and ")}`);
    const p = Uc(e.firstStops, 2)[0];
    if (
      (p ? d.push(`You usually head first to ${p[0]}`) : this.firstStop && d.push(`You headed first to ${this.firstStop}`),
      e.decisions.count >= 3)
    ) {
      const v = e.decisions.ms / e.decisions.count;
      d.push(v < 700 ? "You decide quickly" : v > 1800 ? "You take your time before clicking" : "You click after a moment's thought");
    }
    (e.passedOver >= 5 && d.push("You look over links before choosing"),
      e.musicMs >= 3e4 && d.push(`Music on for ${n(e.musicMs)} min${e.skips >= 2 ? `, ${e.skips} songs skipped` : ""}`),
      e.microphone && d.push("You tried the microphone"),
      e.ownSong && d.push("You played your own song"),
      e.playPx >= nD && d.push("You like to play with the visuals"),
      e.copies && d.push(e.surprises.includes("email") ? "You copied the email address" : "You copied something"),
      e.surprises.length && d.push(`${e.surprises.length} of ${iD} surprises found`));
    const m = Uc(e.input, 3)[0];
    m &&
      d.push(
        {
          wheel: "You scroll with a mouse wheel",
          trackpad: "You scroll with a trackpad",
          touch: "You browse by touch",
          keyboard: "You scroll with the keyboard",
        }[m[0]],
      );
    const g = [];
    return (
      t.device && g.push(`On a ${t.device}, ${t.scheme} mode`),
      t.contrast && g.push("You prefer more contrast"),
      t.language && g.push(`Browsing in ${t.language}${t.zone ? `, ${t.zone} time` : ""}`),
      t.fps && g.push(t.fps >= 50 ? `The 3D runs smoothly here (${t.fps} fps)` : `The 3D runs at ${t.fps} fps here`),
      t.saveData && g.push("Data saver is on"),
      [
        { title: "Visits", lines: i },
        { title: "Reading", lines: a },
        { title: "Interaction", lines: d },
        { title: "Setup", lines: g },
      ].filter((v) => v.lines.length)
    );
  }
}
