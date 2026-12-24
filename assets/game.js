/* =========================================================
   SLINGSHOT
   A gravity game: drag back from the probe and let go, and
   every planet bends its path. Each mission lands on one of
   the projects. Two data shards per mission earn the extra
   stars; wormholes and moons turn up later on.
   The physics are pure functions, exported for the Node
   tests, so every mission and every three-star shot is
   proven possible.
========================================================= */

(function (root) {
  "use strict";

  const W = 1000;          // world size; the canvas scales it to fit
  const H = 560;
  const PROBE_R = 5;
  const SHARD_R = 12;
  const VMAX = 7.2;        // launch speed at full power, world units per step
  const DT = 0.5;
  const MAX_STEPS = 2400;  // about thirteen seconds of flight before it is lost
  const MARGIN = 80;       // how far off the board the probe may go and still come back
  const STEPS_PER_SECOND = 180;
  const TAU = Math.PI * 2;

  // Planets pull (gm) and can be hit; rocks can only be hit; moons circle a
  // point while the probe flies; a wormhole sends the probe from one end to
  // the other, still heading the same way.
  const LEVELS = [
    {
      project: "pearlsaqi",
      title: "First light",
      hint: "Drag back from the probe and let go. The planet pulls you down, so aim a little high.",
      start: { x: 90, y: 420 },
      target: { x: 880, y: 150, r: 40 },
      planets: [{ x: 540, y: 420, r: 56, gm: 900, look: "slate" }],
      rocks: [],
      shards: [{ x: 286, y: 260 }, { x: 584, y: 134 }],
      preview: 150,
    },
    {
      project: "flycompare",
      title: "Around the ringed world",
      hint: "The planet sits right on the straight line. Curve around it, over the top or underneath.",
      start: { x: 90, y: 280 },
      target: { x: 900, y: 280, r: 30 },
      planets: [{ x: 500, y: 280, r: 64, gm: 2600, look: "coral", ring: true }],
      rocks: [],
      shards: [{ x: 362, y: 53 }, { x: 719, y: 105 }],
      preview: 100,
    },
    {
      project: "grounded-qa",
      title: "The narrow gap",
      hint: "Two planets. Thread the gap between them, or go around both.",
      start: { x: 90, y: 470 },
      target: { x: 905, y: 110, r: 34 },
      planets: [
        { x: 380, y: 230, r: 50, gm: 2550, look: "teal" },
        { x: 650, y: 390, r: 58, gm: 3300, look: "sand" },
      ],
      rocks: [],
      shards: [{ x: 208, y: 291 }, { x: 470, y: 119 }],
      preview: 80,
    },
    {
      project: "ci-doctor-mcp",
      title: "Through the wormhole",
      hint: "Debris seals the beacon in. Fly into the blue wormhole and you come out of the gold one, still heading the same way.",
      start: { x: 90, y: 160 },
      target: { x: 860, y: 300, r: 28 },
      planets: [{ x: 330, y: 330, r: 52, gm: 2400, look: "ice" }],
      rocks: rockRing(860, 300, 112, 24),
      holes: [{ a: { x: 560, y: 450 }, b: { x: 800, y: 300 }, r: 24 }],
      shards: [{ x: 130, y: 337 }, { x: 331, y: 500 }],
      preview: 90,
    },
    {
      project: "pr-triage-agent",
      title: "Under the debris",
      hint: "Debris blocks the way. Slip under it and let the dense ice world pull you back up.",
      start: { x: 90, y: 130 },
      target: { x: 900, y: 150, r: 26 },
      planets: [{ x: 700, y: 300, r: 55, gm: 14400, look: "ice" }],
      rocks: rockWall(480, 20, 290, 12),
      shards: [{ x: 228, y: 227 }, { x: 445, y: 350 }],
      preview: 55,
    },
    {
      project: "zen-ai-assistant",
      title: "Mind the moon",
      hint: "A moon circles the planet, and it only moves while you fly. Watch where it was on your last flight.",
      start: { x: 90, y: 300 },
      target: { x: 905, y: 300, r: 30 },
      planets: [{ x: 500, y: 300, r: 58, gm: 3000, look: "teal" }],
      moons: [{ cx: 500, cy: 300, R: 150, r: 17, gm: 120, w: TAU / 420, phase: -Math.PI / 2 }],
      rocks: [],
      shards: [{ x: 369, y: 524 }, { x: 727, y: 460 }],
      preview: 80,
    },
    {
      project: "bilingual-support-bot",
      title: "Three worlds",
      hint: "Three worlds, three pulls. Find a line that uses them instead of fighting them.",
      start: { x: 80, y: 430 },
      target: { x: 920, y: 430, r: 30 },
      planets: [
        { x: 300, y: 200, r: 40, gm: 1500, look: "sand" },
        { x: 520, y: 400, r: 46, gm: 1800, look: "coral" },
        { x: 740, y: 200, r: 40, gm: 1500, look: "slate" },
      ],
      rocks: [],
      shards: [{ x: 393, y: 513 }, { x: 700, y: 489 }],
      preview: 70,
    },
    {
      project: "reflekt-ai",
      title: "Come about",
      hint: "The beacon is behind you, and a moon guards the big planet. Swing around it to come back.",
      start: { x: 140, y: 430 },
      target: { x: 210, y: 130, r: 30 },
      planets: [{ x: 640, y: 300, r: 80, gm: 25200, look: "gold", ring: true }],
      moons: [{ cx: 640, cy: 300, R: 178, r: 16, gm: 140, w: -TAU / 380, phase: Math.PI * 0.75 }],
      rocks: rockRow(280, 20, 360, 12),
      shards: [{ x: 244, y: 521 }, { x: 658, y: 92 }],
      preview: 45,
    },
  ];

  /** A loose vertical line of rocks, the same every time. */
  function rockWall(x, y0, y1, n) {
    const rocks = [];
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0 : i / (n - 1);
      rocks.push({ x: x + Math.sin(i * 2.4) * 14, y: y0 + (y1 - y0) * t, r: 9 + ((i * 7) % 5) });
    }
    return rocks;
  }

  /** A loose horizontal line of rocks. */
  function rockRow(y, x0, x1, n) {
    return rockWall(0, 0, 0, n).map((k, i) => ({ x: x0 + ((x1 - x0) * i) / (n - 1), y: y + Math.sin(i * 2.4) * 12, r: k.r }));
  }

  /** A closed ring of rocks around a point. */
  function rockRing(cx, cy, R, n) {
    const rocks = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      rocks.push({ x: cx + Math.cos(a) * R + Math.sin(i * 1.7) * 3, y: cy + Math.sin(a) * R + Math.cos(i * 2.3) * 3, r: 10 + ((i * 7) % 4) });
    }
    return rocks;
  }

  /** Launch velocity from an aim angle (radians, 0 = right) and power (0 to 1). */
  function launchVelocity(angle, power) {
    const p = Math.max(0, Math.min(1, power));
    return { vx: Math.cos(angle) * VMAX * p, vy: Math.sin(angle) * VMAX * p };
  }

  /** Where a moon is after t steps of flight. */
  function moonAt(m, t) {
    const a = m.phase + m.w * t;
    return { x: m.cx + Math.cos(a) * m.R, y: m.cy + Math.sin(a) * m.R };
  }

  /** A probe at the launch pad, ready to fly. */
  function newState(level, angle, power) {
    const v = launchVelocity(angle, power);
    return { x: level.start.x, y: level.start.y, vx: v.vx, vy: v.vy, t: 0, got: 0, cool: 0, warps: 0 };
  }

  /** One physics step. Returns "fly", "warp", "crash", "lost" or "win". */
  function step(level, s) {
    let ax = 0, ay = 0;
    for (const p of level.planets) {
      const dx = p.x - s.x, dy = p.y - s.y;
      const r2 = dx * dx + dy * dy, r = Math.sqrt(r2);
      if (r < p.r + PROBE_R) return "crash";
      const a = p.gm / r2;
      ax += (a * dx) / r; ay += (a * dy) / r;
    }
    for (const m of level.moons || []) {
      const at = moonAt(m, s.t);
      const dx = at.x - s.x, dy = at.y - s.y;
      const r2 = dx * dx + dy * dy, r = Math.sqrt(r2);
      if (r < m.r + PROBE_R) return "crash";
      const a = m.gm / r2;
      ax += (a * dx) / r; ay += (a * dy) / r;
    }
    s.vx += ax * DT; s.vy += ay * DT;
    s.x += s.vx * DT; s.y += s.vy * DT;
    s.t += 1;
    for (const k of level.rocks) if (Math.hypot(k.x - s.x, k.y - s.y) < k.r + PROBE_R) return "crash";
    const shards = level.shards || [];
    for (let i = 0; i < shards.length; i++) {
      if (!(s.got & (1 << i)) && Math.hypot(shards[i].x - s.x, shards[i].y - s.y) < SHARD_R + PROBE_R) s.got |= 1 << i;
    }
    if (s.cool > 0) s.cool -= 1;
    else {
      for (const h of level.holes || []) {
        for (const [from, to] of [[h.a, h.b], [h.b, h.a]]) {
          if (Math.hypot(from.x - s.x, from.y - s.y) < h.r) {
            const sp = Math.hypot(s.vx, s.vy) || 1;
            s.x = to.x + (s.vx / sp) * (h.r + 6);
            s.y = to.y + (s.vy / sp) * (h.r + 6);
            s.cool = 30;
            s.warps += 1;
            return "warp";
          }
        }
      }
    }
    const g = level.target;
    if (Math.hypot(g.x - s.x, g.y - s.y) < g.r) return "win";
    if (s.x < -MARGIN || s.x > W + MARGIN || s.y < -MARGIN || s.y > H + MARGIN) return "lost";
    if (s.t > MAX_STEPS) return "lost";
    return "fly";
  }

  /** Fly a whole launch; returns the outcome, steps, shards collected (a bit mask) and optionally the path. */
  function simulate(level, angle, power, keepPath = false) {
    const s = newState(level, angle, power);
    const path = keepPath ? [[s.x, s.y]] : null;
    let state = "fly";
    while (state === "fly" || state === "warp") {
      state = step(level, s);
      if (path) path.push([s.x, s.y]);
    }
    return { state, steps: s.t, got: s.got, warps: s.warps, path };
  }

  /** Stars for a landing: one for the landing, one for each shard collected on that flight. */
  function starsFor(level, got) {
    let n = 1;
    for (let i = 0; i < (level.shards || []).length; i++) if (got & (1 << i)) n += 1;
    return n;
  }

  const api = { W, H, PROBE_R, SHARD_R, VMAX, DT, MAX_STEPS, MARGIN, STEPS_PER_SECOND, LEVELS, launchVelocity, moonAt, newState, step, simulate, starsFor };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
    return;
  }
  root.Slingshot = api;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => mount(api));
    else mount(api);
  }

  /* ---------------- the game on the page ---------------- */

  function mount(G) {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const wrap = canvas.parentElement;
    const els = {
      num: document.getElementById("gameNum"),
      name: document.getElementById("gameName"),
      strip: document.getElementById("gameStrip"),
      stars: document.getElementById("gameStars"),
      launches: document.getElementById("gameLaunches"),
      status: document.getElementById("gameStatus"),
      card: document.getElementById("gameCard"),
      restart: document.getElementById("gameRestart"),
      skip: document.getElementById("gameSkip"),
      power: document.getElementById("gamePower"),
    };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sfx = (name) => { if (typeof window.__sfx === "function") window.__sfx(name); };
    const projects = () => window.__missionProjects || {};
    const SAVE_KEY = "wr-slingshot-v2";
    const N = G.LEVELS.length;
    const MAX_STARS = N * 3;

    const C = {
      gold: "#e2b45c", goldHi: "#efc777", ice: "#7cc7e8", text: "#e9edf3", muted: "#9aa4b5", rock: "#3a4558", rockEdge: "#5b6a80",
    };
    const LOOKS = {
      slate: ["#eef2f6", "#9db7cc", "#3d5f82", "#0f1c2e"],
      coral: ["#ffe1d2", "#f0907a", "#a8463f", "#2a1012"],
      teal: ["#dff7f2", "#6fc7b8", "#1f6e72", "#0a2026"],
      sand: ["#f7ecd2", "#d9b77c", "#8a6a3a", "#241a0e"],
      ice: ["#ffffff", "#cfe3f0", "#7aa3c2", "#1a2a3a"],
      gold: ["#fff1cf", "#efc777", "#a77c2c", "#2a1d08"],
      moon: ["#e6e9ee", "#a9b1bd", "#5d6673", "#1b2028"],
    };

    /* ---- saved progress: best stars per mission, and how many missions are open ---- */
    const save = { open: 1, stars: new Array(N).fill(0) };
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      if (raw && Array.isArray(raw.stars)) {
        save.open = Math.min(N, Math.max(1, raw.open | 0));
        save.stars = save.stars.map((_, i) => Math.min(3, Math.max(0, raw.stars[i] | 0)));
      }
    } catch (e) { /* storage blocked or corrupt: start fresh */ }
    const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };
    const totalStars = () => save.stars.reduce((a, b) => a + b, 0);

    let level = 0;
    let levelLaunches = 0;
    let aim = { angle: -0.35, power: 0.6 };
    let flight = null;           // { s, trail }
    let ghost = null;            // the previous flight's path, drawn faintly
    let drag = null;             // pointer drag in world units
    let snap = 0;                // frames left of the band snapping forward after a launch
    let scale = 1, dpr = 1;
    let u = 1;                   // drawing scale for marks and text, so they stay legible on small boards
    let visible = false, raf = 0, last = 0, acc = 0;
    let shake = 0;
    let parts = [];              // particles
    let rings = [];              // shockwaves
    let floats = [];             // floating words
    let pendingCard = 0;
    const t0 = performance.now();

    // Pre-drawn layers, rebuilt on resize or a new mission
    const bgLayer = document.createElement("canvas");
    const gridLayer = document.createElement("canvas");
    let sprites = [];            // one per planet
    let moonSprite = null;

    /* ---------------- helpers ---------------- */
    const lv = () => G.LEVELS[level];
    const setStatus = (text) => { els.status.textContent = text; };
    const rand = (a, b) => a + Math.random() * (b - a);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const seconds = () => (performance.now() - t0) / 1000;
    const projectTitle = (L) => { const p = projects()[L.project]; return p ? p.title : L.project; };
    const bitCount = (n) => { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; };

    function rgba(hex, a) {
      const n = parseInt(hex.slice(1), 16);
      return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
    }

    /* ---------------- layout and pre-drawn layers ---------------- */
    function resize() {
      const w = wrap.clientWidth;
      if (!w) return;
      scale = w / G.W;
      u = Math.max(1, 0.85 / scale);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(G.H * scale * dpr);
      canvas.style.height = `${G.H * scale}px`;
      buildBackground();
      buildLevelLayers();
      draw();
    }

    function buildBackground() {
      bgLayer.width = canvas.width; bgLayer.height = canvas.height;
      const b = bgLayer.getContext("2d");
      const k = scale * dpr;
      b.setTransform(k, 0, 0, k, 0, 0);
      const sky = b.createRadialGradient(G.W * 0.62, G.H * 0.4, 20, G.W * 0.5, G.H * 0.5, G.W * 0.75);
      sky.addColorStop(0, "#0d1524"); sky.addColorStop(1, "#05080e");
      b.fillStyle = sky; b.fillRect(0, 0, G.W, G.H);
      // two faint clouds of gas, ice and gold
      for (const [x, y, r, col, a] of [[760, 140, 360, C.ice, 0.05], [180, 470, 300, C.gold, 0.035]]) {
        const g = b.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
        b.fillStyle = g; b.fillRect(0, 0, G.W, G.H);
      }
      // fixed stars in two depths
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 230; i++) {
        const far = i < 170;
        b.globalAlpha = far ? 0.12 + rnd() * 0.3 : 0.35 + rnd() * 0.45;
        b.fillStyle = rnd() < 0.15 ? "#ffe7b8" : "#e9edf3";
        b.beginPath(); b.arc(rnd() * G.W, rnd() * G.H, far ? 0.4 + rnd() * 0.5 : 0.8 + rnd() * 0.9, 0, TAU); b.fill();
      }
      b.globalAlpha = 1;
    }

    /** Where a point of the gravity grid sinks to, and how deep it is. */
    function gridShift(x, y) {
      let sx = 0, sy = 0, depth = 0;
      for (const p of lv().planets) {
        const dx = p.x - x, dy = p.y - y;
        const d = Math.hypot(dx, dy) || 1;
        const m = Math.min(d * 0.72, (61 * Math.sqrt(p.gm)) / (d + 60));
        sx += (dx / d) * m; sy += (dy / d) * m;
        depth += m;
      }
      return [x + sx, y + sy, depth];
    }

    function buildLevelLayers() {
      if (!canvas.width) return;
      const L = lv();
      const k = scale * dpr;
      // the gravity grid: straight lines that sag into each planet's well
      gridLayer.width = canvas.width; gridLayer.height = canvas.height;
      const g = gridLayer.getContext("2d");
      g.setTransform(k, 0, 0, k, 0, 0);
      g.lineWidth = 0.8 * u;
      const GAP = 32, SEG = 8;
      const line = (pts) => {
        for (let i = 1; i < pts.length; i++) {
          const [x0, y0, d0] = pts[i - 1], [x1, y1, d1] = pts[i];
          g.strokeStyle = rgba(C.ice, Math.min(0.34, 0.075 + ((d0 + d1) / 2) * 0.0045));
          g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        }
      };
      for (let y = 0; y <= G.H; y += GAP) { const pts = []; for (let x = -SEG; x <= G.W + SEG; x += SEG) pts.push(gridShift(x, y)); line(pts); }
      for (let x = 0; x <= G.W; x += GAP) { const pts = []; for (let y = -SEG; y <= G.H + SEG; y += SEG) pts.push(gridShift(x, y)); line(pts); }

      sprites = L.planets.map((p) => planetSprite(p.r, LOOKS[p.look] || LOOKS.slate, k, Math.round(p.x * 7 + p.y), false));
      moonSprite = (L.moons || []).length ? planetSprite(L.moons[0].r, LOOKS.moon, k, 11, true) : null;
    }

    /** A lit planet with bands, a shadowed side and a thin atmosphere, drawn once. */
    function planetSprite(r, look, k, seed, cratered) {
      const [c0, c1, c2, c3] = look;
      const pad = r * 0.45;
      const size = Math.max(2, Math.ceil((r + pad) * 2 * k));
      const cv = document.createElement("canvas");
      cv.width = cv.height = size;
      const s = cv.getContext("2d");
      s.setTransform(k, 0, 0, k, 0, 0);
      const cx = r + pad, cy = r + pad;
      // atmosphere
      const halo = s.createRadialGradient(cx, cy, r * 0.9, cx, cy, r + pad);
      halo.addColorStop(0, rgba(c1, 0.35)); halo.addColorStop(0.35, rgba(c1, 0.12)); halo.addColorStop(1, rgba(c1, 0));
      s.fillStyle = halo; s.beginPath(); s.arc(cx, cy, r + pad, 0, TAU); s.fill();
      // body
      const body = s.createRadialGradient(cx - r * 0.38, cy - r * 0.42, r * 0.08, cx, cy, r * 1.05);
      body.addColorStop(0, c0); body.addColorStop(0.35, c1); body.addColorStop(0.75, c2); body.addColorStop(1, c3);
      s.save();
      s.beginPath(); s.arc(cx, cy, r, 0, TAU); s.clip();
      s.fillStyle = body; s.fillRect(cx - r, cy - r, r * 2, r * 2);
      let q = seed;
      const rnd = () => { q = (q * 9301 + 49297) % 233280; return q / 233280; };
      if (cratered) {
        for (let i = 0; i < 7; i++) {
          const x = cx + (rnd() - 0.5) * r * 1.5, y = cy + (rnd() - 0.5) * r * 1.5, cr = r * (0.1 + rnd() * 0.18);
          s.fillStyle = rgba(c3, 0.35); s.beginPath(); s.arc(x, y, cr, 0, TAU); s.fill();
          s.strokeStyle = rgba(c0, 0.25); s.lineWidth = r * 0.04; s.beginPath(); s.arc(x - cr * 0.12, y - cr * 0.12, cr, Math.PI * 0.9, Math.PI * 1.7); s.stroke();
        }
      } else {
        // wavy bands of cloud
        for (let b = -5; b <= 5; b++) {
          const y0 = cy + b * r * 0.19 + (rnd() - 0.5) * r * 0.06;
          const th = r * (0.04 + rnd() * 0.09);
          s.fillStyle = rgba(b % 2 ? c3 : c0, 0.1 + rnd() * 0.14);
          s.beginPath();
          s.moveTo(cx - r, y0);
          for (let x = -r; x <= r; x += r / 10) s.lineTo(cx + x, y0 + Math.sin((x / r) * 4 + b * 1.3) * r * 0.03);
          for (let x = r; x >= -r; x -= r / 10) s.lineTo(cx + x, y0 + th + Math.sin((x / r) * 4 + b * 1.3 + 0.6) * r * 0.03);
          s.closePath(); s.fill();
        }
        // a storm
        s.fillStyle = rgba(c0, 0.22);
        s.beginPath(); s.ellipse(cx + r * (rnd() - 0.3) * 0.8, cy + r * (rnd() - 0.5) * 0.7, r * 0.16, r * 0.08, 0, 0, TAU); s.fill();
      }
      // night side
      const night = s.createRadialGradient(cx - r * 0.45, cy - r * 0.5, r * 0.2, cx - r * 0.1, cy - r * 0.1, r * 1.45);
      night.addColorStop(0, "rgba(0,0,0,0)"); night.addColorStop(0.62, "rgba(0,0,0,0.08)"); night.addColorStop(1, "rgba(2,4,8,0.78)");
      s.fillStyle = night; s.fillRect(cx - r, cy - r, r * 2, r * 2);
      s.restore();
      // a rim of light on the day side
      s.strokeStyle = rgba(c0, 0.55); s.lineWidth = Math.max(1, r * 0.035);
      s.beginPath(); s.arc(cx, cy, r - r * 0.02, Math.PI * 0.95, Math.PI * 1.75); s.stroke();
      return { cv, half: r + pad };
    }

    /* ---------------- HUD ---------------- */
    function renderHud() {
      const L = lv();
      els.num.textContent = `Mission ${level + 1} of ${N}, unlocks ${projectTitle(L)}`;
      els.name.textContent = L.title;
      els.launches.textContent = String(levelLaunches);
      els.stars.textContent = `${totalStars()} of ${MAX_STARS}`;
      els.power.style.setProperty("--p", aim.power.toFixed(2));
      els.strip.innerHTML = "";
      G.LEVELS.forEach((M, i) => {
        const li = document.createElement("li");
        const b = document.createElement("button");
        b.type = "button";
        const open = i < save.open;
        const got = save.stars[i];
        b.disabled = !open;
        b.className = [i === level ? "now" : "", got ? "done" : "", open ? "" : "locked"].join(" ").trim();
        b.setAttribute("aria-label", open ? `Mission ${i + 1}, ${M.title}, ${got ? `${got} of 3 stars` : "not landed yet"}` : `Mission ${i + 1}, locked`);
        if (i === level) b.setAttribute("aria-current", "step");
        const num = document.createElement("span");
        num.textContent = String(i + 1);
        const st = document.createElement("i");
        st.setAttribute("aria-hidden", "true");
        for (let k = 0; k < 3; k++) { const d = document.createElement("b"); if (k < got) d.className = "on"; st.appendChild(d); }
        b.append(num, st);
        b.addEventListener("click", () => { sfx("click"); loadLevel(i); canvas.focus({ preventScroll: true }); });
        li.appendChild(b);
        els.strip.appendChild(li);
      });
    }

    function loadLevel(i) {
      level = i;
      levelLaunches = 0;
      flight = null;
      ghost = null;
      parts = []; rings = []; floats = [];
      clearTimeout(pendingCard);
      const L = lv();
      // start aimed at the beacon, a touch high
      const dir = Math.atan2(L.target.y - L.start.y, L.target.x - L.start.x);
      aim = { angle: dir - 0.25, power: 0.6 };
      els.card.hidden = true;
      setStatus(L.hint);
      buildLevelLayers();
      renderHud();
      draw();
      kick();
    }

    /* ---------------- flying ---------------- */
    function launch() {
      if (flight || !els.card.hidden || aim.power < 0.06) return;
      const L = lv();
      flight = { s: G.newState(L, aim.angle, aim.power), trail: [[L.start.x, L.start.y]] };
      levelLaunches += 1;
      snap = 8;
      renderHud();
      setStatus("Probe away. Tap the board or press Space to call it back.");
      sfx("launch");
      burst(L.start.x, L.start.y, 14, [C.goldHi, C.text], 2.2, aim.angle + Math.PI, 0.9);
      rings.push({ x: L.start.x, y: L.start.y, r: 6, vr: 2.2, life: 22, max: 22, color: C.goldHi, w: 1.6 });
      kick();
    }

    function onShard(i) {
      const L = lv();
      const d = L.shards[i];
      const got = bitCount(flight.s.got);
      sfx("shard");
      burst(d.x, d.y, 22, [C.ice, "#ffffff", C.goldHi], 2.6);
      rings.push({ x: d.x, y: d.y, r: 8, vr: 2.6, life: 24, max: 24, color: C.ice, w: 2 });
      floats.push({ x: d.x, y: d.y - 18, text: `Shard ${got} of ${L.shards.length}`, life: 70, max: 70 });
      setStatus(`Data shard collected, ${got} of ${L.shards.length}.`);
    }

    function onWarp(fromX, fromY) {
      const s = flight.s;
      sfx("warp");
      burst(fromX, fromY, 16, [C.ice, "#ffffff"], 2);
      burst(s.x, s.y, 18, [C.goldHi, "#ffffff"], 2.4);
      rings.push({ x: s.x, y: s.y, r: 6, vr: 3, life: 20, max: 20, color: C.goldHi, w: 2 });
      flight.trail.push(null);   // break the trail so it does not cross the board
      flight.trail.push([s.x, s.y]);
    }

    function land(state) {
      const L = lv();
      const s = flight.s;
      ghost = flight.trail;
      flight = null;
      if (state === "win") {
        const earned = G.starsFor(L, s.got);
        const before = save.stars[level];
        save.stars[level] = Math.max(before, earned);
        save.open = Math.min(N, Math.max(save.open, level + 2));
        persist();
        sfx(level === N - 1 ? "win" : "found");
        const g = L.target;
        for (let k = 0; k < 3; k++) rings.push({ x: g.x, y: g.y, r: g.r * 0.6, vr: 2.2 + k * 1.3, life: 40 + k * 8, max: 40 + k * 8, color: k ? C.gold : "#ffffff", w: 2.4 - k * 0.5 });
        burst(g.x, g.y, 46, [C.goldHi, C.gold, "#ffffff"], 3.6);
        setStatus(`${projectTitle(L)} unlocked, ${earned} of 3 stars.`);
        renderHud();
        pendingCard = setTimeout(() => showCard(earned, before), reduce ? 0 : 650);
      } else if (state === "crash") {
        sfx("crash");
        explode(s.x, s.y);
        setStatus("Crashed. Try another angle, or more power.");
      } else if (state === "recalled") {
        sfx("click");
        burst(s.x, s.y, 8, [C.muted], 1.2);
        setStatus("Probe called back. The dotted line is that flight.");
      } else {
        sfx("click");
        setStatus("Lost in deep space. The dotted line is your last flight.");
      }
      kick();
      draw();
    }

    function showCard(earned, before) {
      const L = lv();
      const p = projects()[L.project] || { title: L.project, subtitle: "" };
      const last = level === N - 1;
      els.card.innerHTML = "";
      const add = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; els.card.appendChild(e); return e; };
      add("p", "game-card-kicker", `Mission ${level + 1} landed in ${levelLaunches} ${levelLaunches === 1 ? "launch" : "launches"}`);
      const row = add("p", "game-card-stars", "");
      row.setAttribute("role", "img");
      row.setAttribute("aria-label", `${earned} of 3 stars`);
      for (let k = 0; k < 3; k++) {
        const st = document.createElement("i");
        if (k < earned) st.className = "on";
        st.style.setProperty("--k", String(k));
        row.appendChild(st);
      }
      add("h3", "", p.title);
      if (p.subtitle) add("p", "game-card-sub", p.subtitle);
      let note;
      if (last) note = `All ${N} missions landed, ${totalStars()} of ${MAX_STARS} stars.`;
      else if (earned === 3) note = "Three stars: both shards on one flight.";
      else note = `Collect both data shards on one flight for three stars.${before > earned ? ` Your best here is ${before}.` : ""}`;
      add("p", "game-card-note", note);
      const actions = add("div", "game-card-actions", "");
      const btn = (text, cls, fn) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = text; b.addEventListener("click", fn); actions.appendChild(b); return b; };
      const next = btn(last ? "Back to mission 1" : "Next mission", "button button-primary", () => { loadLevel(last ? 0 : level + 1); canvas.focus({ preventScroll: true }); });
      if (earned < 3) btn("Try for three stars", "button button-secondary", () => { loadLevel(level); canvas.focus({ preventScroll: true }); });
      btn("Open project", "button button-secondary", () => window.openProject && window.openProject(L.project));
      if ((last || earned === 3) && typeof window.__starBurst === "function") window.__starBurst(last ? 10 : 4);
      els.card.hidden = false;
      next.focus({ preventScroll: true });
    }

    /* ---------------- effects ---------------- */
    function burst(x, y, n, colors, speed, dirAngle, spread) {
      if (reduce) return;
      for (let i = 0; i < n; i++) {
        const a = dirAngle === undefined ? rand(0, TAU) : dirAngle + rand(-spread, spread);
        const v = rand(0.3, 1) * speed;
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(24, 50), max: 50, size: rand(1, 2.6), color: colors[i % colors.length], drag: 0.95 });
      }
      if (parts.length > 500) parts.splice(0, parts.length - 500);
    }
    function explode(x, y) {
      rings.push({ x, y, r: 4, vr: 3.4, life: 26, max: 26, color: "#ffb86b", w: 2.4 });
      rings.push({ x, y, r: 2, vr: 1.6, life: 34, max: 34, color: C.goldHi, w: 1.2 });
      if (reduce) return;
      burst(x, y, 40, ["#ffffff", "#ffd28a", "#ff9e5e", C.gold], 3.4);
      for (let i = 0; i < 10; i++) {
        const a = rand(0, TAU), v = rand(0.6, 2);
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(50, 80), max: 80, size: rand(2, 3.6), color: "#6b778a", drag: 0.97, rock: true, spin: rand(-0.2, 0.2), rot: rand(0, TAU) });
      }
      shake = 14;
    }
    function exhaust(s) {
      if (reduce) return;
      const sp = Math.hypot(s.vx, s.vy) || 1;
      const dx = s.vx / sp, dy = s.vy / sp;
      for (let i = 0; i < 2; i++) {
        const a = Math.atan2(-dy, -dx) + rand(-0.35, 0.35);
        const v = rand(0.4, 1.1);
        parts.push({ x: s.x - dx * 6, y: s.y - dy * 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(14, 26), max: 26, size: rand(1, 2.2), color: Math.random() < 0.5 ? C.goldHi : "#ffb86b", drag: 0.92 });
      }
    }

    /* ---------------- drawing ---------------- */
    function draw() {
      if (!canvas.width) return;
      const L = lv();
      const t = seconds();
      const k = scale * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let ox = 0, oy = 0;
      if (shake > 0) { ox = rand(-1, 1) * shake * 0.35 * dpr; oy = rand(-1, 1) * shake * 0.35 * dpr; }
      ctx.drawImage(bgLayer, 0, 0);
      ctx.drawImage(gridLayer, ox, oy);
      ctx.setTransform(k, 0, 0, k, ox, oy);

      twinkles(t);
      if (ghost) trailPath(ghost, rgba(C.muted, 0.35), 1.2 * u, [3 * u, 6 * u]);
      (L.holes || []).forEach((h) => { wormhole(h.a, h.r, C.ice, t, 1); wormhole(h.b, h.r, C.gold, t, -1); });
      (L.moons || []).forEach((m) => orbitPath(m));
      L.planets.forEach((p, i) => planet(p, sprites[i]));
      const ft = flight ? flight.s.t : 0;
      (L.moons || []).forEach((m) => {
        const at = G.moonAt(m, ft);
        if (moonSprite) ctx.drawImage(moonSprite.cv, at.x - moonSprite.half, at.y - moonSprite.half, moonSprite.half * 2, moonSprite.half * 2);
      });
      L.rocks.forEach(rock);
      L.shards.forEach((d, i) => shard(d, i, t));
      beacon(L, t);
      cradle(L);
      if (flight) {
        flightTrail(flight.trail);
        probe(flight.s.x, flight.s.y, Math.atan2(flight.s.vy, flight.s.vx), true);
      } else if (els.card.hidden) {
        previewDots();
        const back = pullBack();
        probe(L.start.x - Math.cos(aim.angle) * back, L.start.y - Math.sin(aim.angle) * back, aim.angle, false);
      }
      effects();
      shardCounter(L);
    }

    const pullBack = () => (6 + 26 * aim.power) * u;

    function twinkles(t) {
      if (reduce) return;
      for (let i = 0; i < 14; i++) {
        const x = (i * 173.3 + 40) % G.W, y = (i * 97.1 + 30) % G.H;
        const a = Math.max(0, Math.sin(t * (0.8 + (i % 5) * 0.3) + i * 1.7));
        ctx.fillStyle = rgba("#ffffff", a * 0.7);
        ctx.beginPath(); ctx.arc(x, y, (0.6 + a) * Math.min(u, 1.6), 0, TAU); ctx.fill();
      }
    }

    function planet(p, sp) {
      if (p.ring) ring(p, true);
      if (sp) ctx.drawImage(sp.cv, p.x - sp.half, p.y - sp.half, sp.half * 2, sp.half * 2);
      if (p.ring) ring(p, false);
    }
    function ring(p, back) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(-0.32);
      for (const [m, a, w] of [[1.5, 0.35, 2.2], [1.68, 0.6, 3.2], [1.86, 0.3, 1.6], [2.0, 0.18, 1]]) {
        ctx.strokeStyle = rgba(C.goldHi, a * (back ? 0.7 : 1));
        ctx.lineWidth = w * u;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * m, p.r * m * 0.24, 0, back ? Math.PI : 0, back ? TAU : Math.PI);
        ctx.stroke();
      }
      ctx.restore();
    }

    function orbitPath(m) {
      ctx.save();
      ctx.setLineDash([2 * u, 6 * u]);
      ctx.strokeStyle = rgba(C.muted, 0.28);
      ctx.lineWidth = u;
      ctx.beginPath(); ctx.arc(m.cx, m.cy, m.R, 0, TAU); ctx.stroke();
      ctx.restore();
      // an arrowhead showing which way it will turn
      const dir = Math.sign(m.w) || 1;
      const a = m.phase + 0.42 * dir;
      ctx.save();
      ctx.translate(m.cx + Math.cos(a) * m.R, m.cy + Math.sin(a) * m.R);
      ctx.rotate(a + (Math.PI / 2) * dir);
      ctx.fillStyle = rgba(C.muted, 0.7);
      ctx.beginPath(); ctx.moveTo(5 * u, 0); ctx.lineTo(-3 * u, -4 * u); ctx.lineTo(-3 * u, 4 * u); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    function rock(k) {
      ctx.fillStyle = C.rock;
      ctx.strokeStyle = C.rockEdge;
      ctx.lineWidth = u;
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU;
        const rr = k.r * (0.78 + ((i * 37 + Math.round(k.x)) % 10) / 40);
        const x = k.x + Math.cos(a) * rr, y = k.y + Math.sin(a) * rr;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.beginPath(); ctx.arc(k.x - k.r * 0.25, k.y - k.r * 0.3, k.r * 0.35, 0, TAU); ctx.fill();
    }

    function wormhole(c, r, col, t, dir) {
      const glow = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, r * 2);
      glow.addColorStop(0, "rgba(2,4,8,0.95)"); glow.addColorStop(0.45, rgba(col, 0.22)); glow.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(c.x, c.y, r * 2, 0, TAU); ctx.fill();
      const spin = reduce ? 0 : t * 1.6 * dir;
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = rgba(col, 0.85 - i * 0.22);
        ctx.lineWidth = (2.2 - i * 0.5) * u;
        const a0 = spin * (1 + i * 0.5) + i * 2.1;
        ctx.beginPath(); ctx.arc(c.x, c.y, r * (1 - i * 0.24), a0, a0 + Math.PI * 1.3); ctx.stroke();
      }
      if (reduce) return;
      // motes spiralling in
      for (let i = 0; i < 8; i++) {
        const f = (t * 0.45 + i / 8) % 1;
        const a = i * 0.8 + f * 5 * dir;
        const rr = r * 1.7 * (1 - f);
        ctx.fillStyle = rgba(col, f * 0.9);
        ctx.beginPath(); ctx.arc(c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr, 1.3 * u, 0, TAU); ctx.fill();
      }
    }

    function shard(d, i, t) {
      const taken = flight && (flight.s.got & (1 << i));
      const bob = reduce ? 0 : Math.sin(t * 2 + i) * 3;
      const x = d.x, y = d.y + bob;
      const sz = 8 * u;
      if (taken) {
        ctx.strokeStyle = rgba(C.ice, 0.3); ctx.lineWidth = u;
        ctx.beginPath(); ctx.moveTo(x, y - sz); ctx.lineTo(x + sz * 0.7, y); ctx.lineTo(x, y + sz); ctx.lineTo(x - sz * 0.7, y); ctx.closePath(); ctx.stroke();
        return;
      }
      const halo = ctx.createRadialGradient(x, y, 0, x, y, sz * 2.6);
      halo.addColorStop(0, rgba(C.ice, 0.4)); halo.addColorStop(1, rgba(C.ice, 0));
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, sz * 2.6, 0, TAU); ctx.fill();
      const turn = reduce ? 1 : Math.cos(t * 2.4 + i * 1.3);
      const wdt = sz * 0.7 * (0.35 + 0.65 * Math.abs(turn));
      const face = ctx.createLinearGradient(x - wdt, y - sz, x + wdt, y + sz);
      face.addColorStop(0, "#ffffff"); face.addColorStop(0.5, C.ice); face.addColorStop(1, "#2f6f8c");
      ctx.fillStyle = face;
      ctx.beginPath(); ctx.moveTo(x, y - sz); ctx.lineTo(x + wdt, y); ctx.lineTo(x, y + sz); ctx.lineTo(x - wdt, y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 0.8 * u; ctx.stroke();
    }

    function beacon(L, t) {
      const g = L.target;
      const pulse = reduce ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.6);
      const halo = ctx.createRadialGradient(g.x, g.y, g.r * 0.2, g.x, g.y, g.r * 1.9);
      halo.addColorStop(0, rgba(C.gold, 0.22 + pulse * 0.1)); halo.addColorStop(1, rgba(C.gold, 0));
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(g.x, g.y, g.r * 1.9, 0, TAU); ctx.fill();
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(reduce ? 0 : t * 0.5);
      ctx.setLineDash([6 * u, 5 * u]);
      ctx.strokeStyle = rgba(C.gold, 0.55);
      ctx.lineWidth = 1.2 * u;
      ctx.beginPath(); ctx.arc(0, 0, g.r + 8 * u, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
      ctx.rotate(reduce ? 0 : -t * 1.1);
      ctx.strokeStyle = rgba(C.goldHi, 0.7);
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath(); ctx.moveTo(g.r * 0.45, 0); ctx.lineTo(g.r * 0.8, 0); ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = C.gold; ctx.lineWidth = 2 * u;
      ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, TAU); ctx.stroke();
      ctx.fillStyle = C.goldHi;
      ctx.beginPath(); ctx.arc(g.x, g.y, (3 + pulse * 1.5) * u, 0, TAU); ctx.fill();
      // the project's name, kept on the board
      const size = 13 * u;
      ctx.font = `600 ${size}px 'Chakra Petch', 'Archivo', sans-serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = C.text;
      const label = projectTitle(L).toUpperCase();
      const half = ctx.measureText(label).width / 2;
      const lx = clamp(g.x, half + 8, G.W - half - 8);
      const below = g.y + g.r + 12 * u + size;
      ctx.fillText(label, lx, below > G.H - 6 ? g.y - g.r - 14 * u : below);
    }

    function cradle(L) {
      const { x, y } = L.start;
      const a = aim.angle;
      const nx = -Math.sin(a), ny = Math.cos(a);
      const prong = 13 * u;
      const tipA = [x + nx * prong, y + ny * prong], tipB = [x - nx * prong, y - ny * prong];
      const aiming = !flight && els.card.hidden;
      // power ring
      ctx.strokeStyle = rgba(C.ice, 0.18); ctx.lineWidth = 2 * u;
      ctx.beginPath(); ctx.arc(x, y, 24 * u, 0, TAU); ctx.stroke();
      if (aiming) {
        ctx.strokeStyle = aim.power > 0.85 ? C.goldHi : aim.power > 0.5 ? C.gold : C.ice;
        ctx.lineWidth = 2.4 * u;
        ctx.beginPath(); ctx.arc(x, y, 24 * u, -Math.PI / 2, -Math.PI / 2 + TAU * aim.power); ctx.stroke();
      }
      // the band, pulled back with the probe, snapping forward after a launch, or slack between the posts
      let px = null, py = null, alpha = 0.85;
      if (aiming) {
        const back = pullBack();
        px = x - Math.cos(a) * back; py = y - Math.sin(a) * back;
      } else if (snap > 0) {
        const f = snap / 8;
        px = x + Math.cos(a) * 10 * u * f; py = y + Math.sin(a) * 10 * u * f; alpha = 0.7 * f;
      }
      ctx.lineCap = "round";
      ctx.strokeStyle = rgba(C.goldHi, px === null ? 0.35 : alpha); ctx.lineWidth = 1.6 * u;
      ctx.beginPath(); ctx.moveTo(tipA[0], tipA[1]);
      if (px !== null) ctx.lineTo(px, py);
      ctx.lineTo(tipB[0], tipB[1]); ctx.stroke();
      ctx.lineCap = "butt";
      // the two posts
      for (const [tx, ty] of [tipA, tipB]) {
        ctx.fillStyle = "#c9d2de";
        ctx.beginPath(); ctx.arc(tx, ty, 3.2 * u, 0, TAU); ctx.fill();
        ctx.fillStyle = "#5b6a80";
        ctx.beginPath(); ctx.arc(tx + 0.8 * u, ty + 0.8 * u, 1.4 * u, 0, TAU); ctx.fill();
      }
    }

    function probe(x, y, angle, flying) {
      ctx.save();
      ctx.translate(x, y);
      if (flying) {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 14 * u);
        g.addColorStop(0, rgba(C.goldHi, 0.55)); g.addColorStop(1, rgba(C.goldHi, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 14 * u, 0, TAU); ctx.fill();
      }
      ctx.rotate(angle);
      ctx.scale(u, u);
      if (flying) {
        const flick = reduce ? 1 : 0.75 + Math.random() * 0.5;
        ctx.fillStyle = "#ffb86b";
        ctx.beginPath(); ctx.moveTo(-4, -2.4); ctx.lineTo(-4 - 9 * flick, 0); ctx.lineTo(-4, 2.4); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = C.text;
      ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -6); ctx.lineTo(-3, 0); ctx.lineTo(-6, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = C.ice;
      ctx.beginPath(); ctx.arc(2.5, 0, 1.8, 0, TAU); ctx.fill();
      ctx.restore();
    }

    /** The first stretch of the flight, as fading dots; a cross where it would crash. */
    function previewDots() {
      const L = lv();
      const s = G.newState(L, aim.angle, aim.power);
      const pts = [];
      let end = "fly";
      for (let i = 0; i < L.preview * 2; i++) {
        const st = G.step(L, s);
        if (st === "warp") { pts.push(null); continue; }
        if (st !== "fly") { pts.push([s.x, s.y]); end = st; break; }
        if (i % 6 === 5) pts.push([s.x, s.y]);
      }
      const n = pts.length;
      pts.forEach((pt, i) => {
        if (!pt) return;
        const f = 1 - i / n;
        ctx.fillStyle = rgba(C.goldHi, 0.25 + f * 0.65);
        ctx.beginPath(); ctx.arc(pt[0], pt[1], (1 + f * 1.4) * u, 0, TAU); ctx.fill();
      });
      const lastPt = pts[n - 1];
      if (!lastPt) return;
      if (end === "crash") {
        const c = 5 * u;
        ctx.strokeStyle = "rgba(255,158,94,0.9)"; ctx.lineWidth = 1.6 * u;
        ctx.beginPath(); ctx.moveTo(lastPt[0] - c, lastPt[1] - c); ctx.lineTo(lastPt[0] + c, lastPt[1] + c); ctx.moveTo(lastPt[0] + c, lastPt[1] - c); ctx.lineTo(lastPt[0] - c, lastPt[1] + c); ctx.stroke();
      } else if (end === "win") {
        ctx.strokeStyle = C.goldHi; ctx.lineWidth = 1.6 * u;
        ctx.beginPath(); ctx.arc(lastPt[0], lastPt[1], 6 * u, 0, TAU); ctx.stroke();
      }
    }

    function trailPath(points, style, width, dash) {
      if (!points || points.length < 2) return;
      ctx.save();
      ctx.strokeStyle = style; ctx.lineWidth = width;
      if (dash) ctx.setLineDash(dash);
      ctx.beginPath();
      let pen = false;
      for (const pt of points) {
        if (!pt) { pen = false; continue; }
        if (pen) ctx.lineTo(pt[0], pt[1]); else { ctx.moveTo(pt[0], pt[1]); pen = true; }
      }
      ctx.stroke();
      ctx.restore();
    }

    function flightTrail(points) {
      trailPath(points, rgba(C.gold, 0.28), 1.2 * u);
      // a bright tail that fades out behind the probe
      const tail = 70;
      const from = Math.max(1, points.length - tail);
      for (let i = from; i < points.length; i++) {
        const a = points[i - 1], b = points[i];
        if (!a || !b) continue;
        const f = (i - from) / tail;
        ctx.strokeStyle = rgba(C.goldHi, f * 0.9);
        ctx.lineWidth = (0.6 + f * 2.4) * u;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
    }

    function effects() {
      for (const r of rings) {
        const f = r.life / r.max;
        ctx.strokeStyle = rgba(r.color, f * 0.9);
        ctx.lineWidth = r.w * u * (0.4 + f);
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, TAU); ctx.stroke();
      }
      for (const p of parts) {
        const f = p.life / p.max;
        ctx.globalAlpha = Math.min(1, f * 1.4);
        ctx.fillStyle = p.color;
        if (p.rock) {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillRect(-p.size * u, -p.size * 0.7 * u, p.size * 2 * u, p.size * 1.4 * u);
          ctx.restore();
        } else {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * u * (0.5 + f * 0.5), 0, TAU); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      const size = 12 * u;
      ctx.font = `600 ${size}px 'Chakra Petch', 'Archivo', sans-serif`;
      ctx.textAlign = "center";
      for (const fl of floats) {
        const f = fl.life / fl.max;
        ctx.fillStyle = rgba(C.ice, Math.min(1, f * 2));
        ctx.fillText(fl.text, fl.x, fl.y - (1 - f) * 22);
      }
    }

    /** Diamonds in the corner: the shards this flight has collected. */
    function shardCounter(L) {
      const n = L.shards.length;
      if (!n) return;
      const got = flight ? flight.s.got : 0;
      const sz = 6 * u;
      for (let i = 0; i < n; i++) {
        const x = 22 * u + i * sz * 2.6, y = 22 * u;
        ctx.beginPath(); ctx.moveTo(x, y - sz); ctx.lineTo(x + sz * 0.7, y); ctx.lineTo(x, y + sz); ctx.lineTo(x - sz * 0.7, y); ctx.closePath();
        if (got & (1 << i)) { ctx.fillStyle = C.ice; ctx.fill(); }
        else { ctx.strokeStyle = rgba(C.ice, 0.55); ctx.lineWidth = u; ctx.stroke(); }
      }
    }

    /* ---------------- the loop ---------------- */
    function tick(dt) {
      const f = dt / 16.7;
      for (const p of parts) {
        p.x += p.vx * f; p.y += p.vy * f;
        p.vx *= Math.pow(p.drag, f); p.vy *= Math.pow(p.drag, f);
        if (p.rock) p.rot += p.spin * f;
        p.life -= f;
      }
      parts = parts.filter((p) => p.life > 0);
      for (const r of rings) { r.r += r.vr * f; r.life -= f; }
      rings = rings.filter((r) => r.life > 0);
      for (const fl of floats) fl.life -= f;
      floats = floats.filter((fl) => fl.life > 0);
      if (shake > 0) shake = Math.max(0, shake - f * 1.2);
      if (snap > 0) snap = Math.max(0, snap - f);
    }

    function frame(ts) {
      raf = 0;
      const dt = Math.min(50, last ? ts - last : 16.7);
      last = ts;
      if (flight) {
        const L = lv();
        // a fixed number of physics steps per second, whatever the screen's refresh rate
        acc += (dt / 1000) * G.STEPS_PER_SECOND;
        let n = Math.min(8, Math.floor(acc));
        acc -= n;
        while (n-- > 0 && flight) {
          const s = flight.s;
          const gotBefore = s.got, fx = s.x, fy = s.y;
          const state = G.step(L, s);
          if (s.got !== gotBefore) {
            for (let i = 0; i < L.shards.length; i++) if ((s.got & (1 << i)) && !(gotBefore & (1 << i))) onShard(i);
          }
          if (state === "warp") { onWarp(fx, fy); continue; }
          if (s.t % 2 === 0) flight.trail.push([s.x, s.y]);
          if (state !== "fly") { flight.trail.push([s.x, s.y]); land(state); }
        }
        if (flight) exhaust(flight.s);
      } else acc = 0;
      tick(dt);
      draw();
      const busy = flight || parts.length || rings.length || floats.length || shake > 0 || snap > 0;
      if (visible && (busy || !reduce)) raf = requestAnimationFrame(frame);
      else last = 0;
    }
    function kick() { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } }

    /* ---------------- input: drag back from anywhere and let go ---------------- */
    function toWorld(e) {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
    }
    canvas.addEventListener("pointerdown", (e) => {
      // a tap during a flight calls the probe back, so a long miss never makes you wait
      if (flight) { land("recalled"); return; }
      if (!els.card.hidden) return;
      canvas.setPointerCapture(e.pointerId);
      drag = { from: toWorld(e) };
      kick();
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const at = toWorld(e);
      const dx = drag.from.x - at.x, dy = drag.from.y - at.y;
      const len = Math.hypot(dx, dy);
      if (len < 4) return;
      aim.angle = Math.atan2(dy, dx);
      // full power is a 170-unit pull, but never less than 120 screen pixels,
      // so aiming on a phone is not cramped into a tiny drag
      const reach = Math.max(120, 170 * scale);
      aim.power = Math.min(1, (len * scale) / reach);
      drag.moved = true;
      els.power.style.setProperty("--p", aim.power.toFixed(2));
      draw();
    });
    const endDrag = () => {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      if (moved) launch();
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", () => { drag = null; draw(); });

    canvas.addEventListener("keydown", (e) => {
      const k = e.key;
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " ", "Enter"].includes(k)) e.preventDefault();
      if (flight) {
        if (k === " " || k === "Enter") land("recalled");
        else if (k === "r" || k === "R") loadLevel(level);
        return;
      }
      if (!els.card.hidden) return;
      // small steps by default, big ones with Shift
      const turn = e.shiftKey ? 0.05 : 0.01;
      const push = e.shiftKey ? 0.1 : 0.02;
      if (k === "ArrowLeft") aim.angle -= turn;
      else if (k === "ArrowRight") aim.angle += turn;
      else if (k === "ArrowUp") aim.power = Math.min(1, aim.power + push);
      else if (k === "ArrowDown") aim.power = Math.max(0.06, aim.power - push);
      else if (k === " " || k === "Enter") { launch(); return; }
      else if (k === "r" || k === "R") { loadLevel(level); return; }
      else return;
      els.power.style.setProperty("--p", aim.power.toFixed(2));
      draw();
    });

    els.restart.addEventListener("click", () => { sfx("click"); loadLevel(level); });
    els.skip.addEventListener("click", () => {
      sfx("click");
      save.open = Math.min(N, Math.max(save.open, level + 2));
      persist();
      loadLevel((level + 1) % N);
    });

    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) kick();
      else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }).observe(canvas);
    new ResizeObserver(resize).observe(wrap);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => draw());

    // start on the first open mission that has not been landed yet
    let first = save.stars.findIndex((s, i) => i < save.open && !s);
    if (first < 0) first = 0;
    level = first;
    resize();
    loadLevel(first);
  }
})(typeof window !== "undefined" ? window : globalThis);
