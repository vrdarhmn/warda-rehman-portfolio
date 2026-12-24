/* =========================================================
   SLINGSHOT
   A small gravity game: drag back from the probe and let go,
   and the planets bend its path. Each mission lands on one of
   the projects. The physics are pure functions, exported for
   the Node tests, so every level is proven solvable.
========================================================= */

(function (root) {
  "use strict";

  const W = 1000;          // world size; the canvas scales it to fit
  const H = 560;
  const PROBE_R = 5;
  const VMAX = 7.2;        // launch speed at full power, world units per step
  const DT = 0.5;          // two physics steps per frame
  const MAX_STEPS = 2400;  // twenty seconds of flight before it is lost

  // Planets pull (gm) and can be hit; rocks can only be hit.
  const LEVELS = [
    {
      project: "pearlsaqi",
      hint: "Drag back from the probe and let go. The planet pulls the probe down, so aim a little high.",
      start: { x: 90, y: 420 },
      target: { x: 880, y: 150, r: 34 },
      planets: [{ x: 540, y: 420, r: 56, gm: 900, look: "slate" }],
      rocks: [],
      preview: 150,
    },
    {
      project: "flycompare",
      hint: "The planet sits right on the straight line. Curve around it.",
      start: { x: 90, y: 280 },
      target: { x: 900, y: 280, r: 30 },
      planets: [{ x: 500, y: 280, r: 64, gm: 2600, look: "coral", ring: true }],
      rocks: [],
      preview: 100,
    },
    {
      project: "grounded-qa",
      hint: "Two planets. Thread the gap between them, or go around both.",
      start: { x: 90, y: 470 },
      target: { x: 905, y: 110, r: 34 },
      planets: [
        { x: 380, y: 230, r: 50, gm: 2550, look: "teal" },
        { x: 650, y: 390, r: 58, gm: 3300, look: "sand" },
      ],
      rocks: [],
      preview: 80,
    },
    {
      project: "pr-triage-agent",
      hint: "Debris blocks the way. Slip under it and let the dense ice world pull you back up.",
      start: { x: 90, y: 130 },
      target: { x: 900, y: 150, r: 26 },
      planets: [{ x: 700, y: 300, r: 55, gm: 14400, look: "ice" }],
      rocks: rockWall(480, 20, 290, 12),
      preview: 55,
    },
    {
      project: "reflekt-ai",
      hint: "The beacon is behind you. Swing around the big planet to come back for it.",
      start: { x: 140, y: 430 },
      target: { x: 210, y: 130, r: 30 },
      planets: [{ x: 640, y: 300, r: 80, gm: 25200, look: "gold", ring: true }],
      rocks: rockRow(280, 20, 360, 12),
      preview: 45,
    },
  ];

  /** A loose vertical line of rocks, the same every time. */
  function rockWall(x, y0, y1, n) {
    const rocks = [];
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0 : i / (n - 1);
      const wobble = Math.sin(i * 2.4) * 14;
      rocks.push({ x: x + wobble, y: y0 + (y1 - y0) * t, r: 9 + ((i * 7) % 5) });
    }
    return rocks;
  }

  /** A loose horizontal line of rocks. */
  function rockRow(y, x0, x1, n) {
    return rockWall(0, 0, 0, n).map((k, i) => ({ x: x0 + ((x1 - x0) * i) / (n - 1), y: y + Math.sin(i * 2.4) * 12, r: k.r }));
  }

  /** Launch velocity from an aim angle (radians, 0 = right) and power (0 to 1). */
  function launchVelocity(angle, power) {
    const p = Math.max(0, Math.min(1, power));
    return { vx: Math.cos(angle) * VMAX * p, vy: Math.sin(angle) * VMAX * p };
  }

  /** One physics step. Returns "fly", "crash", "lost" or "win". */
  function step(level, s) {
    let ax = 0, ay = 0;
    for (const p of level.planets) {
      const dx = p.x - s.x, dy = p.y - s.y;
      const r2 = dx * dx + dy * dy;
      const r = Math.sqrt(r2);
      if (r < p.r + PROBE_R) return "crash";
      const a = p.gm / r2;
      ax += (a * dx) / r;
      ay += (a * dy) / r;
    }
    s.vx += ax * DT;
    s.vy += ay * DT;
    s.x += s.vx * DT;
    s.y += s.vy * DT;
    s.t += 1;
    for (const k of level.rocks) {
      if (Math.hypot(k.x - s.x, k.y - s.y) < k.r + PROBE_R) return "crash";
    }
    const g = level.target;
    if (Math.hypot(g.x - s.x, g.y - s.y) < g.r) return "win";
    if (s.x < -220 || s.x > W + 220 || s.y < -220 || s.y > H + 220) return "lost";
    if (s.t > MAX_STEPS) return "lost";
    return "fly";
  }

  /** Fly a whole launch; returns the outcome, the steps taken and (optionally) the path. */
  function simulate(level, angle, power, keepPath = false) {
    const v = launchVelocity(angle, power);
    const s = { x: level.start.x, y: level.start.y, vx: v.vx, vy: v.vy, t: 0 };
    const path = keepPath ? [[s.x, s.y]] : null;
    let state = "fly";
    while (state === "fly") {
      state = step(level, s);
      if (path && s.t % 2 === 0) path.push([s.x, s.y]);
    }
    return { state, steps: s.t, path };
  }

  const api = { W, H, PROBE_R, VMAX, DT, MAX_STEPS, LEVELS, launchVelocity, step, simulate };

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
      pips: document.getElementById("gamePips"),
      launches: document.getElementById("gameLaunches"),
      best: document.getElementById("gameBest"),
      status: document.getElementById("gameStatus"),
      card: document.getElementById("gameCard"),
      restart: document.getElementById("gameRestart"),
      skip: document.getElementById("gameSkip"),
      power: document.getElementById("gamePower"),
    };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sfx = (name) => { if (typeof window.__sfx === "function") window.__sfx(name); };
    const projects = () => window.__missionProjects || {};
    const BEST_KEY = "wr-slingshot-best";

    let level = 0;
    let launches = 0;            // this run, all missions
    let levelLaunches = 0;
    let done = new Set();
    let aim = { angle: -0.35, power: 0.6 };
    let flight = null;           // { s, trail, state }
    let ghost = null;            // the previous flight's path, drawn faintly
    let drag = null;             // pointer drag in world units
    let scale = 1, dpr = 1;
    let u = 1;                   // drawing scale for marks and text, so they stay legible on small boards
    let visible = false, raf = 0, startedAt = performance.now();
    let best = Number(localStorage.getItem(BEST_KEY)) || 0;

    // Background stars, fixed per load
    const stars = Array.from({ length: 90 }, (_, i) => ({
      x: (i * 197.3) % G.W, y: (i * 89.7 + (i % 7) * 31) % G.H, r: 0.4 + ((i * 13) % 10) / 14, a: 0.15 + ((i * 7) % 10) / 22,
    }));

    function resize() {
      const w = wrap.clientWidth;
      scale = w / G.W;
      u = Math.max(1, 0.85 / scale);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(G.H * scale * dpr);
      canvas.style.height = `${G.H * scale}px`;
      draw();
    }

    function lv() { return G.LEVELS[level]; }

    function setStatus(text) { els.status.textContent = text; }

    function renderHud() {
      const L = lv();
      const p = projects()[L.project];
      els.num.textContent = `Mission ${level + 1} of ${G.LEVELS.length}`;
      els.name.textContent = p ? p.title : L.project;
      els.launches.textContent = String(launches);
      els.best.textContent = best ? `${best} launches` : "Not set yet";
      els.pips.innerHTML = "";
      G.LEVELS.forEach((_, i) => {
        const pip = document.createElement("i");
        if (done.has(i)) pip.className = "done";
        if (i === level) pip.className += " now";
        els.pips.appendChild(pip);
      });
      els.power.style.setProperty("--p", aim.power.toFixed(2));
    }

    function loadLevel(i) {
      level = i;
      levelLaunches = 0;
      flight = null;
      ghost = null;
      aim = { angle: i === 4 ? -0.15 : -0.3, power: 0.6 };
      els.card.hidden = true;
      setStatus(lv().hint);
      renderHud();
      draw();
      kick();
    }

    function launch() {
      if (flight || !els.card.hidden || aim.power < 0.06) return;
      const v = G.launchVelocity(aim.angle, aim.power);
      flight = { s: { x: lv().start.x, y: lv().start.y, vx: v.vx, vy: v.vy, t: 0 }, trail: [[lv().start.x, lv().start.y]], state: "fly" };
      launches += 1;
      levelLaunches += 1;
      renderHud();
      setStatus("Probe away. Tap the board or press Space to call it back.");
      sfx("launch");
      kick();
    }

    function land(state) {
      ghost = flight.trail;
      const L = lv();
      if (state === "win") {
        done.add(level);
        sfx(done.size === G.LEVELS.length ? "win" : "found");
        showCard();
      } else {
        setStatus(state === "crash" ? "Crashed. Try another angle, or more power."
          : state === "recalled" ? "Probe called back. The dotted line is that flight."
          : "Lost in deep space. The dotted line is your last flight.");
        sfx("click");
      }
      flight = null;
      renderHud();
      if (state !== "win") draw();
      return L;
    }

    function showCard() {
      const L = lv();
      const p = projects()[L.project] || { title: L.project, subtitle: "" };
      const last = done.size === G.LEVELS.length;
      els.card.innerHTML = "";
      const add = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; els.card.appendChild(e); return e; };
      add("p", "game-card-kicker", `Mission ${level + 1} landed in ${levelLaunches} ${levelLaunches === 1 ? "launch" : "launches"}`);
      add("h3", "", p.title);
      if (p.subtitle) add("p", "game-card-sub", p.subtitle);
      if (last) {
        const isBest = !best || launches < best;
        if (isBest) { best = launches; try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) { /* private mode */ } }
        add("p", "game-card-total", isBest ? `All five missions in ${launches} launches. That's your best.` : `All five missions in ${launches} launches. Your best is ${best}.`);
        if (typeof window.__starBurst === "function") window.__starBurst(10);
      }
      const row = add("div", "game-card-actions", "");
      const open = document.createElement("button");
      open.type = "button"; open.className = "button button-secondary"; open.textContent = "Open project";
      open.addEventListener("click", () => window.openProject && window.openProject(L.project));
      const next = document.createElement("button");
      next.type = "button"; next.className = "button button-primary";
      next.textContent = last ? "Play again" : "Next mission";
      next.addEventListener("click", () => {
        if (last) { launches = 0; done = new Set(); loadLevel(0); }
        else loadLevel(level + 1);
        canvas.focus({ preventScroll: true });
      });
      row.append(next, open);
      els.card.hidden = false;
      setStatus(`${p.title} unlocked.`);
      next.focus({ preventScroll: true });
      renderHud();
    }

    /* ---- input: drag back from anywhere and let go ---- */
    function toWorld(e) {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
    }
    canvas.addEventListener("pointerdown", (e) => {
      // A tap during a flight calls the probe back, so a long miss never makes you wait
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
      // Full power is a 170-unit pull, but never less than 120 screen pixels,
      // so aiming on a phone is not cramped into a tiny drag
      const reach = Math.max(120, 170 * scale);
      aim.power = Math.min(1, (len * scale) / reach);
      drag.moved = true;
      renderHud();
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
      if (k === "ArrowLeft" || k === "ArrowRight" || k === "ArrowUp" || k === "ArrowDown" || k === " " || k === "Enter") e.preventDefault();
      if (flight) {
        if (k === " " || k === "Enter") land("recalled");
        else if (k === "r" || k === "R") loadLevel(level);
        return;
      }
      if (!els.card.hidden) return;
      // Small steps by default, big ones with Shift
      const turn = e.shiftKey ? 0.05 : 0.01;
      const push = e.shiftKey ? 0.1 : 0.02;
      if (k === "ArrowLeft") aim.angle -= turn;
      else if (k === "ArrowRight") aim.angle += turn;
      else if (k === "ArrowUp") aim.power = Math.min(1, aim.power + push);
      else if (k === "ArrowDown") aim.power = Math.max(0.06, aim.power - push);
      else if (k === " " || k === "Enter") { launch(); return; }
      else if (k === "r" || k === "R") { loadLevel(level); return; }
      else return;
      renderHud();
      draw();
    });

    els.restart.addEventListener("click", () => { launches -= levelLaunches; loadLevel(level); canvas.focus({ preventScroll: true }); });
    els.skip.addEventListener("click", () => { loadLevel((level + 1) % G.LEVELS.length); canvas.focus({ preventScroll: true }); });

    /* ---- drawing ---- */
    const LOOKS = {
      slate: ["#eef2f6", "#9db7cc", "#3d5f82", "#0f1c2e"],
      coral: ["#ffe1d2", "#f0907a", "#a8463f", "#2a1012"],
      teal: ["#dff7f2", "#6fc7b8", "#1f6e72", "#0a2026"],
      sand: ["#f7ecd2", "#d9b77c", "#8a6a3a", "#241a0e"],
      ice: ["#ffffff", "#cfe3f0", "#7aa3c2", "#1a2a3a"],
      gold: ["#fff1cf", "#efc777", "#a77c2c", "#2a1d08"],
    };

    function planet(p) {
      const [c0, c1, c2, c3] = LOOKS[p.look] || LOOKS.slate;
      // the pull, as faint rings
      ctx.save();
      ctx.setLineDash([2 * u, 7 * u]);
      ctx.lineWidth = u;
      [1.9, 2.8, 3.8].forEach((m, i) => {
        ctx.strokeStyle = `rgba(124, 199, 232, ${0.13 - i * 0.035})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * m, 0, Math.PI * 2); ctx.stroke();
      });
      ctx.restore();
      if (p.ring) ringHalf(p, true);
      const g = ctx.createRadialGradient(p.x - p.r * 0.38, p.y - p.r * 0.42, p.r * 0.1, p.x, p.y, p.r * 1.05);
      g.addColorStop(0, c0); g.addColorStop(0.35, c1); g.addColorStop(0.75, c2); g.addColorStop(1, c3);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      // a few bands
      ctx.save();
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.clip();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = c3;
      for (let b = -2; b <= 2; b++) ctx.fillRect(p.x - p.r, p.y + b * p.r * 0.34 - p.r * 0.05, p.r * 2, p.r * 0.1);
      ctx.restore();
      if (p.ring) ringHalf(p, false);
    }
    function ringHalf(p, back) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(-0.32);
      ctx.strokeStyle = "rgba(226, 180, 92, 0.75)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r * 1.75, p.r * 0.42, 0, back ? Math.PI : 0, back ? Math.PI * 2 : Math.PI);
      ctx.stroke();
      ctx.restore();
    }

    function rock(k) {
      ctx.fillStyle = "#3a4558";
      ctx.strokeStyle = "#5b6a80";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const rr = k.r * (0.78 + ((i * 37 + k.x) % 10) / 40);
        const x = k.x + Math.cos(a) * rr, y = k.y + Math.sin(a) * rr;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    function beacon(g, now) {
      const pulse = reduce ? 0.5 : 0.5 + 0.5 * Math.sin((now - startedAt) / 380);
      ctx.strokeStyle = `rgba(226, 180, 92, ${0.25 + pulse * 0.3})`;
      ctx.lineWidth = u;
      ctx.beginPath(); ctx.arc(g.x, g.y, g.r + 8 + pulse * 6, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#e2b45c";
      ctx.lineWidth = 2 * u;
      ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "rgba(226, 180, 92, 0.12)";
      ctx.fill();
      ctx.fillStyle = "#efc777";
      ctx.beginPath(); ctx.arc(g.x, g.y, 3.5 * u, 0, Math.PI * 2); ctx.fill();
      const p = projects()[lv().project];
      const size = 13 * u;
      ctx.font = `600 ${size}px 'Chakra Petch', 'Archivo', sans-serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#e9edf3";
      const label = (p ? p.title : lv().project).toUpperCase();
      // keep the label on the board, under the beacon or above it near the bottom edge
      const half = ctx.measureText(label).width / 2;
      const lx = Math.min(Math.max(g.x, half + 8), G.W - half - 8);
      const ly = g.y + g.r + 9 + size > G.H - 6 ? g.y - g.r - 12 : g.y + g.r + 9 + size;
      ctx.fillText(label, lx, ly);
    }

    function probe(x, y, angle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(u, u);
      ctx.fillStyle = "#e9edf3";
      ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, -5); ctx.lineTo(-3, 0); ctx.lineTo(-6, 5); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    function path(points, style, dash) {
      if (!points || points.length < 2) return;
      ctx.save();
      ctx.strokeStyle = style;
      ctx.lineWidth = 1.4 * u;
      if (dash) ctx.setLineDash(dash.map((d) => d * u));
      ctx.beginPath();
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
      ctx.restore();
    }

    function preview() {
      const L = lv();
      const v = G.launchVelocity(aim.angle, aim.power);
      const s = { x: L.start.x, y: L.start.y, vx: v.vx, vy: v.vy, t: 0 };
      const pts = [[s.x, s.y]];
      for (let i = 0; i < L.preview * 2; i++) {
        if (G.step(L, s) !== "fly") { pts.push([s.x, s.y]); break; }
        if (i % 2) pts.push([s.x, s.y]);
      }
      return pts;
    }

    function draw(now = performance.now()) {
      const L = lv();
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      ctx.clearRect(0, 0, G.W, G.H);
      for (const s of stars) {
        ctx.globalAlpha = s.a;
        ctx.fillStyle = "#e9edf3";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      path(ghost, "rgba(154, 164, 181, 0.35)", [3, 6]);
      L.planets.forEach(planet);
      L.rocks.forEach(rock);
      beacon(L.target, now);
      // launch pad
      ctx.strokeStyle = "rgba(124, 199, 232, 0.5)";
      ctx.lineWidth = u;
      ctx.beginPath(); ctx.arc(L.start.x, L.start.y, 14 * u, 0, Math.PI * 2); ctx.stroke();
      if (flight) {
        path(flight.trail, "rgba(226, 180, 92, 0.85)");
        probe(flight.s.x, flight.s.y, Math.atan2(flight.s.vy, flight.s.vx));
      } else if (els.card.hidden) {
        path(preview(), "rgba(226, 180, 92, 0.7)", [4, 5]);
        probe(L.start.x, L.start.y, aim.angle);
      }
    }

    function frame(now) {
      raf = 0;
      if (flight) {
        const L = lv();
        for (let i = 0; i < 3 && flight; i++) {
          const state = G.step(L, flight.s);
          if (flight.s.t % 2 === 0) flight.trail.push([flight.s.x, flight.s.y]);
          if (state !== "fly") { flight.trail.push([flight.s.x, flight.s.y]); land(state); }
        }
      }
      draw(now);
      if (visible && (flight || !reduce)) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && visible) raf = requestAnimationFrame(frame); }

    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) kick();
      else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }).observe(canvas);
    new ResizeObserver(resize).observe(wrap);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => draw());

    loadLevel(0);
    resize();
  }
})(typeof window !== "undefined" ? window : globalThis);
