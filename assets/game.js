/* =========================================================
   SLINGSHOT
   A solar storm knocked eight stations off the network, and
   each one runs one of my projects. You fly WREN-1, a probe
   with one burst of fuel, so it rides gravity: pull it back in
   its launch cradle, let go, and every planet bends its path.
   Docking brings a station back online; each of its two data
   cores collected on the same flight recovers one more line of
   its log (the stars). Control briefs every mission.
   The physics are pure functions, exported for the Node
   tests, so every mission and every three-star shot is
   proven possible without the thruster.
========================================================= */

(function (root) {
  "use strict";

  const W = 1000;          // world size; the canvas scales it to fit
  const H = 560;
  const PROBE_R = 5;
  const SHARD_R = 12;
  const VMAX = 7.2;        // launch speed at full power, world units per step
  const BOOST = 1.5;       // the thruster adds this much speed along the heading
  const DT = 0.5;
  const MAX_STEPS = 2400;  // about thirteen seconds of flight before it is lost
  const MARGIN = 80;       // how far off the board the probe may go and still come back
  const STEPS_PER_SECOND = 180;
  const TAU = Math.PI * 2;

  // Planets pull (gm) and can be hit; a black hole is a planet that draws
  // differently; rocks can only be hit; moons circle a point while the probe
  // flies; a wormhole sends the probe from one end to the other, still
  // heading the same way.
  const LEVELS = [
    {
      project: "pearlsaqi",
      title: "First light",
      hint: "Pull back anywhere on the board and let go. The planet pulls you down, so aim a little high.",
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
      hint: "Fly into the blue wormhole and you come out of the gold one, still heading the same way.",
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
      title: "Event horizon",
      hint: "A black hole. Nothing that crosses its edge comes back, but skim past it and it flings you hard.",
      start: { x: 90, y: 440 },
      target: { x: 900, y: 150, r: 30 },
      planets: [{ x: 500, y: 290, r: 22, gm: 9000, look: "hole" }],
      rocks: [],
      shards: [{ x: 334, y: 494 }, { x: 678, y: 401 }],
      preview: 70,
    },
    {
      project: "reflekt-ai",
      title: "Come about",
      hint: "Swing around the big planet to come back to the station, and mind the moon.",
      start: { x: 140, y: 430 },
      target: { x: 210, y: 130, r: 30 },
      planets: [{ x: 640, y: 300, r: 80, gm: 25200, look: "gold", ring: true }],
      moons: [{ cx: 640, cy: 300, R: 178, r: 16, gm: 140, w: -TAU / 380, phase: Math.PI * 0.75 }],
      rocks: rockRow(280, 20, 360, 12),
      shards: [{ x: 244, y: 521 }, { x: 658, y: 92 }],
      preview: 45,
    },
  ];

  // The story: what each station is called on the network map, Control's
  // briefing before the mission, and the station's log. The first line comes
  // back with the landing and one more with each data core on that flight.
  // Every log line is a fact from the project's own page.
  const STORY = {
    pearlsaqi: {
      station: "PEARLSAQI",
      brief: "WREN-1, this is Control. First stop: the air station. It forecasts air quality for 12 cities in Pakistan, and while it's dark nobody can see tomorrow's smog. The planet will pull you down, so aim high.",
      log: [
        "Forecasts the next three days of air quality for 12 cities in Pakistan. Built during my internship at 10Pearls.",
        "Hourly air-quality and weather data feed 108 features and an XGBoost model.",
        "A React dashboard explains every prediction with SHAP and gives WHO health guidance.",
      ],
    },
    flycompare: {
      station: "FlyCompare",
      brief: "Next, the fare station. It watches real flight prices and emails people when a trip gets cheaper. A ringed giant sits right on the straight line, so curve around it, over the top or underneath.",
      log: [
        "Compares real flight fares and emails you when a trip gets cheaper.",
        "Every price on screen is labelled with its source. Nothing is invented.",
        "A fare model trained on 3.3 million fare observations, and about 200 backend tests on every push.",
      ],
    },
    "grounded-qa": {
      station: "grounded-qa",
      brief: "The answer station only answers from its documents, and says so when they don't hold the answer. Two planets guard it. Thread the gap between them, or go around both.",
      log: [
        "Answers questions only from your documents and cites the exact sentences it used.",
        "When the documents don't cover a question, it says it can't answer instead of guessing.",
        "58 golden questions run in CI, and the build fails if retrieval or answers get worse.",
      ],
    },
    "ci-doctor-mcp": {
      station: "ci-doctor",
      brief: "The build doctor's station is sealed in by debris from the storm. There's a wormhole nearby: fly into the blue end and you come out of the gold one, still heading the same way.",
      log: [
        "An MCP server that answers “why did this build fail?” for GitHub Actions.",
        "It reads the job logs, finds the failing step and tests, and says whether a failure looks flaky.",
        "Every tool is read-only, and secrets are redacted from logs before a model sees them.",
      ],
    },
    "pr-triage-agent": {
      station: "pr-triage",
      brief: "The review station sits behind a wall of debris, and it treats everything that comes near as hostile. Don't take it personally. Slip under the wall and let the dense ice world pull you up.",
      log: [
        "Reviews every pull request: runs the tests, labels the risk and posts inline comments.",
        "Code in a pull request can try to steer the agent, so every tool call passes a policy hook.",
        "Tests run in a sandbox with no network, and every run has a hard cost cap.",
      ],
    },
    "zen-ai-assistant": {
      station: "Zen",
      brief: "Zen's station listens for one phrase: “Hey Zen”. A moon circles its planet, but it only moves while you fly, so the same launch always meets it in the same place. Watch where it was last time.",
      log: [
        "A hands-free AI assistant for Windows that wakes when you say “Hey Zen”.",
        "104 skills, in English with any accent, Urdu and Roman Urdu.",
        "Its offline wake word woke for every test phrase and ignored 78 of 80 soundalikes.",
      ],
    },
    "bilingual-support-bot": {
      station: "Support Bot",
      brief: "This is where the storm came from: a black hole, flaring. The shop station orbits beside it. Nothing that crosses its edge comes back, but skim past and it will fling you hard.",
      log: [
        "A shopping stylist and support chat in English, Urdu and Roman Urdu.",
        "It checks an order only after the customer proves the order is theirs.",
        "The model understands people, and every decision that matters is plain code.",
      ],
    },
    "reflekt-ai": {
      station: "Reflekt",
      brief: "Last one, WREN: the mirror station. It's behind you, the way a mirror would be. Swing around the big planet to come back to it, and mind the moon.",
      log: [
        "A smart mirror you control with hand gestures. My final-year project.",
        "It counts your reps and checks your form from 33 pose points.",
        "Everything runs on a Raspberry Pi 5, and no photos or personal data leave the mirror.",
      ],
    },
  };
  for (const L of LEVELS) Object.assign(L, STORY[L.project]);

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

  /** The thruster: a burst of speed along the current heading. */
  function thrust(s) {
    const sp = Math.hypot(s.vx, s.vy) || 1;
    s.vx += (s.vx / sp) * BOOST;
    s.vy += (s.vy / sp) * BOOST;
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

  const api = { W, H, PROBE_R, SHARD_R, VMAX, BOOST, DT, MAX_STEPS, MARGIN, STEPS_PER_SECOND, LEVELS, launchVelocity, moonAt, newState, thrust, step, simulate, starsFor };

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
    const $id = (id) => document.getElementById(id);
    const els = {
      game: $id("game"), num: $id("gameNum"), name: $id("gameName"), strip: $id("gameStrip"),
      stars: $id("gameStars"), launches: $id("gameLaunches"), status: $id("gameStatus"), card: $id("gameCard"),
      restart: $id("gameRestart"), skip: $id("gameSkip"), speed: $id("gameSpeed"), full: $id("gameFull"),
      intro: $id("gameIntro"), start: $id("gameStart"), power: $id("gamePower"), net: $id("gameNet"), netCap: $id("gameNetCap"),
      brief: $id("gameBrief"), briefText: $id("gameBriefText"), briefSr: $id("gameBriefSr"), briefGo: $id("gameBriefGo"), briefMission: $id("gameBriefMission"), briefBtn: $id("gameBriefBtn"),
      t1k: $id("gameT1k"), t1: $id("gameT1"), t2k: $id("gameT2k"), t2: $id("gameT2"), t3k: $id("gameT3k"), t3: $id("gameT3"),
    };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sfx = (name) => { if (typeof window.__sfx === "function") window.__sfx(name); };
    const projects = () => window.__missionProjects || {};
    const SAVE_KEY = "wr-slingshot-v2";
    const N = G.LEVELS.length;
    const MAX_STARS = N * 3;

    const C = {
      gold: "#e2b45c", goldHi: "#efc777", ice: "#7cc7e8", text: "#e9edf3", muted: "#9aa4b5", rock: "#3a4558", rockEdge: "#5b6a80", ember: "#ffb86b",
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
    let lastAim = null;          // where the previous launch was aimed, marked on the power ring
    let flight = null;           // { s, trail, fuel, closest, assisted }
    let ghost = null;            // the previous flight's path, drawn faintly
    let drag = null;             // pointer drag in world units
    let snap = 0;                // frames left of the band snapping forward after a launch
    let scale = 1, dpr = 1;
    let u = 1;                   // drawing scale for marks and text, so they stay legible on small boards
    let visible = false, raf = 0, last = 0, acc = 0, hudTick = 0;
    let speedMul = 1;
    let shake = 0;
    let flash = { a: 0, color: "#ffffff" };
    let parts = [];              // particles
    let rings = [];              // shockwaves
    let floats = [];             // floating words
    let dock = null;             // the probe settling into the station after a landing
    let comet = null, cometIn = 4;
    let pendingCard = 0;
    const t0 = performance.now();

    // Pre-drawn layers, rebuilt on resize or a new mission
    const bgLayer = document.createElement("canvas");
    const gridLayer = document.createElement("canvas");
    let layers = [];             // one per planet: base, turning bands, shading
    let moonSprite = null;

    /* ---------------- helpers ---------------- */
    const lv = () => G.LEVELS[level];
    const setStatus = (text, tone = "go", who = "Control") => {
      const b = document.createElement("b");
      b.className = "game-who";
      b.textContent = who;
      els.status.replaceChildren(b, document.createTextNode(` ${text}`));
      els.status.dataset.tone = tone;
    };
    const rand = (a, b) => a + Math.random() * (b - a);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const seconds = () => (performance.now() - t0) / 1000;
    const projectTitle = (L) => { const p = projects()[L.project]; return p ? p.title : L.project; };
    const bitCount = (n) => { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; };
    const introOpen = () => els.intro && !els.intro.hidden;
    const briefOpen = () => els.brief && !els.brief.hidden;
    const blocked = () => introOpen() || briefOpen();

    function rgba(hex, a) {
      const n = parseInt(hex.slice(1), 16);
      return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
    }
    function makeCanvas(w, h, k, paint) {
      const cv = document.createElement("canvas");
      cv.width = Math.max(2, Math.ceil(w * k));
      cv.height = Math.max(2, Math.ceil(h * k));
      const s = cv.getContext("2d");
      s.setTransform(k, 0, 0, k, 0, 0);
      paint(s);
      return cv;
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
      // faint clouds of gas, ice and gold
      for (const [x, y, r, col, a] of [[760, 140, 360, C.ice, 0.055], [180, 470, 300, C.gold, 0.04], [520, 300, 220, C.ice, 0.025]]) {
        const g = b.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
        b.fillStyle = g; b.fillRect(0, 0, G.W, G.H);
      }
      // fixed stars in two depths
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 240; i++) {
        const far = i < 175;
        b.globalAlpha = far ? 0.12 + rnd() * 0.3 : 0.35 + rnd() * 0.45;
        b.fillStyle = rnd() < 0.15 ? "#ffe7b8" : "#e9edf3";
        b.beginPath(); b.arc(rnd() * G.W, rnd() * G.H, far ? 0.4 + rnd() * 0.5 : 0.8 + rnd() * 0.9, 0, TAU); b.fill();
      }
      b.globalAlpha = 1;
      // a soft vignette so the edges recede
      const v = b.createRadialGradient(G.W / 2, G.H / 2, G.H * 0.45, G.W / 2, G.H / 2, G.W * 0.62);
      v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.45)");
      b.fillStyle = v; b.fillRect(0, 0, G.W, G.H);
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

      layers = L.planets.map((p, i) => (p.look === "hole" ? null : planetLayers(p, k, i)));
      moonSprite = (L.moons || []).length ? moonLayer(L.moons[0].r, k) : null;
    }

    /** A planet in three layers: the lit body, cloud bands that turn, and the night side on top. */
    function planetLayers(p, k, i) {
      const [c0, c1, c2, c3] = LOOKS[p.look] || LOOKS.slate;
      const r = p.r, pad = r * 0.45, half = r + pad, cx = half, cy = half;
      let q = Math.round(p.x * 7 + p.y);
      const rnd = () => { q = (q * 9301 + 49297) % 233280; return q / 233280; };
      const base = makeCanvas(half * 2, half * 2, k, (s) => {
        const halo = s.createRadialGradient(cx, cy, r * 0.9, cx, cy, half);
        halo.addColorStop(0, rgba(c1, 0.38)); halo.addColorStop(0.35, rgba(c1, 0.13)); halo.addColorStop(1, rgba(c1, 0));
        s.fillStyle = halo; s.beginPath(); s.arc(cx, cy, half, 0, TAU); s.fill();
        const body = s.createRadialGradient(cx - r * 0.38, cy - r * 0.42, r * 0.08, cx, cy, r * 1.05);
        body.addColorStop(0, c0); body.addColorStop(0.35, c1); body.addColorStop(0.75, c2); body.addColorStop(1, c3);
        s.fillStyle = body; s.beginPath(); s.arc(cx, cy, r, 0, TAU); s.fill();
      });
      // bands repeat every 2r, so sliding the strip by up to 2r loops without a seam
      const bands = makeCanvas(r * 4, r * 2, k, (s) => {
        for (let b = -5; b <= 5; b++) {
          const y0 = r + b * r * 0.19 + (rnd() - 0.5) * r * 0.06;
          const th = r * (0.04 + rnd() * 0.09);
          s.fillStyle = rgba(b % 2 ? c3 : c0, 0.1 + rnd() * 0.15);
          s.beginPath();
          s.moveTo(0, y0);
          for (let x = 0; x <= r * 4; x += r / 12) s.lineTo(x, y0 + Math.sin((x / r) * Math.PI + b * 1.3) * r * 0.035);
          for (let x = r * 4; x >= 0; x -= r / 12) s.lineTo(x, y0 + th + Math.sin((x / r) * Math.PI + b * 1.3 + 0.6) * r * 0.035);
          s.closePath(); s.fill();
        }
        const sx = r * (0.4 + rnd()), sy = r * (0.6 + rnd() * 0.8);
        for (const off of [0, r * 2]) {
          s.fillStyle = rgba(c0, 0.26);
          s.beginPath(); s.ellipse(sx + off, sy, r * 0.17, r * 0.085, 0, 0, TAU); s.fill();
          s.fillStyle = rgba(c3, 0.22);
          s.beginPath(); s.ellipse(sx + off + r * 0.02, sy + r * 0.01, r * 0.08, r * 0.035, 0, 0, TAU); s.fill();
        }
      });
      const shade = makeCanvas(half * 2, half * 2, k, (s) => {
        s.save();
        s.beginPath(); s.arc(cx, cy, r, 0, TAU); s.clip();
        const night = s.createRadialGradient(cx - r * 0.45, cy - r * 0.5, r * 0.2, cx - r * 0.1, cy - r * 0.1, r * 1.45);
        night.addColorStop(0, "rgba(0,0,0,0)"); night.addColorStop(0.62, "rgba(0,0,0,0.08)"); night.addColorStop(1, "rgba(2,4,8,0.8)");
        s.fillStyle = night; s.fillRect(cx - r, cy - r, r * 2, r * 2);
        s.restore();
        s.strokeStyle = rgba(c0, 0.55); s.lineWidth = Math.max(1, r * 0.035);
        s.beginPath(); s.arc(cx, cy, r * 0.98, Math.PI * 0.95, Math.PI * 1.75); s.stroke();
      });
      return { base, bands, shade, half, spin: (i % 2 ? -1 : 1) * (4 + (r % 5)) };
    }

    /** A grey cratered moon, drawn once. */
    function moonLayer(r, k) {
      const [c0, c1, c2, c3] = LOOKS.moon;
      const pad = r * 0.3, half = r + pad, cx = half, cy = half;
      let q = 11;
      const rnd = () => { q = (q * 9301 + 49297) % 233280; return q / 233280; };
      const cv = makeCanvas(half * 2, half * 2, k, (s) => {
        const body = s.createRadialGradient(cx - r * 0.38, cy - r * 0.42, r * 0.08, cx, cy, r * 1.05);
        body.addColorStop(0, c0); body.addColorStop(0.4, c1); body.addColorStop(0.8, c2); body.addColorStop(1, c3);
        s.save(); s.beginPath(); s.arc(cx, cy, r, 0, TAU); s.clip();
        s.fillStyle = body; s.fillRect(cx - r, cy - r, r * 2, r * 2);
        for (let i = 0; i < 7; i++) {
          const x = cx + (rnd() - 0.5) * r * 1.5, y = cy + (rnd() - 0.5) * r * 1.5, cr = r * (0.1 + rnd() * 0.18);
          s.fillStyle = rgba(c3, 0.35); s.beginPath(); s.arc(x, y, cr, 0, TAU); s.fill();
          s.strokeStyle = rgba(c0, 0.25); s.lineWidth = r * 0.04; s.beginPath(); s.arc(x - cr * 0.12, y - cr * 0.12, cr, Math.PI * 0.9, Math.PI * 1.7); s.stroke();
        }
        const night = s.createRadialGradient(cx - r * 0.45, cy - r * 0.5, r * 0.2, cx - r * 0.1, cy - r * 0.1, r * 1.45);
        night.addColorStop(0, "rgba(0,0,0,0)"); night.addColorStop(1, "rgba(2,4,8,0.78)");
        s.fillStyle = night; s.fillRect(cx - r, cy - r, r * 2, r * 2);
        s.restore();
      });
      return { cv, half };
    }

    /* ---------------- HUD ---------------- */
    function renderHud() {
      const L = lv();
      els.num.textContent = `Mission ${level + 1} of ${N}, restore ${projectTitle(L)}`;
      els.name.textContent = L.title;
      els.launches.textContent = String(levelLaunches);
      els.stars.textContent = `${totalStars()} of ${MAX_STARS}`;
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
        b.title = open ? M.title : "Locked";
        if (i === level) b.setAttribute("aria-current", "step");
        const num = document.createElement("span");
        num.textContent = String(i + 1);
        const st = document.createElement("i");
        st.setAttribute("aria-hidden", "true");
        for (let k = 0; k < 3; k++) { const d = document.createElement("b"); if (k < got) d.className = "on"; st.appendChild(d); }
        b.append(num, st);
        b.addEventListener("click", () => {
          sfx("click");
          if (introOpen()) closeIntro();
          enterLevel(i);
        });
        li.appendChild(b);
        els.strip.appendChild(li);
      });
      renderNet();
      telemetry();
    }

    /** The network map: one dot per station, dark until restored, gold with its full log. */
    function netItems(list) {
      list.replaceChildren(...G.LEVELS.map((L, i) => {
        const li = document.createElement("li");
        const got = save.stars[i];
        li.className = got === 3 ? "full" : got ? "online" : "dark";
        if (i > 0 && got && save.stars[i - 1]) li.classList.add("linked");
        li.textContent = L.station;
        li.title = `${projectTitle(L)}: ${got === 3 ? "online, full log" : got ? `online, ${got} of 3 log lines` : "offline"}`;
        return li;
      }));
      const online = save.stars.filter(Boolean).length;
      list.setAttribute("aria-label", `Station network: ${online} of ${N} stations online`);
      return online;
    }
    function renderNet() {
      if (!els.net) return;
      const online = netItems(els.net);
      if (els.netCap) els.netCap.textContent = online ? `${online} of ${N} stations back online, ${totalStars()} of ${MAX_STARS} log lines recovered` : `All ${N} stations offline`;
    }

    /** The three readouts under the board: aim and power while aiming, time and speed in flight. */
    function telemetry() {
      const L = lv();
      if (flight) {
        const s = flight.s;
        const sp = Math.hypot(s.vx, s.vy);
        els.t1k.textContent = "Flight time"; els.t1.textContent = `${(s.t / G.STEPS_PER_SECOND).toFixed(1)} s`;
        els.t2k.textContent = "Speed"; els.t2.textContent = `${(sp * 10).toFixed(0)} km/s`;
        els.power.style.setProperty("--p", Math.min(1, sp / (G.VMAX * 1.5)).toFixed(3));
        els.t3k.textContent = "Cores"; els.t3.textContent = `${bitCount(s.got)} of ${L.shards.length}`;
      } else {
        let deg = Math.round((-aim.angle * 180) / Math.PI) % 360;
        if (deg > 180) deg -= 360;
        if (deg <= -180) deg += 360;
        els.t1k.textContent = "Aim"; els.t1.textContent = `${deg}°`;
        els.t2k.textContent = "Power"; els.t2.textContent = `${Math.round(aim.power * 100)}%`;
        els.power.style.setProperty("--p", aim.power.toFixed(3));
        els.t3k.textContent = "Cores"; els.t3.textContent = `${L.shards.length} to find`;
      }
    }

    function loadLevel(i) {
      level = i;
      levelLaunches = 0;
      flight = null;
      ghost = null;
      lastAim = null;
      dock = null;
      parts = []; rings = []; floats = [];
      clearTimeout(pendingCard);
      const L = lv();
      // start aimed at the beacon, a touch high
      const dir = Math.atan2(L.target.y - L.start.y, L.target.x - L.start.x);
      aim = { angle: dir - 0.25, power: 0.6 };
      els.card.hidden = true;
      if (els.brief) { finishTyping(); els.brief.hidden = true; }
      setStatus(L.hint);
      buildLevelLayers();
      renderHud();
      draw();
      kick();
    }

    /** Go to a mission from a button: load it, then play its briefing the first time this visit. */
    function enterLevel(i) {
      loadLevel(i);
      if (!maybeBrief()) canvas.focus({ preventScroll: true });
    }

    /* ---------------- flying ---------------- */
    function launch() {
      if (flight || !els.card.hidden || blocked() || aim.power < 0.06) return;
      const L = lv();
      const s = G.newState(L, aim.angle, aim.power);
      flight = { s, trail: [[L.start.x, L.start.y, Math.hypot(s.vx, s.vy)]], fuel: 1, closest: Infinity, assisted: new Set(), prev: [] };
      lastAim = { ...aim };
      levelLaunches += 1;
      snap = 8;
      renderHud();
      setStatus("WREN-1 away. Tap the board or press Space once for the thruster, and again to call it back.", "fly");
      sfx("launch");
      burst(L.start.x, L.start.y, 16, [C.goldHi, C.text], 2.4, aim.angle + Math.PI, 0.9);
      rings.push({ x: L.start.x, y: L.start.y, r: 6, vr: 2.2, life: 22, max: 22, color: C.goldHi, w: 1.6 });
      kick();
    }

    /** A tap in flight: the thruster first, then the recall. */
    function flightTap() {
      if (!flight) return;
      if (flight.fuel > 0) {
        const s = flight.s;
        G.thrust(s);
        flight.fuel = 0;
        sfx("boost");
        const sp = Math.hypot(s.vx, s.vy) || 1;
        burst(s.x, s.y, 26, [C.ember, C.goldHi, "#ffffff"], 3, Math.atan2(-s.vy, -s.vx), 0.5);
        rings.push({ x: s.x, y: s.y, r: 4, vr: 2.6, life: 18, max: 18, color: C.ember, w: 2 });
        floats.push({ x: s.x, y: s.y - 16, text: "Thruster", life: 50, max: 50, color: C.ember });
        shake = Math.max(shake, 4);
        flight.trail.push([s.x, s.y, sp]);
        setStatus("Thruster fired. That was your one burst. Tap again to call WREN-1 back.", "fly");
      } else land("recalled");
    }

    function onShard(i) {
      const L = lv();
      const d = L.shards[i];
      const got = bitCount(flight.s.got);
      sfx("shard");
      burst(d.x, d.y, 24, [C.ice, "#ffffff", C.goldHi], 2.8);
      rings.push({ x: d.x, y: d.y, r: 8, vr: 2.6, life: 24, max: 24, color: C.ice, w: 2 });
      floats.push({ x: d.x, y: d.y - 18, text: `Core ${got} of ${L.shards.length}`, life: 70, max: 70, color: C.ice });
      setStatus(`Data core ${got} of ${L.shards.length} recovered. That is one more line of the log.`, "fly");
    }

    function onWarp(fromX, fromY) {
      const s = flight.s;
      sfx("warp");
      burst(fromX, fromY, 18, [C.ice, "#ffffff"], 2.2);
      burst(s.x, s.y, 20, [C.goldHi, "#ffffff"], 2.6);
      rings.push({ x: fromX, y: fromY, r: 26, vr: -0.9, life: 24, max: 24, color: C.ice, w: 2 });
      rings.push({ x: s.x, y: s.y, r: 6, vr: 3, life: 22, max: 22, color: C.goldHi, w: 2 });
      flash = { a: 0.18, color: C.ice };
      flight.trail.push(null);   // break the trail so it does not cross the board
      flight.trail.push([s.x, s.y, Math.hypot(s.vx, s.vy)]);
    }

    /** Close passes: track the nearest approach, and call out a gravity assist once per body. */
    function checkPasses() {
      const s = flight.s;
      lv().planets.forEach((p, i) => {
        const d = Math.hypot(p.x - s.x, p.y - s.y) - p.r;
        if (d < flight.closest) flight.closest = d;
        const before = flight.prev[i];
        flight.prev[i] = d;
        if (d < 24 && before !== undefined && d > before && !flight.assisted.has(i)) {
          flight.assisted.add(i);
          floats.push({ x: s.x, y: s.y - 18, text: p.look === "hole" ? "Grazed the event horizon" : "Gravity assist", life: 60, max: 60, color: C.goldHi });
          rings.push({ x: s.x, y: s.y, r: 4, vr: 1.8, life: 18, max: 18, color: C.goldHi, w: 1.4 });
          sfx("assist");
        }
      });
    }

    function land(state) {
      const L = lv();
      const f = flight;
      const s = f.s;
      ghost = f.trail;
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
        burst(g.x, g.y, 50, [C.goldHi, C.gold, "#ffffff"], 3.8);
        flash = { a: 0.22, color: C.goldHi };
        dock = reduce ? null : { x: s.x, y: s.y, a: Math.atan2(s.vy, s.vx), life: 46, max: 46 };
        setStatus(`Back online. Log recovered: ${earned} of 3 lines.`, "win", projectTitle(L));
        renderHud();
        const stats = { got: s.got, launches: levelLaunches, shards: bitCount(s.got), time: s.t / G.STEPS_PER_SECOND, closest: f.closest, assists: f.assisted.size };
        pendingCard = setTimeout(() => showCard(earned, before, stats), reduce ? 0 : 750);
      } else if (state === "crash") {
        sfx("crash");
        explode(s.x, s.y);
        setStatus("Lost WREN-1. Good thing we packed spares. Try another angle or more power; your last path stays dotted on the board.", "bad");
      } else if (state === "recalled") {
        sfx("click");
        burst(s.x, s.y, 10, [C.muted], 1.4);
        rings.push({ x: s.x, y: s.y, r: 10, vr: -0.4, life: 20, max: 20, color: C.muted, w: 1.2 });
        setStatus("Probe called back. The dotted line is that flight.");
      } else {
        sfx("click");
        setStatus("WREN-1 drifted out of range. The dotted line shows where it went.", "bad");
      }
      telemetry();
      kick();
      draw();
    }

    const add = (parent, tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; parent.appendChild(e); return e; };
    function cardPanel(extra) {
      els.card.innerHTML = "";
      const panel = add(els.card, "div", `game-card-panel${extra ? ` ${extra}` : ""}`, "");
      return panel;
    }
    function cardButtons(panel, list) {
      const actions = add(panel, "div", "game-card-actions", "");
      return list.map(([text, primary, fn]) => {
        const b = add(actions, "button", `button ${primary ? "button-primary" : "button-secondary"}`, text);
        b.type = "button";
        b.addEventListener("click", fn);
        return b;
      });
    }

    function showCard(earned, before, stats) {
      const L = lv();
      const p = projects()[L.project] || { title: L.project };
      const last = level === N - 1;
      const panel = cardPanel();
      add(panel, "p", "game-card-kicker", `Station ${level + 1} back online`);
      const row = add(panel, "p", "game-card-stars", "");
      row.setAttribute("role", "img");
      row.setAttribute("aria-label", `${earned} of 3 stars`);
      for (let k = 0; k < 3; k++) {
        const st = add(row, "i", k < earned ? "on" : "", "");
        st.style.setProperty("--k", String(k));
      }
      add(panel, "h3", "", p.title);
      // the log: the first line comes back with the landing, one more per data core
      const box = add(panel, "div", "game-log", "");
      add(box, "p", "game-card-label", `Recovered log, ${earned} of 3 lines`);
      const ol = add(box, "ol", "", "");
      L.log.forEach((line, k) => {
        const have = k === 0 || (stats.got & (1 << (k - 1)));
        const li = add(ol, "li", have ? "" : "miss", "");
        li.style.setProperty("--k", String(k));
        if (have) li.textContent = line;
        else {
          add(li, "span", "game-log-gap", "").setAttribute("aria-hidden", "true");
          add(li, "span", "", `Missing: data core ${k} was not on this flight.`);
        }
      });
      const closest = Number.isFinite(stats.closest) ? `${Math.max(0, Math.round(stats.closest))} km` : "none";
      const tip = earned < 3 ? ` Grab both cores on one flight for the full log.${before > earned ? ` Your best here is ${before} of 3.` : ""}` : "";
      add(panel, "p", "game-card-meta", `${stats.launches} ${stats.launches === 1 ? "launch" : "launches"}, ${stats.time.toFixed(1)} s flight, closest pass ${closest}.${tip}`);
      const [first] = cardButtons(panel, [
        [last ? "Finish" : "Next station", true, () => (last ? showEnding() : enterLevel(level + 1))],
        ...(earned < 3 ? [["Try for the full log", false, () => { loadLevel(level); canvas.focus({ preventScroll: true }); }]] : []),
        ["Open project", false, () => window.openProject && window.openProject(L.project)],
      ]);
      if (earned === 3 && !last && typeof window.__starBurst === "function") window.__starBurst(4);
      for (let k = 0; k < earned; k++) setTimeout(() => sfx(`star${k + 1}`), 200 + k * 160);
      els.card.hidden = false;
      first.focus({ preventScroll: true });
    }

    /** After the last station: the network map lit up, and a word from Control and from me. */
    function showEnding() {
      const panel = cardPanel("game-card-end");
      add(panel, "p", "game-card-kicker", "Network restored");
      add(panel, "h3", "", `All ${N} stations are back online`);
      netItems(add(panel, "ol", "game-net", ""));
      const tx = add(panel, "div", "game-end-tx", "");
      const say = (who, text) => { const line = add(tx, "p", "", ""); add(line, "b", "game-who", who); line.append(` ${text}`); };
      say("Control", "That's the whole network, WREN. Every station is talking again. Bring it home.");
      say("Warda", "Every station you just restored is a project I built. If you have a mission of your own, I'd like to hear about it.");
      const total = totalStars();
      add(panel, "p", "game-card-meta", `Log lines recovered: ${total} of ${MAX_STARS}.${total < MAX_STARS ? " Stations with missing lines are waiting in the mission bar." : " Every log is complete."}`);
      const [first] = cardButtons(panel, [
        ["Send me a message", true, () => {
          if (document.fullscreenElement) document.exitFullscreen();
          const c = document.getElementById("contact");
          if (c) c.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
        }],
        ["Fly again", false, () => enterLevel(0)],
      ]);
      sfx("win");
      if (typeof window.__starBurst === "function") window.__starBurst(10);
      els.card.hidden = false;
      first.focus({ preventScroll: true });
    }

    /* ---------------- title screen ---------------- */
    function openIntro() {
      if (!els.intro) return;
      const anyProgress = save.stars.some(Boolean) || level > 0;
      els.start.textContent = anyProgress ? `Continue: mission ${level + 1}` : "Launch WREN-1";
      renderNet();
      els.intro.hidden = false;
    }
    function closeIntro() {
      if (!els.intro) return;
      els.intro.hidden = true;
      try { sessionStorage.setItem("slingshot-started", "1"); } catch (e) { /* storage blocked */ }
    }
    if (els.start) els.start.addEventListener("click", () => { sfx("click"); closeIntro(); if (!maybeBrief()) canvas.focus({ preventScroll: true }); draw(); });

    /* ---------------- briefings from Control ---------------- */
    let briefed = new Set();
    try { briefed = new Set(JSON.parse(sessionStorage.getItem("slingshot-briefed") || "[]")); } catch (e) { /* storage blocked */ }
    let typing = null;
    /** Type a transmission out a few letters at a time; the full text sits underneath, so the panel never jumps. */
    function typeText(text) {
      finishTyping();
      const [ghost, typed] = els.briefText.children;
      ghost.textContent = text;
      if (reduce) { typed.textContent = text; return; }
      let n = 0;
      typed.textContent = "";
      typing = { typed, text, id: setInterval(() => {
        n += 3;
        typed.textContent = text.slice(0, n);
        if (n >= text.length) finishTyping();
      }, 30) };
    }
    function finishTyping() {
      if (!typing) return false;
      clearInterval(typing.id);
      typing.typed.textContent = typing.text;
      typing = null;
      return true;
    }
    /** Play this mission's briefing the first time this visit, or whenever asked. Returns whether it opened. */
    function maybeBrief(force) {
      if (!els.brief || introOpen() || flight || !els.card.hidden) return false;
      if (!force && briefed.has(level)) return false;
      const L = lv();
      briefed.add(level);
      try { sessionStorage.setItem("slingshot-briefed", JSON.stringify([...briefed])); } catch (e) { /* storage blocked */ }
      els.briefMission.textContent = `Mission ${level + 1} of ${N}`;
      // put the transmission where it hides the least: over the top or the bottom of the board
      const x0 = G.W * 0.19, x1 = G.W * 0.81;
      const weigh = (y0, y1) => {
        let w = 0;
        const hit = (x, y, r, k) => { if (x + r > x0 && x - r < x1 && y + r > y0 && y - r < y1) w += k; };
        L.planets.forEach((p) => hit(p.x, p.y, p.r, 3));
        (L.moons || []).forEach((m) => { const at = G.moonAt(m, 0); hit(at.x, at.y, m.r, 1); });
        L.shards.forEach((d) => hit(d.x, d.y, 10, 1));
        (L.holes || []).forEach((h) => { hit(h.a.x, h.a.y, h.r, 1); hit(h.b.x, h.b.y, h.r, 1); });
        hit(L.target.x, L.target.y, L.target.r, 2);
        hit(L.start.x, L.start.y, 20, 2);
        return w;
      };
      els.brief.dataset.at = weigh(0, G.H * 0.38) < weigh(G.H * 0.62, G.H) ? "top" : "bottom";
      els.briefSr.textContent = `Control: ${L.brief}`;
      els.brief.hidden = false;
      typeText(L.brief);
      sfx("radio");
      if (els.game && els.game.contains(document.activeElement)) els.briefGo.focus({ preventScroll: true });
      draw();
      return true;
    }
    function closeBrief() {
      if (!briefOpen()) return;
      finishTyping();
      els.brief.hidden = true;
      canvas.focus({ preventScroll: true });
      draw();
    }
    if (els.brief) {
      els.briefGo.addEventListener("click", () => { sfx("click"); closeBrief(); });
      // a click on the transmission finishes the typing, a second one closes it
      els.brief.addEventListener("click", (e) => { if (e.target === els.briefGo) return; if (!finishTyping()) closeBrief(); });
      els.brief.addEventListener("keydown", (e) => { if (e.key === "Escape") closeBrief(); });
    }
    if (els.briefBtn) els.briefBtn.addEventListener("click", () => {
      if (flight || !els.card.hidden) return;
      if (introOpen()) closeIntro();
      maybeBrief(true);
    });

    /* ---------------- effects ---------------- */
    function burst(x, y, n, colors, speed, dirAngle, spread) {
      if (reduce) return;
      for (let i = 0; i < n; i++) {
        const a = dirAngle === undefined ? rand(0, TAU) : dirAngle + rand(-spread, spread);
        const v = rand(0.3, 1) * speed;
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(24, 50), max: 50, size: rand(1, 2.6), color: colors[i % colors.length], drag: 0.95 });
      }
      if (parts.length > 600) parts.splice(0, parts.length - 600);
    }
    function explode(x, y) {
      rings.push({ x, y, r: 4, vr: 3.6, life: 28, max: 28, color: C.ember, w: 2.6 });
      rings.push({ x, y, r: 2, vr: 1.6, life: 36, max: 36, color: C.goldHi, w: 1.2 });
      flash = { a: 0.3, color: "#ffd8a8" };
      if (reduce) return;
      burst(x, y, 46, ["#ffffff", "#ffd28a", "#ff9e5e", C.gold], 3.6);
      for (let i = 0; i < 12; i++) {
        const a = rand(0, TAU), v = rand(0.6, 2.2);
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(50, 85), max: 85, size: rand(2, 3.8), color: "#6b778a", drag: 0.97, rock: true, spin: rand(-0.2, 0.2), rot: rand(0, TAU) });
      }
      for (let i = 0; i < 10; i++) {
        const a = rand(0, TAU), v = rand(0.1, 0.5);
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(60, 90), max: 90, size: rand(5, 9), color: "rgba(120,130,150,0.18)", drag: 0.98, smoke: true });
      }
      shake = 15;
    }
    function exhaust(s) {
      if (reduce) return;
      const sp = Math.hypot(s.vx, s.vy) || 1;
      const dx = s.vx / sp, dy = s.vy / sp;
      for (let i = 0; i < 2; i++) {
        const a = Math.atan2(-dy, -dx) + rand(-0.35, 0.35);
        const v = rand(0.4, 1.1);
        parts.push({ x: s.x - dx * 7, y: s.y - dy * 7, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(14, 26), max: 26, size: rand(1, 2.2), color: Math.random() < 0.5 ? C.goldHi : C.ember, drag: 0.92 });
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
      ctx.setTransform(k, 0, 0, k, 0, 0);
      twinkles(t);
      drawComet();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(gridLayer, ox, oy);
      ctx.setTransform(k, 0, 0, k, ox, oy);

      if (ghost) trailPath(ghost, rgba(C.muted, 0.35), 1.2 * u, [3 * u, 6 * u]);
      (L.holes || []).forEach((h) => { wormhole(h.a, h.r, C.ice, t, 1); wormhole(h.b, h.r, C.gold, t, -1); });
      (L.moons || []).forEach((m) => orbitPath(m));
      L.planets.forEach((p, i) => (p.look === "hole" ? blackHole(p, t) : planet(p, layers[i], t)));
      const ft = flight ? flight.s.t : 0;
      (L.moons || []).forEach((m) => {
        const at = G.moonAt(m, ft);
        if (moonSprite) ctx.drawImage(moonSprite.cv, at.x - moonSprite.half, at.y - moonSprite.half, moonSprite.half * 2, moonSprite.half * 2);
      });
      L.rocks.forEach(rock);
      L.shards.forEach((d, i) => shard(d, i, t));
      station(L, t);
      cradle(L, t);
      if (flight) {
        flightTrail(flight.trail);
        probe(flight.s.x, flight.s.y, Math.atan2(flight.s.vy, flight.s.vx), true, t, 1);
      } else if (els.card.hidden && !dock) {
        if (!introOpen()) previewDots();
        const back = pullBack();
        probe(L.start.x - Math.cos(aim.angle) * back, L.start.y - Math.sin(aim.angle) * back, aim.angle, false, t, 1);
      }
      if (dock) docking(L);
      effects();
      hudMarks(L);
      if (flash.a > 0.005) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = rgba(flash.color, flash.a);
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }

    const pullBack = () => (6 + 26 * aim.power) * u;

    function twinkles(t) {
      if (reduce) return;
      for (let i = 0; i < 16; i++) {
        const x = (i * 173.3 + 40) % G.W, y = (i * 97.1 + 30) % G.H;
        const a = Math.max(0, Math.sin(t * (0.8 + (i % 5) * 0.3) + i * 1.7));
        ctx.fillStyle = rgba("#ffffff", a * 0.7);
        ctx.beginPath(); ctx.arc(x, y, (0.6 + a) * Math.min(u, 1.6), 0, TAU); ctx.fill();
      }
    }

    function drawComet() {
      if (!comet) return;
      const f = comet.life / comet.max;
      const len = 90;
      const sp = Math.hypot(comet.vx, comet.vy);
      const tx = comet.x - (comet.vx / sp) * len, ty = comet.y - (comet.vy / sp) * len;
      const g = ctx.createLinearGradient(comet.x, comet.y, tx, ty);
      g.addColorStop(0, rgba("#ffffff", 0.75 * Math.min(1, f * 3))); g.addColorStop(1, rgba(C.ice, 0));
      ctx.strokeStyle = g; ctx.lineWidth = 1.4 * u;
      ctx.beginPath(); ctx.moveTo(comet.x, comet.y); ctx.lineTo(tx, ty); ctx.stroke();
    }

    function planet(p, ly, t) {
      if (p.ring) ring(p, true);
      if (ly) {
        ctx.drawImage(ly.base, p.x - ly.half, p.y - ly.half, ly.half * 2, ly.half * 2);
        ctx.save();
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.clip();
        const span = p.r * 2;
        const off = reduce ? span * 0.3 : (((t * ly.spin) % span) + span) % span;
        ctx.drawImage(ly.bands, p.x - p.r - off, p.y - p.r, p.r * 4, p.r * 2);
        ctx.restore();
        ctx.drawImage(ly.shade, p.x - ly.half, p.y - ly.half, ly.half * 2, ly.half * 2);
      }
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

    /** A black hole: a wide glow, the far side of its disk bent up over the top and under the
        bottom by gravity, the shadow with a thin bright ring, and the near side of the disk in front. */
    function blackHole(p, t) {
      const r = p.r;
      const glow = ctx.createRadialGradient(p.x, p.y, r, p.x, p.y, r * 4.4);
      glow.addColorStop(0, rgba(C.goldHi, 0.34)); glow.addColorStop(0.35, rgba(C.gold, 0.11)); glow.addColorStop(1, rgba(C.gold, 0));
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y, r * 4.4, 0, TAU); ctx.fill();
      ctx.strokeStyle = rgba(C.ice, 0.14); ctx.lineWidth = u;
      ctx.beginPath(); ctx.arc(p.x, p.y, r * 2.3, 0, TAU); ctx.stroke();
      disk(p, t, false);
      const lens = ctx.createLinearGradient(0, p.y - r * 1.5, 0, p.y + r * 1.5);
      lens.addColorStop(0, "rgba(255, 244, 222, 0.95)"); lens.addColorStop(0.5, rgba(C.goldHi, 0.3)); lens.addColorStop(1, rgba(C.gold, 0.6));
      ctx.strokeStyle = lens; ctx.lineWidth = r * 0.34;
      ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.27, 0, TAU); ctx.stroke();
      ctx.fillStyle = "#000";
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
      const pulse = reduce ? 0.85 : 0.75 + 0.25 * Math.sin(t * 3);
      ctx.strokeStyle = rgba("#fff6e6", 0.95 * pulse); ctx.lineWidth = 1.4 * u;
      ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.05, 0, TAU); ctx.stroke();
      disk(p, t, true);
    }
    function disk(p, t, front) {
      const r = p.r;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(-0.24);
      const from = front ? 0 : Math.PI, to = front ? Math.PI : TAU;
      for (let i = 0; i < 6; i++) {
        const rr = r * (1.45 + i * 0.34);
        const hot = 1 - i / 6;
        // the side turning towards you is brighter
        const g = ctx.createLinearGradient(-rr, 0, rr, 0);
        g.addColorStop(0, i < 2 ? rgba("#fff4e0", 0.95) : rgba(C.goldHi, 0.3 + hot * 0.5));
        g.addColorStop(1, rgba(C.gold, (0.3 + hot * 0.5) * 0.4));
        ctx.strokeStyle = g;
        ctx.lineWidth = (3.6 - i * 0.45) * u;
        ctx.beginPath(); ctx.ellipse(0, 0, rr, rr * 0.22, 0, from, to); ctx.stroke();
      }
      if (!reduce) {
        // glowing motes racing round, the inner ones fastest
        for (let i = 0; i < 30; i++) {
          const rr = r * (1.5 + (i % 6) * 0.32);
          const a = (i * 2.39 + t * (9 / (rr / r))) % TAU;
          const y = Math.sin(a) * rr * 0.22;
          if ((y > 0) !== front) continue;
          ctx.fillStyle = rgba(i % 3 ? C.goldHi : "#ffffff", 0.85);
          ctx.beginPath(); ctx.arc(Math.cos(a) * rr, y, 1.3 * u, 0, TAU); ctx.fill();
        }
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
      glow.addColorStop(0, "rgba(2,4,8,0.95)"); glow.addColorStop(0.45, rgba(col, 0.24)); glow.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(c.x, c.y, r * 2, 0, TAU); ctx.fill();
      const spin = reduce ? 0 : t * 1.6 * dir;
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = rgba(col, 0.85 - i * 0.22);
        ctx.lineWidth = (2.2 - i * 0.5) * u;
        const a0 = spin * (1 + i * 0.5) + i * 2.1;
        ctx.beginPath(); ctx.arc(c.x, c.y, r * (1 - i * 0.24), a0, a0 + Math.PI * 1.3); ctx.stroke();
      }
      if (reduce) return;
      for (let i = 0; i < 10; i++) {
        const f = (t * 0.45 + i / 10) % 1;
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
      const halo = ctx.createRadialGradient(x, y, 0, x, y, sz * 2.8);
      halo.addColorStop(0, rgba(C.ice, 0.42)); halo.addColorStop(1, rgba(C.ice, 0));
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, sz * 2.8, 0, TAU); ctx.fill();
      const turn = reduce ? 1 : Math.cos(t * 2.4 + i * 1.3);
      const wdt = sz * 0.7 * (0.35 + 0.65 * Math.abs(turn));
      const face = ctx.createLinearGradient(x - wdt, y - sz, x + wdt, y + sz);
      face.addColorStop(0, "#ffffff"); face.addColorStop(0.5, C.ice); face.addColorStop(1, "#2f6f8c");
      ctx.fillStyle = face;
      ctx.beginPath(); ctx.moveTo(x, y - sz); ctx.lineTo(x + wdt, y); ctx.lineTo(x, y + sz); ctx.lineTo(x - wdt, y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 0.8 * u; ctx.stroke();
      // a glint that sweeps across now and then
      if (!reduce) {
        const g = (t * 0.7 + i * 0.37) % 1;
        if (g < 0.12) {
          ctx.fillStyle = rgba("#ffffff", 1 - g / 0.12);
          ctx.beginPath(); ctx.arc(x + sz * 0.25, y - sz * 0.35, 1.6 * u, 0, TAU); ctx.fill();
        }
      }
    }

    /** The beacon: a small station. Dark and still, with a red warning light, until WREN-1 restores it;
        then it turns, glows gold and blinks blue. */
    function station(L, t) {
      const g = L.target;
      const online = save.stars[level] > 0;
      const pulse = reduce ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.6);
      const halo = ctx.createRadialGradient(g.x, g.y, g.r * 0.2, g.x, g.y, g.r * 2);
      if (online) { halo.addColorStop(0, rgba(C.gold, 0.22 + pulse * 0.1)); halo.addColorStop(1, rgba(C.gold, 0)); }
      else { halo.addColorStop(0, rgba(C.ember, 0.05 + pulse * 0.05)); halo.addColorStop(1, rgba(C.ember, 0)); }
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(g.x, g.y, g.r * 2, 0, TAU); ctx.fill();
      ctx.save();
      ctx.translate(g.x, g.y);
      // outer dashed approach ring, turning slowly once powered
      ctx.save();
      ctx.rotate(reduce || !online ? 0 : t * 0.4);
      ctx.setLineDash([6 * u, 5 * u]);
      ctx.strokeStyle = online ? rgba(C.gold, 0.5) : rgba(C.muted, 0.35);
      ctx.lineWidth = 1.2 * u;
      ctx.beginPath(); ctx.arc(0, 0, g.r + 9 * u, 0, TAU); ctx.stroke();
      ctx.restore();
      // the docking ring
      ctx.strokeStyle = online ? C.gold : rgba(C.muted, 0.75); ctx.lineWidth = 2 * u;
      ctx.beginPath(); ctx.arc(0, 0, g.r, 0, TAU); ctx.stroke();
      // modules on spokes, turning the other way once powered
      ctx.rotate(reduce || !online ? 0.3 : -t * 0.6);
      for (let i = 0; i < 3; i++) {
        ctx.rotate(TAU / 3);
        ctx.strokeStyle = online ? rgba(C.goldHi, 0.65) : rgba(C.muted, 0.5); ctx.lineWidth = 1.2 * u;
        ctx.beginPath(); ctx.moveTo(5 * u, 0); ctx.lineTo(g.r * 0.62, 0); ctx.stroke();
        ctx.fillStyle = online ? "#c9d2de" : "#5b6573";
        ctx.fillRect(g.r * 0.62 - 3 * u, -4 * u, 7 * u, 8 * u);
        ctx.fillStyle = online ? "#3d5f82" : "#29313d";
        ctx.fillRect(g.r * 0.62 - 1.5 * u, -9 * u, 4 * u, 4 * u);
        ctx.fillRect(g.r * 0.62 - 1.5 * u, 5 * u, 4 * u, 4 * u);
      }
      ctx.restore();
      // hub, and a light: blue blink when online, a slow red warning when dark
      ctx.fillStyle = "#0c1119"; ctx.strokeStyle = online ? C.goldHi : rgba(C.muted, 0.8); ctx.lineWidth = 1.4 * u;
      ctx.beginPath(); ctx.arc(g.x, g.y, 5.5 * u, 0, TAU); ctx.fill(); ctx.stroke();
      if (online) {
        ctx.fillStyle = C.goldHi;
        ctx.beginPath(); ctx.arc(g.x, g.y, (2 + pulse * 1.4) * u, 0, TAU); ctx.fill();
      }
      const blink = online ? reduce || Math.sin(t * 5) > 0.6 : reduce || Math.sin(t * 2.2) > 0;
      if (blink) {
        ctx.fillStyle = online ? C.ice : C.ember;
        ctx.beginPath(); ctx.arc(g.x, g.y - g.r, 2.2 * u, 0, TAU); ctx.fill();
      }
      // the project's name, kept on the board, and "Signal lost" while dark
      const size = 13 * u;
      ctx.font = `600 ${size}px 'Chakra Petch', 'Archivo', sans-serif`;
      ctx.textAlign = "center";
      const label = projectTitle(L).toUpperCase();
      const half = ctx.measureText(label).width / 2;
      const lx = clamp(g.x, half + 8, G.W - half - 8);
      const below = g.y + g.r + 14 * u + size;
      const ly = below + (online ? 0 : 14 * u) > G.H - 6 ? g.y - g.r - 16 * u - (online ? 0 : 14 * u) : below;
      ctx.fillStyle = online ? C.text : C.muted;
      ctx.fillText(label, lx, ly);
      if (!online) {
        ctx.font = `600 ${11 * u}px 'Chakra Petch', 'Archivo', sans-serif`;
        ctx.fillStyle = rgba(C.ember, 0.9);
        ctx.fillText("SIGNAL LOST", lx, ly + 14 * u);
      }
    }

    function cradle(L, t) {
      const { x, y } = L.start;
      const a = aim.angle;
      const nx = -Math.sin(a), ny = Math.cos(a);
      const prong = 13 * u;
      const tipA = [x + nx * prong, y + ny * prong], tipB = [x - nx * prong, y - ny * prong];
      const aiming = !flight && els.card.hidden && !dock;
      // power ring
      ctx.strokeStyle = rgba(C.ice, 0.18); ctx.lineWidth = 2 * u;
      ctx.beginPath(); ctx.arc(x, y, 24 * u, 0, TAU); ctx.stroke();
      if (aiming) {
        ctx.strokeStyle = aim.power > 0.85 ? C.goldHi : aim.power > 0.5 ? C.gold : C.ice;
        ctx.lineWidth = 2.4 * u;
        ctx.beginPath(); ctx.arc(x, y, 24 * u, -Math.PI / 2, -Math.PI / 2 + TAU * aim.power); ctx.stroke();
        // where the last launch was aimed
        if (lastAim) {
          const la = lastAim.angle, rr = 30 * u;
          ctx.save();
          ctx.translate(x + Math.cos(la) * rr, y + Math.sin(la) * rr);
          ctx.rotate(la);
          ctx.fillStyle = rgba(C.muted, 0.85);
          ctx.beginPath(); ctx.moveTo(-3 * u, 0); ctx.lineTo(3 * u, -3.5 * u); ctx.lineTo(3 * u, 3.5 * u); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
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
      for (const [tx, ty] of [tipA, tipB]) {
        ctx.fillStyle = "#c9d2de";
        ctx.beginPath(); ctx.arc(tx, ty, 3.2 * u, 0, TAU); ctx.fill();
        ctx.fillStyle = "#5b6a80";
        ctx.beginPath(); ctx.arc(tx + 0.8 * u, ty + 0.8 * u, 1.4 * u, 0, TAU); ctx.fill();
      }
    }

    /** The probe: a small craft with two solar panels, a lit window and, in flight, an engine flame. */
    function probe(x, y, angle, flying, t, size) {
      ctx.save();
      ctx.translate(x, y);
      if (flying) {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 20 * u * size);
        g.addColorStop(0, rgba(C.goldHi, 0.5)); g.addColorStop(1, rgba(C.goldHi, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 20 * u * size, 0, TAU); ctx.fill();
      }
      ctx.rotate(angle);
      ctx.scale(u * size * 1.3, u * size * 1.3);
      if (flying) {
        const flick = reduce ? 1 : 0.7 + Math.random() * 0.6;
        ctx.fillStyle = C.ember;
        ctx.beginPath(); ctx.moveTo(-6, -2.6); ctx.lineTo(-6 - 11 * flick, 0); ctx.lineTo(-6, 2.6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#fff4dc";
        ctx.beginPath(); ctx.moveTo(-6, -1.2); ctx.lineTo(-6 - 5 * flick, 0); ctx.lineTo(-6, 1.2); ctx.closePath(); ctx.fill();
      }
      // solar panels
      ctx.fillStyle = "#2c4a6b"; ctx.strokeStyle = C.ice; ctx.lineWidth = 0.6;
      ctx.fillRect(-4, -12, 6, 7); ctx.strokeRect(-4, -12, 6, 7);
      ctx.fillRect(-4, 5, 6, 7); ctx.strokeRect(-4, 5, 6, 7);
      ctx.strokeStyle = "#8b97a9"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-1, -5); ctx.lineTo(-1, 5); ctx.stroke();
      // body and nose
      ctx.fillStyle = C.text;
      ctx.beginPath();
      ctx.moveTo(-6, -3.6); ctx.lineTo(5, -3.6); ctx.quadraticCurveTo(11, 0, 5, 3.6); ctx.lineTo(-6, 3.6); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = C.gold;
      ctx.beginPath(); ctx.moveTo(5, -3.6); ctx.quadraticCurveTo(11, 0, 5, 3.6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = flying || reduce || Math.sin(t * 4) > 0 ? C.ice : "#2f6f8c";
      ctx.beginPath(); ctx.arc(1, 0, 1.6, 0, TAU); ctx.fill();
      ctx.restore();
    }

    /** After a landing the probe spirals into the station's hub and shrinks away. */
    function docking(L) {
      const g = L.target;
      const f = 1 - dock.life / dock.max;
      const ease = 1 - Math.pow(1 - f, 3);
      const spin = ease * Math.PI * 1.5;
      const dx = dock.x - g.x, dy = dock.y - g.y;
      const x = g.x + (dx * Math.cos(spin) - dy * Math.sin(spin)) * (1 - ease);
      const y = g.y + (dx * Math.sin(spin) + dy * Math.cos(spin)) * (1 - ease);
      probe(x, y, dock.a + spin, false, 0, 1 - ease * 0.7);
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

    /** The flight so far, with a bright tail that runs from gold to white-hot as the probe speeds up. */
    function flightTrail(points) {
      trailPath(points, rgba(C.gold, 0.28), 1.2 * u);
      const tail = 80;
      const from = Math.max(1, points.length - tail);
      for (let i = from; i < points.length; i++) {
        const a = points[i - 1], b = points[i];
        if (!a || !b) continue;
        const f = (i - from) / tail;
        const heat = clamp((b[2] || 0) / (G.VMAX * 1.25), 0, 1);
        const r = 239 + (255 - 239) * heat, gg = 199 + (246 - 199) * heat, bb = 119 + (226 - 119) * heat;
        ctx.strokeStyle = `rgba(${r | 0}, ${gg | 0}, ${bb | 0}, ${f * 0.92})`;
        ctx.lineWidth = (0.6 + f * (2.2 + heat * 1.4)) * u;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
    }

    function effects() {
      for (const r of rings) {
        const f = r.life / r.max;
        ctx.strokeStyle = rgba(r.color, f * 0.9);
        ctx.lineWidth = r.w * u * (0.4 + f);
        ctx.beginPath(); ctx.arc(r.x, r.y, Math.max(0.5, r.r), 0, TAU); ctx.stroke();
      }
      for (const p of parts) {
        const f = p.life / p.max;
        ctx.globalAlpha = Math.min(1, f * 1.4);
        ctx.fillStyle = p.color;
        if (p.rock) {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillRect(-p.size * u, -p.size * 0.7 * u, p.size * 2 * u, p.size * 1.4 * u);
          ctx.restore();
        } else if (p.smoke) {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * u * (1.6 - f * 0.6), 0, TAU); ctx.fill();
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
        ctx.fillStyle = rgba(fl.color || C.ice, Math.min(1, f * 2));
        ctx.fillText(fl.text, clamp(fl.x, 70 * u, G.W - 70 * u), Math.max(16 * u, fl.y - (1 - f) * 22));
      }
    }

    /** Top-left of the board: the shards this flight has collected, and whether the thruster is ready. */
    function hudMarks(L) {
      const got = flight ? flight.s.got : 0;
      const sz = 6 * u;
      const y = 32 * u;
      let x = 40 * u;
      for (let i = 0; i < L.shards.length; i++) {
        ctx.beginPath(); ctx.moveTo(x, y - sz); ctx.lineTo(x + sz * 0.7, y); ctx.lineTo(x, y + sz); ctx.lineTo(x - sz * 0.7, y); ctx.closePath();
        if (got & (1 << i)) { ctx.fillStyle = C.ice; ctx.fill(); }
        else { ctx.strokeStyle = rgba(C.ice, 0.55); ctx.lineWidth = u; ctx.stroke(); }
        x += sz * 2.6;
      }
      // thruster: a small flame, lit while it is ready
      const ready = !flight || flight.fuel > 0;
      x += sz * 0.8;
      ctx.beginPath();
      ctx.moveTo(x, y - sz); ctx.quadraticCurveTo(x + sz * 0.9, y, x, y + sz); ctx.quadraticCurveTo(x - sz * 0.9, y, x, y - sz);
      if (ready) { ctx.fillStyle = C.ember; ctx.fill(); }
      else { ctx.strokeStyle = rgba(C.ember, 0.45); ctx.lineWidth = u; ctx.stroke(); }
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
      if (flash.a > 0) flash.a = Math.max(0, flash.a - 0.02 * f);
      if (dock) { dock.life -= f; if (dock.life <= 0) dock = null; }
      if (!reduce) {
        if (comet) {
          comet.x += comet.vx * f; comet.y += comet.vy * f; comet.life -= f;
          if (comet.life <= 0) comet = null;
        } else if ((cometIn -= dt / 1000) <= 0) {
          const fromLeft = Math.random() < 0.5;
          comet = { x: fromLeft ? rand(-40, 300) : rand(700, 1040), y: rand(-30, 60), vx: (fromLeft ? 1 : -1) * rand(5, 8), vy: rand(2, 4), life: 90, max: 90 };
          cometIn = rand(5, 10);
        }
      }
    }

    function frame(ts) {
      raf = 0;
      const dt = Math.min(50, last ? ts - last : 16.7);
      last = ts;
      if (flight) {
        const L = lv();
        // a fixed number of physics steps per second, whatever the screen's refresh rate
        acc += (dt / 1000) * G.STEPS_PER_SECOND * speedMul;
        let n = Math.min(16, Math.floor(acc));
        acc -= n;
        while (n-- > 0 && flight) {
          const s = flight.s;
          const gotBefore = s.got, fx = s.x, fy = s.y;
          const state = G.step(L, s);
          if (s.got !== gotBefore) {
            for (let i = 0; i < L.shards.length; i++) if ((s.got & (1 << i)) && !(gotBefore & (1 << i))) onShard(i);
          }
          if (state === "warp") { onWarp(fx, fy); continue; }
          if (s.t % 2 === 0) flight.trail.push([s.x, s.y, Math.hypot(s.vx, s.vy)]);
          if (state !== "fly") { flight.trail.push([s.x, s.y, Math.hypot(s.vx, s.vy)]); land(state); }
          else checkPasses();
        }
        if (flight) {
          exhaust(flight.s);
          if (++hudTick % 6 === 0) telemetry();
        }
      } else acc = 0;
      tick(dt);
      draw();
      const busy = flight || parts.length || rings.length || floats.length || shake > 0 || snap > 0 || flash.a > 0 || dock;
      if (visible && (busy || !reduce)) raf = requestAnimationFrame(frame);
      else last = 0;
    }
    function kick() { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } }

    /* ---------------- input: pull back from anywhere and let go ---------------- */
    function toWorld(e) {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
    }
    canvas.addEventListener("pointerdown", (e) => {
      if (introOpen()) return;
      if (briefOpen()) closeBrief();
      if (flight) { flightTap(); return; }
      if (!els.card.hidden || dock) return;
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
      telemetry();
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
      if (k === "f" || k === "F") { toggleFull(); return; }
      if (introOpen()) {
        if (k === " " || k === "Enter") { closeIntro(); if (!maybeBrief()) draw(); }
        return;
      }
      if (briefOpen()) {
        if (k === " " || k === "Enter" || k === "Escape") { if (!finishTyping()) closeBrief(); }
        return;
      }
      if (flight) {
        if (k === " " || k === "Enter") flightTap();
        else if (k === "r" || k === "R") land("recalled");
        return;
      }
      if (!els.card.hidden || dock) return;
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
      telemetry();
      draw();
    });

    /* ---------------- the console's buttons ---------------- */
    els.restart.addEventListener("click", () => { sfx("click"); if (introOpen()) closeIntro(); loadLevel(level); });
    els.skip.addEventListener("click", () => {
      sfx("click");
      if (introOpen()) closeIntro();
      save.open = Math.min(N, Math.max(save.open, level + 2));
      persist();
      enterLevel((level + 1) % N);
    });
    if (els.speed) {
      els.speed.addEventListener("click", () => {
        speedMul = speedMul === 1 ? 2 : 1;
        els.speed.setAttribute("aria-pressed", String(speedMul === 2));
        els.speed.textContent = `${speedMul}×`;
        els.speed.setAttribute("aria-label", speedMul === 2 ? "Flight speed: double. Switch to normal" : "Flight speed: normal. Switch to double");
        sfx("click");
      });
    }
    const canFull = !!(els.game && els.game.requestFullscreen && document.fullscreenEnabled);
    function toggleFull() {
      if (!canFull) return;
      if (document.fullscreenElement) document.exitFullscreen();
      else els.game.requestFullscreen().catch(() => {});
    }
    if (els.full) {
      if (!canFull) els.full.hidden = true;
      els.full.addEventListener("click", () => { sfx("click"); toggleFull(); });
      document.addEventListener("fullscreenchange", () => {
        const on = document.fullscreenElement === els.game;
        els.full.setAttribute("aria-label", on ? "Leave full screen" : "Play full screen");
        els.full.classList.toggle("on", on);
        if (on) canvas.focus({ preventScroll: true });
      });
    }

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
    let started = false;
    try { started = sessionStorage.getItem("slingshot-started") === "1"; } catch (e) { /* storage blocked */ }
    if (!started) openIntro();
    else maybeBrief();
  }
})(typeof window !== "undefined" ? window : globalThis);
