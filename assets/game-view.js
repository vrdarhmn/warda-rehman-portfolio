/* =========================================================
   DARK RELAY: what you see and hear
   Draws the simulation in assets/game.js on a 2D canvas with
   its own perspective, and runs the screens around it: the
   title, the radio, the result of each sector, the ending.
   Asteroids, planets, skies and the black hole are computed
   here once, pixel by pixel, so there are no image files.
========================================================= */

(function () {
  "use strict";
  const G = window.DarkRelay;
  const root = document.getElementById("game");
  const canvas = document.getElementById("gameCanvas");
  if (!G || !root || !canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const $ = (id) => document.getElementById(id);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const SAVE = "wr-relay-v1";
  const VIEW = 230;            // how far ahead things are drawn

  // sky: three colours from dark to bright; fog: what distance fades into; rock: tint
  const LOOK = [
    { sky: ["#120c07", "#4d3216", "#b57a35"], fog: "#33220f", rock: "#c79a68", planet: ["#6b4420", "#d9a45c"], at: [0.2, -0.16, 0.3], thick: 0.8 },
    { sky: ["#030d14", "#0c3947", "#3f9fae"], fog: "#08222c", rock: "#9db6bd", planet: ["#0e4a5c", "#8ad6d6"], at: [-0.3, -0.13, 0.42], ring: true },
    { sky: ["#050a16", "#182f52", "#6d97c9"], fog: "#0d1a30", rock: "#a9b4c6", planet: ["#2b4a78", "#e8edf5"], at: [0.32, -0.2, 0.22] },
    { sky: ["#0f0608", "#451913", "#c2572f"], fog: "#240e0c", rock: "#c29282", planet: ["#4a1710", "#ff8a4a"], at: [-0.26, -0.18, 0.34] },
    { sky: ["#040d0a", "#133a2b", "#5aa67b"], fog: "#0a1f18", rock: "#a3b5a8", planet: ["#1c4a38", "#b8e0bf"], at: [0.3, -0.16, 0.3], ring: true },
    { sky: ["#010204", "#04070d", "#0b131e"], fog: "#010204", rock: "#7cc7e8", planet: null, at: [0, 0, 0] },
    { sky: ["#080403", "#35170a", "#a8571f"], fog: "#1a0c06", rock: "#d0a384", planet: null, at: [0, -0.06, 0] },
    { sky: ["#070a0f", "#232c3a", "#8d9bb0"], fog: "#10161f", rock: "#c3ccd8", planet: ["#4b586b", "#f2f5fa"], at: [0, -0.2, 0.3], ring: true },
  ];
  const GOLD = "#e2b45c", ICE = "#7cc7e8", HOT = "#ff9e5e", GOOD = "#5cc98f", WHITE = "#e9edf3";
  const DISPLAY = '"Chakra Petch", sans-serif';

  /* ---------- noise and generated pictures ---------- */

  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const rgba = (h, a) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
  const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const hash = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  function noise(x, y, z) {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
    let u = x - X, v = y - Y, w = z - Z;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    const a = lerp(lerp(hash(X, Y, Z), hash(X + 1, Y, Z), u), lerp(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), u), v);
    const b = lerp(lerp(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), u), lerp(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), u), v);
    return lerp(a, b, w);
  }
  function fbm(x, y, z, n) { let s = 0, a = 0.5; for (let i = 0; i < n; i++) { s += a * noise(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5; } return s; }

  /** One frame of a turning asteroid: a lumpy sphere, lit from the upper left. */
  const ROCK = 128, FRAMES = 10;
  function drawRock(v, k) {
    const c = sheet(ROCK, ROCK), g = c.getContext("2d"), img = g.createImageData(ROCK, ROCK), d = img.data;
    const turn = (k / FRAMES) * TAU, cs = Math.cos(turn), sn = Math.sin(turn), seed = 11 + v * 17;
    const height = (x, y, z) => { const X = x * cs + z * sn, Z = z * cs - x * sn; return fbm(X * 1.5 + seed, y * 1.5 + seed, Z * 1.5 + seed, 3); };
    for (let j = 0; j < ROCK; j++) for (let i = 0; i < ROCK; i++) {
      const x = (i + 0.5) / ROCK * 2 - 1, y = (j + 0.5) / ROCK * 2 - 1, r = Math.hypot(x, y);
      if (r > 1) continue;
      const z = Math.sqrt(1 - r * r), h = height(x, y, z);
      const edge = 0.62 + 0.5 * height(x / (r || 1), y / (r || 1), 0);
      const cover = clamp((edge - r) * ROCK * 0.4, 0, 1);
      if (cover <= 0) continue;
      const q = r / edge, nz = Math.sqrt(Math.max(0, 1 - q * q)), e = 0.06;
      const nx = x / edge - (height(x + e, y, z) - h) * 13, ny = y / edge - (height(x, y + e, z) - h) * 13;
      const len = Math.hypot(nx, ny, nz) || 1;
      const light = Math.max(0, (-0.52 * nx - 0.62 * ny + 0.58 * nz) / len);
      const rim = Math.max(0, (0.8 * nx + 0.35 * ny) / len) * Math.pow(q, 5) * 0.4;
      const s = (0.07 + light * 1.05 + rim) * (0.55 + h * 0.85), o = (j * ROCK + i) * 4;
      d[o] = clamp(s * 235, 0, 255); d[o + 1] = clamp(s * 232, 0, 255); d[o + 2] = clamp(s * 230 + 4, 0, 255); d[o + 3] = cover * 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  }
  const raw = [[], [], []];
  let rocks = null;      // the raw frames, tinted for the current sector
  function tint(look) {
    return raw.map((frames) => frames.map((src) => {
      const c = sheet(ROCK, ROCK), g = c.getContext("2d");
      g.drawImage(src, 0, 0);
      g.globalCompositeOperation = "multiply"; g.fillStyle = look.rock; g.fillRect(0, 0, ROCK, ROCK);
      g.globalCompositeOperation = "destination-in"; g.drawImage(src, 0, 0);
      const f = sheet(ROCK, ROCK), h = f.getContext("2d");
      h.drawImage(src, 0, 0); h.globalCompositeOperation = "source-in"; h.fillStyle = look.fog; h.fillRect(0, 0, ROCK, ROCK);
      return { c, f };
    }));
  }

  function glowSprite(color) {
    const c = sheet(64, 64), g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.16, rgba(color, 0.9)); r.addColorStop(0.45, rgba(color, 0.25)); r.addColorStop(1, rgba(color, 0));
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return c;
  }
  const GLOW = { gold: glowSprite(GOLD), ice: glowSprite(ICE), hot: glowSprite(HOT), good: glowSprite(GOOD), white: glowSprite("#ffffff") };

  function puffSprite(color) {
    const n = 128, c = sheet(n, n), g = c.getContext("2d"), img = g.createImageData(n, n), col = hex(color);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = i / n * 2 - 1, y = j / n * 2 - 1, r = Math.hypot(x, y), o = (j * n + i) * 4;
      img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2];
      img.data[o + 3] = 255 * clamp(1 - r, 0, 1) * clamp(fbm(x * 2 + 5, y * 2 + 9, 1, 4) * 1.9 - 0.45, 0, 1);
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  function drawPlanet(look) {
    const n = 320, c = sheet(n, n), g = c.getContext("2d"), img = g.createImageData(n, n), lo = hex(look.planet[0]), hi = hex(look.planet[1]);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = (i / n * 2 - 1) * 1.08, y = (j / n * 2 - 1) * 1.08, r = Math.hypot(x, y), o = (j * n + i) * 4;
      if (r > 1.08) continue;
      if (r > 1) { img.data[o] = hi[0]; img.data[o + 1] = hi[1]; img.data[o + 2] = hi[2]; img.data[o + 3] = 90 * Math.pow(1 - (r - 1) / 0.08, 2) * clamp(0.4 - x * 0.6 - y * 0.6, 0, 1); continue; }
      const z = Math.sqrt(1 - r * r), warp = fbm(x * 2 + 3, y * 3, z * 2, 3);
      const band = fbm(x * 0.9 + warp, y * 5 + warp * 1.6, z * 0.9 + 4, 4);
      const light = clamp(-0.62 * x - 0.55 * y + 0.5 * z, 0, 1), t = clamp(band * 1.7 - 0.35, 0, 1), s = 0.02 + light * 1.05, haze = Math.pow(1 - z, 3) * light * 0.8;
      for (let k = 0; k < 3; k++) img.data[o + k] = clamp(lerp(lo[k], hi[k], t) * s + hi[k] * haze, 0, 255);
      img.data[o + 3] = 255 * clamp((1 - r) * 80, 0, 1);
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  function drawSky(i, look) {
    const w = 480, h = 300, c = sheet(w, h), g = c.getContext("2d"), img = g.createImageData(w, h), [a, b, d] = look.sky.map(hex);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / 110, v = y / 110, q = fbm(u + i * 7, v + 2, 3, 3), n = fbm(u + q * 1.8 + i * 5, v + q * 1.4, 7 + i, 4);
      const t = clamp(n * 2.5 - 0.85, 0, 1), k = clamp(n * 3.6 - 2.05, 0, 1) * 0.65, o = (y * w + x) * 4;
      for (let e = 0; e < 3; e++) img.data[o + e] = lerp(lerp(a[e], b[e], t), d[e], k);
      img.data[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** The black hole: a shadow, the thin bright ring around it, and its disc bent over the top. */
  function drawHole() {
    const n = 640, c = sheet(n, n), g = c.getContext("2d"), img = g.createImageData(n, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = (i / n * 2 - 1) * 4, y = (j / n * 2 - 1) * 4, r = Math.hypot(x, y), o = (j * n + i) * 4;
      let heat = 0;
      heat += Math.exp(-Math.pow((r - 1.07) / 0.05, 2)) * 1.1;
      const halo = r > 1.06 ? clamp((r - 1.06) / 0.08, 0, 1) * Math.exp(-(r - 1.08) * 2.4) * (0.55 + 0.6 * noise(r * 9, x / r * 2 + 9, y / r * 2 + 9)) : 0;
      heat += halo * 0.75;
      const er = Math.hypot(x, y * 7.5), front = er > 1.2 && er < 3.9 ? clamp((er - 1.2) / 0.45, 0, 1) * Math.pow(clamp((3.9 - er) / 2.7, 0, 1), 1.4) * (0.6 + 0.6 * noise(er * 7, x / er * 1.6 + 8, y * 7.5 / er * 1.6 + 8)) : 0;
      heat += front * 1.35 * Math.max(clamp((y + 0.03) / 0.06, 0, 1), clamp((r - 1.0) / 0.08, 0, 1));
      heat *= 1 - x * 0.16;
      const solid = clamp((1.05 - r) / 0.03, 0, 1), al = clamp(Math.max(solid, heat * 1.1), 0, 1);
      img.data[o] = clamp(heat * 300, 0, 255); img.data[o + 1] = clamp(heat * 190 - 12, 0, 255); img.data[o + 2] = clamp(heat * 120 - 34, 0, 255); img.data[o + 3] = al * 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  const art = [];
  function artFor(i) {
    if (!art[i]) { const L = LOOK[i]; art[i] = { sky: drawSky(i, L), planet: L.planet ? drawPlanet(L) : i === 6 ? drawHole() : null, puff: puffSprite(i === 5 ? "#0a1420" : L.sky[2]) }; }
    return art[i];
  }
  let ready = false;
  /** Draw the asteroids a few at a time, so scrolling past the game never stutters. */
  function prepare(done) {
    const jobs = [];
    for (let k = 0; k < FRAMES; k++) for (let v = 0; v < 3; v++) jobs.push([v, k]);
    (function next() {
      const end = performance.now() + 9;
      while (jobs.length && performance.now() < end) { const [v, k] = jobs.shift(); raw[v][k] = drawRock(v, k); }
      if (jobs.length) setTimeout(next, 0); else { ready = true; done(); }
    })();
  }

  /* ---------- state ---------- */

  const none = () => Array(8).fill(0);
  let save = { stars: none(), best: none(), got: none() };
  try {
    const s = JSON.parse(localStorage.getItem(SAVE));
    if (s && Array.isArray(s.stars) && s.stars.length === 8) {
      const list = (v) => (Array.isArray(v) ? v : []).concat(none()).slice(0, 8);
      save = { stars: s.stars.map((n) => clamp(n | 0, 0, 3)), best: list(s.best).map((n) => Math.max(0, n | 0)), got: list(s.got).map((n) => n & 3) };
      // older saves kept a count, not which cores
      save.got = save.got.map((g, i) => (save.stars[i] === 3 ? 3 : save.stars[i] === 2 && !g ? 1 : g));
    }
  } catch (e) { /* storage blocked, or an old value */ }
  const store = () => { try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch (e) { /* storage blocked */ } };

  /** Every station is open from the start; the Echo waits until three are back. */
  const locked = (i) => i === 7 && !save.stars[7] && save.stars.filter(Boolean).length < 3;

  let W = 960, H = 540, F = 500, ratio = 1, quality = 1;
  let mode = "title";          // title, fly, dock, lost, card, pause
  let s = G.newState(0), sector = 0;
  const losses = none();
  let time = 0, modeT = 0, shake = 0, flash = 0, slow = 0, bank = 0, pitch = 0, wide = 0, camX = 0, camY = 0;
  let bits = [], pops = [], said = 0, sayUntil = 0, factUntil = 0, ping = 0, pingZ = 0, trail = [];
  let dust = Array.from({ length: 90 }, () => ({ x: (Math.random() - 0.5) * 46, y: (Math.random() - 0.5) * 30, z: Math.random() * 120 }));
  let puffs = Array.from({ length: 14 }, () => ({ x: (Math.random() - 0.5) * 60, y: (Math.random() - 0.5) * 34, z: Math.random() * 220, r: 9 + Math.random() * 12 }));
  const stars = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), m: Math.random() }));

  /* ---------- drawing ---------- */

  const camZ = () => s.z - 9;
  let midY = 0.52;
  function at(x, y, z) { const d = Math.max(0.4, z - camZ()), k = F / d; return { x: W / 2 + (x - camX) * k, y: H * midY + (y - camY) * k, k, d }; }
  function glow(img, x, y, r, a = 1) { if (r < 0.4 || a <= 0.01) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(img, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; }
  const add = (fn) => { ctx.globalCompositeOperation = "lighter"; fn(); ctx.globalCompositeOperation = "source-over"; };

  // how strongly distance hides something, 0 near to 1 far
  function haze(d) { const t = LOOK[sector].thick; return t ? clamp((d - 34) / 105, 0, 1) : clamp((d - 110) / (VIEW - 110), 0, 1); }
  // lights out: only what the last ping passed, or what is close, can be seen
  function seen(z) {
    if (sector !== 5) return 1;
    const d = z - s.z, near = clamp(1 - d / 26, 0, 0.75);
    const since = (pingZ - d) / 105;
    return Math.max(near, since > 0 ? Math.exp(-since * 1.25) : 0, pingZ - d < 0 && pingZ - d > -5 ? 1 : 0);
  }

  function backdrop() {
    const look = LOOK[sector], a = artFor(sector), ox = -camX * 0.012 * W * 0.35, oy = -camY * 0.012 * H * 0.5;
    ctx.drawImage(a.sky, -W * 0.08 + ox * 0.5, -H * 0.08 + oy * 0.5, W * 1.16, H * 1.16);
    ctx.fillStyle = "#fff";
    for (const p of stars) { ctx.globalAlpha = (0.15 + p.m * 0.7) * (look.thick ? 0.25 : 1); const r = p.m > 0.94 ? 1.9 : 1.1; ctx.fillRect(p.x * W * 1.06 + ox * 0.6 - W * 0.03, p.y * H * 1.06 + oy * 0.6 - H * 0.03, r, r); }
    ctx.globalAlpha = 1;
    const S = Math.min(W, H * 1.5);
    if (sector === 6) {
      const r = S * 0.62 * (1 + 0.25 * clamp(s.z / s.length, 0, 1)), x = W / 2 + ox + s.pull * W * 0.028, y = H * 0.4 + oy;
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.16 + s.pull * 0.012); ctx.drawImage(a.planet, -r, -r, r * 2, r * 2); ctx.restore();
    } else if (a.planet) {
      const r = S * look.at[2] * 0.62, x = W / 2 + look.at[0] * W + ox, y = H * 0.5 + look.at[1] * H + oy;
      ctx.globalAlpha = look.thick ? 0.55 : 1;
      const ring = (front) => {
        ctx.save(); ctx.translate(x, y); ctx.rotate(-0.32); ctx.scale(1, 0.24); ctx.beginPath(); ctx.rect(-r * 3, front ? 0 : -r * 9, r * 6, r * 9); ctx.clip();
        for (const [q, w, al] of [[1.45, 0.13, 0.5], [1.66, 0.2, 0.32], [1.9, 0.07, 0.45]]) { ctx.beginPath(); ctx.arc(0, 0, r * q, 0, TAU); ctx.lineWidth = r * w; ctx.strokeStyle = rgba(look.planet[1], al); ctx.stroke(); }
        ctx.restore();
      };
      if (look.ring) ring(false);
      ctx.drawImage(a.planet, x - r * 1.08, y - r * 1.08, r * 2.16, r * 2.16);
      if (look.ring) ring(true);
      ctx.globalAlpha = 1;
    }
  }

  function speedLines() {
    const v = s.speed / G.SPEED, len = (calm.matches ? 0.6 : 1.4) * v * v;
    ctx.lineCap = "round"; ctx.strokeStyle = sector === 0 ? "#f0cf9a" : "#dbe8f5";
    for (const p of dust) {
      while (p.z < s.z - 6) { p.z += 126; p.x = camX + (Math.random() - 0.5) * 46; p.y = camY + (Math.random() - 0.5) * 30; }
      if (p.z > s.z + 150) p.z = s.z + Math.random() * 120;
      const a = at(p.x, p.y, p.z), b = at(p.x, p.y, p.z + len);
      ctx.globalAlpha = clamp(1.1 - a.d / 120, 0, 0.55) * (sector === 5 ? 0.35 : 1); ctx.lineWidth = clamp(a.k * 0.03, 0.6, 2.4);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  /** Runway lamps down both sides: they make the speed readable. */
  function lamps() {
    if (sector === 5) return;
    add(() => {
      for (let z = Math.ceil(s.z / 30) * 30; z < s.z + 190; z += 30) for (const side of [-1, 1]) {
        const p = at(side * 15, 8.5, z), a = clamp(1 - p.d / 190, 0, 1);
        glow(GLOW.gold, p.x, p.y, p.k * 0.75, a * 0.8);
      }
    });
  }

  function drawRockAt(o) {
    const p = at(o.x, o.y, o.z); if (p.d < 1.2) return;
    const vis = seen(o.z), r = o.r * p.k * 1.32; if (vis < 0.02 || r < 0.5) return;
    if (p.x + r < 0 || p.x - r > W || p.y + r < 0 || p.y - r > H) return;
    const frames = rocks && rocks[o.v]; if (!frames || !frames.length) return;
    const k = Math.floor((((o.rot + time * o.spin) / TAU) % 1 + 1) * FRAMES) % FRAMES, f = haze(p.d), close = clamp((p.d - 1.2) / 4, 0, 1);
    ctx.globalAlpha = vis * close * clamp((VIEW - p.d) / 30, 0, 1);
    ctx.drawImage(frames[k].c, p.x - r, p.y - r, r * 2, r * 2);
    if (f > 0.02 && sector !== 5) { ctx.globalAlpha *= f; ctx.drawImage(frames[k].f, p.x - r, p.y - r, r * 2, r * 2); }
    if (o.iron) { ctx.globalAlpha = vis * close * 0.85; ctx.strokeStyle = HOT; ctx.lineWidth = Math.max(1, p.k * 0.12); for (let n = 0; n < 3; n++) { const t = time * 0.4 + n * TAU / 3; ctx.beginPath(); ctx.arc(p.x, p.y, o.r * p.k * 1.12, t, t + 1.1); ctx.stroke(); } }
    ctx.globalAlpha = 1;
  }
  function shapeDiamond(x, y, r, spin) {
    const w = r * (0.35 + 0.65 * Math.abs(Math.cos(spin)));
    ctx.beginPath(); ctx.moveTo(x, y - r * 1.35); ctx.lineTo(x + w, y); ctx.lineTo(x, y + r * 1.35); ctx.lineTo(x - w, y); ctx.closePath();
  }
  function drawCore(o) {
    const p = at(o.x, o.y, o.z), a = clamp((VIEW - p.d) / 50, 0, 1), r = p.k * 0.95;
    add(() => glow(GLOW.ice, p.x, p.y, Math.max(r * 3.4, 16 * a), 0.75 * a));
    ctx.globalAlpha = a; shapeDiamond(p.x, p.y, r, time * 2.2); ctx.fillStyle = "#bfe6f7"; ctx.fill(); ctx.lineWidth = Math.max(1, r * 0.12); ctx.strokeStyle = "#fff"; ctx.stroke();
    // a bracket around it, so it can be found from far away
    const q = Math.max(r * 2.1, 13), t = 0.3; ctx.strokeStyle = ICE; ctx.lineWidth = 2;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(p.x + i * q, p.y + j * q * (1 - t)); ctx.lineTo(p.x + i * q, p.y + j * q); ctx.lineTo(p.x + i * q * (1 - t), p.y + j * q); ctx.stroke(); }
    if (p.d > 14) { ctx.font = `600 13px ${DISPLAY}`; ctx.textAlign = "center"; ctx.fillStyle = "#cfeaf7"; ctx.fillText("Data core", p.x, p.y + q + 17); }
    ctx.globalAlpha = 1;
  }
  function drawCell(o) {
    const p = at(o.x, o.y, o.z), r = p.k * 0.8, a = clamp((VIEW - p.d) / 60, 0, 1);
    add(() => glow(GLOW.good, p.x, p.y, r * 3, 0.7 * a));
    ctx.globalAlpha = a; ctx.fillStyle = "#d9f7e6"; const t = r * 0.32;
    ctx.fillRect(p.x - t, p.y - r, t * 2, r * 2); ctx.fillRect(p.x - r, p.y - t, r * 2, t * 2); ctx.globalAlpha = 1;
  }
  function drawGate(o) {
    const p = at(o.x, o.y, o.z); if (p.d < 1) return;
    const a = clamp((VIEW - p.d) / 70, 0, 1) * clamp(p.d / 7, 0, 1), r = o.r * p.k, passed = o.z < s.z, col = passed ? (o.hit ? GOOD : "#5b6474") : GOLD;
    ctx.save(); ctx.translate(p.x, p.y); ctx.globalAlpha = a;
    ctx.strokeStyle = rgba(col, 0.25); ctx.lineWidth = r * 0.3; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.4, r * 0.09); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.rotate(time * 0.8 + o.n); ctx.lineWidth = Math.max(1, r * 0.05); ctx.strokeStyle = "#fff3d6";
    for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(0, 0, r * 1.16, k * TAU / 6, k * TAU / 6 + 0.5); ctx.stroke(); }
    ctx.restore();
    if (!passed) add(() => { for (let k = 0; k < 6; k++) { const t = time * 0.8 + o.n + k * TAU / 6; glow(GLOW.gold, p.x + Math.cos(t) * r, p.y + Math.sin(t) * r, r * 0.3, a * 0.8); } });
  }
  /** A flat panel in the world, from its corners. */
  function slab(x0, y0, x1, y1, z) { const a = at(x0, y0, z), b = at(x1, y1, z); return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y, k: a.k, d: a.d }; }

  function drawSource(o) {
    const d = o.z - camZ(); if (d < 1.2) return;
    const a = clamp((VIEW - d) / 60, 0, 1) * clamp((d - 1.2) / 8, 0, 1), q = slab(-15, -8.5, 15, 8.5, o.z), c = at(0, 0, o.z);
    ctx.globalAlpha = a;
    ctx.beginPath(); ctx.rect(q.x, q.y, q.w, q.h);
    for (const x of G.HOLES) { const h = at(x, 0, o.z); ctx.moveTo(h.x + G.HOLE_R * h.k, h.y); ctx.arc(h.x, h.y, G.HOLE_R * h.k, 0, TAU, true); }
    ctx.fillStyle = "rgba(20,36,62,0.9)"; ctx.fill("evenodd");
    // ruled lines, like a page
    ctx.save(); ctx.clip("evenodd"); ctx.strokeStyle = "rgba(143,178,222,0.28)"; ctx.lineWidth = Math.max(0.6, c.k * 0.05);
    for (let y = -8; y <= 8; y += 1.25) { const l = at(-13.5, y, o.z), r = at(y % 2.5 ? 13.5 : 9, y, o.z); ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(r.x, r.y); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = "#8fb2de"; ctx.lineWidth = Math.max(1, c.k * 0.1); ctx.strokeRect(q.x, q.y, q.w, q.h);
    G.HOLES.forEach((x, h) => {
      const p = at(x, 0, o.z), passed = o.z < s.z, col = passed ? (h === o.pick ? GOOD : HOT) : "#e8f0fb";
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.2, p.k * 0.16); ctx.beginPath(); ctx.arc(p.x, p.y, G.HOLE_R * p.k, 0, TAU); ctx.stroke();
      if (d < 40) { ctx.font = `600 ${Math.min(30, p.k * 0.8)}px ${DISPLAY}`; ctx.textAlign = "center"; ctx.fillStyle = col; ctx.fillText(o.labels[h], p.x, p.y - (G.HOLE_R + 0.7) * p.k, 5.8 * p.k); }
    });
    ctx.globalAlpha = 1;
  }
  /** The three choices, large and in order, long before the wall itself is readable. */
  /** Big labels along the top, each tied to its opening or panel, so there is time to read them. */
  function chips(o, items, far, alpha) {
    const d = o.z - s.z; if (alpha === undefined && (d > far || d < 34)) return;
    const a = alpha === undefined ? clamp((far - d) / 14, 0, 1) * clamp((d - 34) / 16, 0, 1) : alpha, small = W < 560, low = H < 460, size = small || low ? 15 : 19, w = small ? Math.min(112, W * 0.3) : sector === 4 && W > 900 ? 236 : 168, tall = small && sector === 4, h = low ? 28 : tall ? 48 : small ? 34 : 42, gap = small ? 6 : 16, y = chipY();
    ctx.textAlign = "center";
    items.forEach((it, k) => {
      if (it.gone) return;
      const x = W / 2 + (k - (items.length - 1) / 2) * (w + gap), to = at(it.x, it.y, o.z), tone = it.tone || "#8fb2de";
      ctx.globalAlpha = a; ctx.strokeStyle = tone; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(to.x, to.y - it.r * to.k); ctx.stroke();
      ctx.fillStyle = "rgba(8,14,26,0.9)"; ctx.fillRect(x - w / 2, y, w, h);
      if (it.fill) { ctx.fillStyle = "rgba(226,180,92,0.45)"; ctx.fillRect(x - w / 2, y, w * it.fill, h); }
      ctx.strokeRect(x - w / 2 + 0.5, y + 0.5, w - 1, h - 1);
      ctx.fillStyle = it.tone || WHITE; ctx.font = `600 ${size}px ${DISPLAY}`; 
      // a request too long for a phone's narrow label goes on two lines
      const words = it.text.split(" "), cutAt = tall && ctx.measureText(it.text).width > w - 12 ? Math.ceil(words.length / 2) : 0;
      if (cutAt) { ctx.fillText(words.slice(0, cutAt).join(" "), x, y + h / 2 - 3, w - 8); ctx.fillText(words.slice(cutAt).join(" "), x, y + h / 2 + size, w - 8); }
      else ctx.fillText(it.text, x, y + h / 2 + size * 0.35, w - 12);
    });
    ctx.globalAlpha = 1;
  }
  const chipY = () => (sector >= 2 && sector <= 4 ? (H < 460 ? 84 : W < 680 ? 168 : 132) : H * (W < 560 ? 0.22 : 0.19));
  const wave = () => s.objs.filter((q) => q.k === "drone" && q.born && !q.gone && !q.dead);
  function signs() {
    const drones = wave();
    if (drones.length) {
      // a stopped drone leaves its place empty, so the others keep theirs
      const slots = [-6.4, 0, 6.4].map((x) => drones.find((q) => q.hx === x)), t = drones[0].born;
      chips(drones[0], slots.map((q, k) => (q ? { text: q.text, x: q.x, y: q.y, r: 1.2, fill: 1 - q.hp / G.DRONE_HP } : { text: "", x: 0, y: 0, r: 0, gone: true, k })), 0, clamp(t * 4, 0, 1) * clamp((G.WAVE - t) * 4, 0, 1));
      return;
    }
    const o = s.objs.find((q) => (q.k === "source" || q.k === "wall") && q.z > s.z); if (!o) return;
    if (o.k === "source") chips(o, o.labels.map((text, k) => ({ text, x: G.HOLES[k], y: 0, r: G.HOLE_R })), 172);
    else chips(o, o.steps.map((q) => ({ text: q.hp <= 0 ? (o.open && q.cell === o.bad ? "open" : "passed") : q.name, ...G.cellPos(q.cell), r: G.PH / 2, fill: q.hp > 0 ? 1 - q.hp / G.PANEL_HP : 0, tone: q.hp > 0 ? "" : o.open && q.cell === o.bad ? GOLD : GOOD })), 188);
  }
  function drawWall(o) {
    const d = o.z - camZ(); if (d < 1.2) return;
    const a = clamp((VIEW - d) / 60, 0, 1) * clamp((d - 1.2) / 8, 0, 1), past = o.z < s.z;
    for (let n = 0; n < 15; n++) {
      if ((n === o.bad && o.open) || o.broken === n) continue;
      const c = G.cellPos(n), step = o.steps.find((q) => q.cell === n), q = slab(c.x - G.PW / 2 + 0.12, c.y - G.PH / 2 + 0.12, c.x + G.PW / 2 - 0.12, c.y + G.PH / 2 - 0.12, o.z);
      const passed = step && step.hp <= 0, tone = !step ? "rgba(112,126,150,0.35)" : passed ? GOOD : past && n === o.bad ? HOT : WHITE;
      ctx.globalAlpha = a; ctx.fillStyle = step ? "rgba(46,58,80,0.96)" : "rgba(17,22,32,0.94)"; ctx.fillRect(q.x, q.y, q.w, q.h);
      ctx.strokeStyle = tone; ctx.lineWidth = Math.max(1, q.k * (step ? 0.14 : 0.05)); ctx.strokeRect(q.x, q.y, q.w, q.h);
      if (!step) continue;
      if (step.hp < G.PANEL_HP && !passed) { ctx.fillStyle = "rgba(226,180,92,0.85)"; ctx.fillRect(q.x, q.y + q.h * (step.hp / G.PANEL_HP), q.w, q.h * (1 - step.hp / G.PANEL_HP)); }
      if (d < 70) { ctx.font = `600 ${Math.min(40, q.k * 0.95)}px ${DISPLAY}`; ctx.textAlign = "center"; ctx.fillStyle = tone; ctx.fillText(step.name, q.x + q.w / 2, q.y + q.h / 2 + q.k * 0.3); }
    }
    if (o.open) { const c = G.cellPos(o.bad), q = slab(c.x - G.PW / 2, c.y - G.PH / 2, c.x + G.PW / 2, c.y + G.PH / 2, o.z); ctx.globalAlpha = a; ctx.strokeStyle = GOLD; ctx.lineWidth = Math.max(2, q.k * 0.18); ctx.strokeRect(q.x, q.y, q.w, q.h); add(() => glow(GLOW.gold, q.x + q.w / 2, q.y + q.h / 2, q.w, a * 0.5)); }
    ctx.globalAlpha = 1;
  }
  function drawDrone(o) {
    const p = at(o.x, o.y, o.z), k = p.k, a = clamp((VIEW - p.d) / 50, 0, 1); ctx.save(); ctx.translate(p.x, p.y); ctx.globalAlpha = a;
    ctx.rotate(Math.sin(time * 2 + o.ph) * 0.25);
    ctx.fillStyle = "#27382f"; ctx.strokeStyle = "#a9d8b9"; ctx.lineWidth = Math.max(1, k * 0.07);
    for (const m of [-1, 1]) { ctx.beginPath(); ctx.moveTo(m * k * 0.5, -k * 0.2); ctx.lineTo(m * k * 1.9, -k * 0.85); ctx.lineTo(m * k * 1.6, k * 0.1); ctx.lineTo(m * k * 1.9, k * 0.85); ctx.lineTo(m * k * 0.5, k * 0.35); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); for (let n = 0; n < 6; n++) ctx.lineTo(Math.cos(n * TAU / 6) * k * 0.85, Math.sin(n * TAU / 6) * k * 0.85); ctx.closePath(); ctx.fillStyle = "#3a5246"; ctx.fill(); ctx.stroke();
    ctx.fillStyle = o.hot ? "#fff" : HOT; ctx.beginPath(); ctx.arc(0, 0, k * 0.34, 0, TAU); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
    add(() => glow(GLOW.hot, p.x, p.y, k * (o.hot ? 2.6 : 1.3), a));
  }

  // the ship: a handful of triangles, lit and sorted. x right, y down, z forward
  const V = [[0, 0.02, 2.3], [0, -0.42, -0.5], [-0.46, 0.06, -0.7], [0.46, 0.06, -0.7], [0, 0.3, -0.6], [-0.3, 0.02, 0.5], [0.3, 0.02, 0.5], [-1.95, 0.3, -1.25], [1.95, 0.3, -1.25], [-0.5, 0.08, -1.15], [0.5, 0.08, -1.15], [-0.42, -0.95, -1.4], [0.42, -0.95, -1.4], [-0.3, -0.16, -0.5], [0.3, -0.16, -0.5], [0, -0.2, -1.2], [-1.95, 0.24, -0.35], [1.95, 0.24, -0.35], [0, -0.3, 0.75]];
  const T = [[0, 18, 5, 0], [0, 6, 18, 0], [18, 1, 5, 2], [18, 6, 1, 2], [5, 1, 2, 0], [6, 3, 1, 0], [0, 5, 4, 0], [0, 4, 6, 0], [5, 2, 4, 0], [6, 4, 3, 0], [1, 15, 2, 0], [1, 3, 15, 0], [2, 15, 4, 3], [3, 4, 15, 3], [5, 7, 9, 0], [6, 10, 8, 0], [5, 16, 7, 1], [6, 8, 17, 1], [13, 11, 9, 1], [14, 10, 12, 1]];
  const PAINT = { me: [[226, 231, 240], [226, 180, 92], [70, 130, 165], [60, 66, 80]], echo: [[120, 140, 165], [124, 199, 232], [235, 245, 255], [40, 50, 66]] };
  function drawShip(x, y, z, roll, nose, paint, size, flip) {
    const cr = Math.cos(roll), sr = Math.sin(roll), cp = Math.cos(nose), sp = Math.sin(nose), dir = flip ? -1 : 1;
    const pts = V.map(([a, b, c]) => { const y1 = b * cp - c * sp, z1 = b * sp + c * cp, X = (a * cr - y1 * sr) * size, Y = (a * sr + y1 * cr) * size, Z = z1 * size * dir; return { w: [X, Y, Z], s: at(x + X, y + Y, z + Z) }; });
    T.map(([a, b, c, m]) => ({ a: pts[a], b: pts[b], c: pts[c], m, z: pts[a].w[2] + pts[b].w[2] + pts[c].w[2] })).sort((p, q) => q.z - p.z).forEach((f) => {
      const u = f.b.w.map((n, i) => n - f.a.w[i]), v = f.c.w.map((n, i) => n - f.a.w[i]);
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map((e) => e / l); if (n[2] > 0) n = n.map((e) => -e);
      const light = 0.3 + 0.78 * Math.max(0, -0.4 * n[0] - 0.78 * n[1] - 0.42 * n[2]), c = PAINT[paint][f.m];
      ctx.fillStyle = ctx.strokeStyle = `rgb(${c.map((e) => Math.min(255, e * light) | 0).join(",")})`; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(f.a.s.x, f.a.s.y); ctx.lineTo(f.b.s.x, f.b.s.y); ctx.lineTo(f.c.s.x, f.c.s.y); ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    return pts;
  }
  function drawMe() {
    if (s.status === "lost" || (s.inv > 0 && Math.floor(time * 14) % 2 && !calm.matches)) return;
    // engine trails
    add(() => { ctx.lineCap = "butt"; for (const m of [0, 1]) for (let k = 1; k < trail.length; k++) { const a = trail[k - 1][m], b = trail[k][m]; if (b.z < camZ() + 1.6) break; const p = at(a.x, a.y, a.z), q = at(b.x, b.y, b.z); ctx.globalAlpha = 0.42 * Math.pow(1 - k / trail.length, 1.6); ctx.strokeStyle = s.boosting ? "#ffd58a" : "#8fd3f0"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } ctx.globalAlpha = 1; });
    const pts = drawShip(s.x, s.y, s.z, bank, pitch + 0.2, "me", 0.74);
    trail.unshift([7, 8].map((n) => ({ x: s.x + pts[n].w[0], y: s.y + pts[n].w[1], z: s.z + pts[n].w[2] }))); trail.length = Math.min(trail.length, 9);
    const e = pts[15].s, f = (s.boosting ? 1.15 : 0.55) * (0.9 + Math.random() * 0.2) * e.k;
    add(() => { glow(s.boosting ? GLOW.gold : GLOW.ice, e.x, e.y, f, 0.95); glow(GLOW.white, e.x, e.y, f * 0.35, 1); if (s.inv > 0) glow(GLOW.hot, e.x, e.y, e.k * 2.6, 0.4); });
  }
  function sight() {
    if (mode !== "fly") return;
    ctx.strokeStyle = GOLD;
    for (const [d, r, a] of [[26, 0.75, 0.9], [52, 0.75, 0.5]]) { const p = at(s.x, s.y, s.z + d), q = r * p.k; ctx.globalAlpha = a; ctx.lineWidth = 1.6; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(p.x + i * q, p.y + j * q * 0.45); ctx.lineTo(p.x + i * q, p.y + j * q); ctx.lineTo(p.x + i * q * 0.45, p.y + j * q); ctx.stroke(); } }
    ctx.globalAlpha = 1;
  }

  function drawStation() {
    if (s.length > 9000) return;
    const z = s.length + 52, p = at(0, -1, z); if (p.d > 2200) return;
    const on = mode === "dock" ? clamp((modeT - 0.35) * 2, 0, 1) : 0, k = p.k * 1.05, a = clamp(1.6 - p.d / 1400, 0.25, 1);
    ctx.save(); ctx.translate(p.x, p.y); ctx.globalAlpha = a; ctx.lineJoin = "round";
    const body = on ? "#5d6880" : "#333c4d", edge = on ? "#f0d9a8" : "#7a879c";
    ctx.strokeStyle = edge; ctx.lineWidth = Math.max(0.7, k * 0.12);
    for (const m of [-1, 1]) {
      ctx.fillStyle = "#4b5668"; ctx.fillRect(m > 0 ? k * 3 : -k * 11, -k * 0.35, k * 8, k * 0.7);
      for (const v of [-1, 1]) for (let n = 0; n < 3; n++) { const x = m * (6.2 + n * 1.9) * k - k * 0.8, y = v > 0 ? k * 0.7 : -k * 4.2; ctx.fillStyle = on ? "#31557a" : "#1b2a3d"; ctx.fillRect(x, y, k * 1.6, k * 3.5); ctx.strokeRect(x, y, k * 1.6, k * 3.5); }
    }
    ctx.lineWidth = Math.max(1, k * 0.9); ctx.strokeStyle = body; ctx.beginPath(); ctx.arc(0, 0, k * 5, 0, TAU); ctx.stroke();
    ctx.lineWidth = Math.max(0.7, k * 0.12); ctx.strokeStyle = edge; for (const r of [4.5, 5.5]) { ctx.beginPath(); ctx.arc(0, 0, k * r, 0, TAU); ctx.stroke(); }
    ctx.rotate(time * 0.12); ctx.lineWidth = Math.max(0.8, k * 0.35); ctx.strokeStyle = body; for (let n = 0; n < 3; n++) { ctx.beginPath(); ctx.moveTo(Math.cos(n * TAU / 6) * k * 4.6, Math.sin(n * TAU / 6) * k * 4.6); ctx.lineTo(-Math.cos(n * TAU / 6) * k * 4.6, -Math.sin(n * TAU / 6) * k * 4.6); ctx.stroke(); }
    ctx.fillStyle = body; ctx.beginPath(); for (let n = 0; n < 8; n++) ctx.lineTo(Math.cos(n * TAU / 8) * k * 2.2, Math.sin(n * TAU / 8) * k * 2.2); ctx.closePath(); ctx.fill(); ctx.lineWidth = Math.max(0.7, k * 0.12); ctx.strokeStyle = edge; ctx.stroke();
    ctx.fillStyle = on ? GOLD : "#10151e"; ctx.beginPath(); ctx.arc(0, 0, k * 1.1, 0, TAU); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
    add(() => {
      if (on) { for (let n = 0; n < 16; n++) { const t = n * TAU / 16 + time * 0.12; glow(GLOW.gold, p.x + Math.cos(t) * k * 5, p.y + Math.sin(t) * k * 5, k * 0.7, on); } glow(GLOW.gold, p.x, p.y, k * 9, on * 0.8); }
      else glow(GLOW.hot, p.x, p.y - k * 2.6, Math.max(5, k * 0.8), Math.sin(time * 5) > 0 ? 1 : 0.15);
    });
    if (on && !calm.matches) { const r = (modeT - 0.35) * W * 0.9; ctx.strokeStyle = GOLD; ctx.globalAlpha = clamp(1.1 - (modeT - 0.35), 0, 0.8); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    if (mode === "fly" && p.d < 420) { ctx.font = `600 14px ${DISPLAY}`; ctx.textAlign = "center"; ctx.fillStyle = WHITE; ctx.fillText(`${G.SECTORS[sector].station}, offline`, p.x, p.y + k * 6 + 18); }
  }

  /**
   * The rules move 60 times a second, but a screen can draw 120 or 144. Draw everything where it
   * will be by now, a fraction of a step on, then put it back so the rules never notice.
   */
  function ahead(t) {
    if (!(t > 0) || (mode !== "fly" && mode !== "title") || s.status !== "fly") return () => {};
    const back = [], move = (o, x, y, z) => { back.push(o, o.x, o.y, o.z); o.x += x * t; o.y += y * t; o.z += z * t; };
    move(s, s.vx, s.vy, s.speed);
    for (const q of s.shots) move(q, q.vx, q.vy, q.vz);
    for (const q of s.foes) move(q, q.vx, q.vy, q.vz);
    for (const o of s.objs) if (o.k === "drone" && o.born && !o.gone) move(o, 0, 0, s.speed);
    if (s.boss && s.boss.hp > 0) move(s.boss, 0, 0, s.speed);
    return () => { for (let k = 0; k < back.length; k += 4) { const o = back[k]; o.x = back[k + 1]; o.y = back[k + 2]; o.z = back[k + 3]; } };
  }
  function render() {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    if (shake > 0 && !calm.matches) ctx.translate((Math.random() - 0.5) * shake * 26, (Math.random() - 0.5) * shake * 26);
    midY = lerp(midY, mode === "title" ? 0.24 : 0.52, mode === "title" ? 1 : 0.06);
    F = clamp(H * 0.9, W * 0.5, W * 1.3) * (1 - wide * 0.16);
    camX = s.x * 0.74; camY = s.y * 0.74 - 0.9;
    backdrop(); drawStation(); lamps(); speedLines();
    const look = LOOK[sector], puff = artFor(sector).puff;
    for (const f of puffs) if (f.z < s.z - 4) { f.z += 225; f.x = (Math.random() - 0.5) * 60; f.y = (Math.random() - 0.5) * 34; } else if (f.z > s.z + 240) f.z = s.z + Math.random() * 220;

    const list = [];
    for (const o of s.objs) if (o.z < s.z + VIEW && o.z > camZ() + 1) list.push(o);
    for (const q of s.shots) if (q.life > 0) list.push({ k: "shot", z: q.z, q });
    for (const q of s.foes) if (q.z > camZ() + 1) list.push({ k: "foe", z: q.z, q });
    for (const b of bits) if (b.z > camZ() + 0.6) list.push({ k: "bit", z: b.z, b });
    for (const f of puffs) list.push({ k: "puff", z: f.z, f });
    if (s.boss && s.boss.hp > 0) list.push({ k: "echo", z: s.boss.z });
    list.push({ k: "me", z: s.z });
    list.sort((a, b) => b.z - a.z);
    for (const o of list) {
      if (o.k === "rock") drawRockAt(o);
      else if (o.k === "light") { const p = at(o.x, o.y, o.z), a = clamp((VIEW - p.d) / 80, 0, 1); add(() => { glow(GLOW.gold, p.x, p.y, Math.max(3, p.k * 0.85), a); glow(GLOW.white, p.x, p.y, p.k * 0.24, a); }); }
      else if (o.k === "core") drawCore(o); else if (o.k === "cell") drawCell(o); else if (o.k === "gate") drawGate(o);
      else if (o.k === "source") drawSource(o); else if (o.k === "wall") drawWall(o); else if (o.k === "drone") { if (o.born) drawDrone(o); }
      else if (o.k === "shot") { const q = o.q, a = at(q.x, q.y, q.z), b = at(q.x, q.y, q.z + 5); add(() => { ctx.lineCap = "round"; ctx.strokeStyle = GOLD; ctx.lineWidth = Math.max(1.6, a.k * 0.16); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); glow(GLOW.gold, a.x, a.y, Math.max(4, a.k * 0.5), 0.9); }); }
      else if (o.k === "foe") { const p = at(o.q.x, o.q.y, o.q.z); add(() => { glow(GLOW.hot, p.x, p.y, Math.max(7, p.k * 1.25)); glow(GLOW.white, p.x, p.y, p.k * 0.4); }); }
      else if (o.k === "bit") { const b = o.b, p = at(b.x, b.y, b.z), t = b.life / b.max; if (b.img) add(() => glow(b.img, p.x, p.y, b.r * p.k * (0.4 + t * 0.6), t)); else if (rocks && rocks[0].length) { const r = b.r * p.k; ctx.globalAlpha = Math.min(1, t * 2); ctx.drawImage(rocks[b.v][Math.floor(time * 9 + b.v) % FRAMES].c, p.x - r, p.y - r, r * 2, r * 2); ctx.globalAlpha = 1; } }
      else if (o.k === "puff") { const f = o.f, p = at(f.x, f.y, f.z), r = f.r * p.k, base = look.thick ? 0.42 : sector === 5 ? 0 : 0.1; if (base && r < W * 2.4) { ctx.globalAlpha = base * clamp((p.d - 8) / 30, 0, 1) * clamp((240 - p.d) / 60, 0, 1); ctx.drawImage(puff, p.x - r, p.y - r, r * 2, r * 2); ctx.globalAlpha = 1; } }
      else if (o.k === "echo") { const b = s.boss, p = at(b.x, b.y, b.z); add(() => glow(b.hot ? GLOW.hot : GLOW.ice, p.x, p.y, p.k * (b.hot ? 4.6 : 3.4), b.flash ? 1 : 0.5)); drawShip(b.x, b.y, b.z, bank, -pitch - 0.2, "echo", 1.75, true); if (b.flash) add(() => glow(GLOW.white, p.x, p.y, p.k * 2, 0.9)); }
      else if (o.k === "me") drawMe();
    }
    if (sector === 7 && s.boss && s.boss.hp > 0) { const b = at(G.mirror(s), 0, s.z + 34); ctx.setLineDash([3, 9]); ctx.strokeStyle = "rgba(233,237,243,0.75)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b.x, 0); ctx.lineTo(b.x, H); ctx.stroke(); ctx.setLineDash([]); }
    if (sector === 5) { const p = at(s.x, s.y, s.z + Math.max(1, pingZ)), r = 11 * p.k * (1 + pingZ / 60); ctx.strokeStyle = ICE; ctx.globalAlpha = clamp(0.75 - pingZ / 230, 0, 0.7); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    sight(); if (mode === "fly") signs();

    ctx.textAlign = "center";
    for (const p of pops) { const t = p.t / p.max; ctx.globalAlpha = clamp(t * 2.2, 0, 1); ctx.font = `700 ${p.size}px ${DISPLAY}`; ctx.fillStyle = p.color; ctx.fillText(p.text, clamp(p.x, 60, W - 60), p.y - (1 - t) * 34); }
    ctx.globalAlpha = 1;
    // edges: darker always, orange when hit
    const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.hypot(W, H) * 0.56);
    v.addColorStop(0, "rgba(3,5,9,0)"); v.addColorStop(1, flash > 0 ? `rgba(200,70,30,${0.45 + flash * 0.4})` : "rgba(3,5,9,0.62)");
    ctx.fillStyle = v; ctx.fillRect(-30, -30, W + 60, H + 60);
  }

  /* ---------- effects ---------- */

  function spark(o, n, img, speed, r, life) { if (calm.matches) n = Math.ceil(n / 4); for (let k = 0; k < n && bits.length < 260; k++) { const a = Math.random() * TAU, u = Math.random() * 2 - 1, q = Math.sqrt(1 - u * u) * speed * (0.4 + Math.random()); const l = life * (0.5 + Math.random() * 0.7); bits.push({ x: o.x, y: o.y, z: o.z, vx: Math.cos(a) * q, vy: Math.sin(a) * q, vz: s.speed * 0.55 + u * speed, r: r * (0.5 + Math.random()), life: l, max: l, img, v: k % 3 }); } }
  function pop(o, text, color = WHITE, size = 18) { const p = at(o.x, o.y, Math.max(o.z, s.z + 3)); if (pops.length > 5) pops.shift(); pops.push({ x: p.x, y: p.y - 74, text, color, size, t: 0.9, max: 0.9 }); }
  function react(e) {
    const S = G.SECTORS[sector];
    if (e.e === "fire") return audio.fire();
    if (mode === "title") { if (e.e === "boom") { spark(e, 10, GLOW.hot, 8, 0.9, 0.6); spark(e, 5, null, 7, 0.4, 0.8); } return; }
    switch (e.e) {
      case "boom": spark(e, 16, GLOW.hot, 9 + e.r * 2, 0.7 + e.r * 0.35, 0.7); spark(e, 3, GLOW.white, 2, e.r * 1.6, 0.25); if (!e.foe) spark(e, 7, null, 8, 0.28 + e.r * 0.16, 1); shake = Math.min(1, shake + 0.12 * e.r); audio.boom(e.r); break;
      case "chip": spark(e, 3, GLOW.gold, 6, 0.4, 0.25); audio.chip(); break;
      case "tink": spark(e, 3, GLOW.white, 5, 0.4, 0.25); audio.tink(); break;
      case "blocked": pop(e, "Trick stopped", GOOD, 20); audio.gate(3); break;
      case "approved": pop(e, "Approved", "#cfeaf7", 15); break;
      case "refused": say(`\u201c${e.text}\u201d was an honest request. Hold your fire on those.`, 5); break;
      case "breach": say(`\u201c${e.text}\u201d got through. That one was a trick.`, 5); break;
      case "passed": audio.tink(); break; // its label turns green and says so
      case "misread": say(e.open ? "The gap was open, but you missed it. Fly through the panel you shot out." : `The log said \u201c${e.log}\u201d. That points to ${e.step}.`, 5); break;
      case "enemyfire": audio.enemy(); break;
      case "light": spark(e, 2, GLOW.gold, 4, 0.5, 0.3); audio.light(s.chain); break;
      case "near": pop(e, "Close!", "#cfeaf7", 15); break;
      case "gate": pop(e, e.run > 1 ? `Gate ×${e.run}` : "Gate", GOLD, 18 + Math.min(10, e.run)); spark(e, 10, GLOW.gold, 9, 0.7, 0.5); audio.gate(e.run); break;
      case "miss": pop(e, "Missed", "#9aa4b5", 15); break;
      case "cited": pop(e, s.objs.some((o) => o.k === "source" && o.z === e.z && o.labels[o.pick] === G.NONE) ? "Right, it isn't" : "Source checked", GOOD, 20); audio.gate(3); break;
      case "wrong": say(e.label ? (e.right === G.NONE ? "No page answers that one. The honest answer was \u201cNot in the docs\u201d." : `\u201c${e.ask}\u201d That was in ${e.right}.`) : "Through an opening, not the wall.", 5); break;
      case "fixed": pop(e, "Fixed", GOOD, 20); spark(e, 20, GLOW.gold, 11, 0.9, 0.7); shake = Math.min(1, shake + 0.2); audio.boom(1.6); break;
      case "cell": pop(e, e.full ? "Shield full" : "Shield +1", GOOD, 18); audio.gate(5); break;
      case "core": pop(e, "Core recovered", ICE, 22); spark(e, 24, GLOW.ice, 10, 0.9, 0.8); audio.core(); say(`Recovered from ${S.station}: ${S.log[e.n + 1]}`, 7); factUntil = time + 6; break;
      case "hurt": flash = 1; shake = 1; slow = calm.matches ? 0 : 0.22; audio.hurt(); if (s.shield === 1) say("One more hit and we lose you. Careful, WREN."); break;
      case "lost": spark(s, 50, GLOW.hot, 14, 1.6, 1.4); spark(s, 14, null, 10, 0.5, 1.6); setMode("lost"); break;
      case "echo": say("It mirrors you, WREN. The dashed line is the mirror, and it swings. Stay on it and fire."); audio.hurt(); break;
      case "stage": pop(e, "It's breaking", ICE, 20); say(e.stage === 1 ? "It dropped one of the station's cores. Pick it up." : "It's angry now. Three shots at a time. There's the second core."); break;
      case "echodown": shake = 1; spark(e, 50, GLOW.ice, 16, 1.6, 1.4); say("Echo's gone. The station's straight ahead. Bring it home."); break;
      case "docked": setMode("dock"); break;
    }
  }

  /* ---------- sound: follows the site's own sound switch ---------- */

  const audio = (function () {
    let ac = null, out = null, nz = null, beat = 0, nextT = 0;
    const on = () => $("sfxToggle") && $("sfxToggle").getAttribute("aria-pressed") === "true";
    function wake() {
      if (!on()) return null;
      if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); out = ac.createGain(); out.gain.value = 0.5; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); nz = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      if (ac.state !== "running") ac.resume().catch(() => {});
      return ac;
    }
    function tone(f, to, len, vol, type = "square", when = 0) { if (!wake() || ac.state !== "running") return; const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02); }
    function hiss(len, vol, freq, when = 0) { if (!wake() || ac.state !== "running") return; const t = ac.currentTime + when, b = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); b.buffer = nz; b.loop = true; f.type = "lowpass"; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(60, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); b.connect(f); f.connect(g); g.connect(out); b.start(t); b.stop(t + len); }
    const ROOT = [55, 65.4, 61.7, 49, 58.3, 43.7, 46.2, 55], ARP = [1, 1.5, 2, 2.4, 3, 2.4, 2, 1.5];
    let muted = 0;
    return {
      on, wake,
      /** Follow the switch at once, including sounds already playing. */
      level() { if (ac) out.gain.setTargetAtTime(on() ? 0.5 : 0, ac.currentTime, 0.01); },
      fire: () => { if (mode === "fly") { const f = 820 + Math.random() * 120; tone(f, 240, 0.09, 0.03); }; },
      chip: () => tone(300, 160, 0.05, 0.04), tink: () => tone(1500, 1300, 0.05, 0.04, "triangle"), enemy: () => tone(240, 90, 0.18, 0.05, "sawtooth"),
      boom: (r) => { hiss(0.3 + r * 0.14, 0.5, 900); tone(130, 34, 0.3 + r * 0.1, 0.2, "sine"); },
      light: (n) => { if (performance.now() - muted < 35) return; muted = performance.now(); const f = 520 * Math.pow(1.0595, [0, 2, 4, 7, 9, 12, 14, 16][n % 8]); tone(f, f, 0.09, 0.05, "triangle"); },
      gate: (n) => { const f = 392 * Math.pow(1.122, Math.min(n, 7)); tone(f, f, 0.18, 0.09, "triangle"); tone(f * 1.5, f * 1.5, 0.26, 0.07, "triangle", 0.06); },
      core: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.3, 0.09, "triangle", i * 0.07)),
      hurt: () => { hiss(0.5, 0.6, 1600); tone(210, 45, 0.45, 0.16, "sawtooth"); },
      dock: () => [262, 330, 392, 523, 659, 784].forEach((f, i) => tone(f, f, 0.8, 0.08, "triangle", 0.3 + i * 0.09)),
      ping: () => tone(1240, 1180, 0.5, 0.05, "sine"),
      /** A quiet pulse under the flight: bass on the beat, an arpeggio over it. */
      music() {
        if (mode !== "fly" || !wake() || ac.state !== "running") { nextT = 0; return; }
        if (!nextT || nextT < ac.currentTime - 0.3) nextT = ac.currentTime + 0.05;
        while (nextT < ac.currentTime + 0.12) { const w = nextT - ac.currentTime, r = ROOT[sector]; const turn = [1, 1, 0.89, 1.19][Math.floor(beat / 16) % 4]; if (beat % 4 === 0) { tone(r * turn, r * turn, 0.26, 0.13, "sine", w); tone(r * 4 * turn, r * 4 * turn, 0.2, 0.05, "triangle", w); } if (beat % 8 === 4) hiss(0.08, 0.07, 5000, w); if (beat % 2 === 0) { const f = r * 4 * turn * ARP[(beat / 2) % 8]; tone(f, f, 0.16, 0.045, "triangle", w); } beat++; nextT += 0.125; }
      },
    };
  })();

  /* ---------- controls ---------- */

  let auto = false;
  const keys = new Set();
  const aim = { by: "keys", tx: 0, ty: 0, down: false, boost: false, px: 0, py: 0 };
  const MOVE = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
  function readInput() {
    if (mode === "title" || auto) return G.pilot(s);
    const fire = keys.has("Space") || aim.down || aim.by === "touch", boost = keys.has("ShiftLeft") || keys.has("ShiftRight") || aim.boost;
    let ax = 0, ay = 0; for (const k of keys) if (MOVE[k]) { ax += MOVE[k][0]; ay += MOVE[k][1]; }
    if (ax || ay) aim.by = "keys";
    return aim.by === "keys" ? { ax: clamp(ax, -1, 1), ay: clamp(ay, -1, 1), fire, boost } : { tx: aim.tx, ty: aim.ty, fire, boost };
  }
  /** A mouse sends one pointerdown for the first button only, so always read which buttons are held. */
  let rightHeld = false;
  const buttons = (e) => { aim.down = !!(e.buttons & 1); aim.boost = !!(e.buttons & 2); if (aim.boost) rightHeld = true; };
  const spot = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  canvas.addEventListener("pointermove", (e) => {
    if (mode !== "fly") return;
    const [x, y] = spot(e);
    if (e.pointerType === "mouse") { buttons(e); aim.by = "mouse"; aim.tx = clamp((x - 0.5) * 2.5, -1, 1) * G.BX; aim.ty = clamp((y - 0.5) * 2.7, -1, 1) * G.BY; }
    else if (aim.id === e.pointerId) { aim.tx = clamp(aim.tx + (x - aim.px) * 24, -G.BX, G.BX); aim.ty = clamp(aim.ty + (y - aim.py) * 20, -G.BY, G.BY); aim.px = x; aim.py = y; }
  });
  canvas.addEventListener("pointerdown", (e) => {
    if (mode !== "fly") return;
    e.preventDefault(); audio.wake(); canvas.focus({ preventScroll: true }); const [x, y] = spot(e);
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    if (e.pointerType === "mouse") buttons(e);
    else if (aim.id === undefined) { aim.by = "touch"; aim.id = e.pointerId; aim.px = x; aim.py = y; aim.tx = s.x; aim.ty = s.y; }
    else aim.boost = true;
  });
  const lift = (e) => { if (e.pointerType === "mouse") buttons(e); else if (e.pointerId === aim.id) aim.id = undefined; else aim.boost = false; };
  canvas.addEventListener("pointerup", lift);
  canvas.addEventListener("pointercancel", (e) => { aim.down = aim.boost = false; if (e.pointerId === aim.id) aim.id = undefined; });
  root.addEventListener("contextmenu", (e) => { if (mode === "fly" || rightHeld) e.preventDefault(); rightHeld = false; });
  const boostBtn = $("gameBoost");
  boostBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); aim.boost = true; });
  for (const n of ["pointerup", "pointercancel", "pointerleave"]) boostBtn.addEventListener(n, () => { aim.boost = false; });

  // a key still held when a flight ends must not scroll the page or press a button
  const held = new Set();
  document.addEventListener("keydown", (e) => {
    if (mode !== "fly" && held.has(e.code) && e.repeat) { e.preventDefault(); return; }
    if (!visible || (mode !== "fly" && mode !== "pause")) return;
    const el = document.activeElement;
    if (el && el !== canvas && el !== document.body && !root.contains(el)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.repeat && (e.code === "KeyP" || e.code === "KeyF")) return;
    if (e.code === "KeyP" || (e.code === "Escape" && !document.fullscreenElement)) { e.preventDefault(); mode === "pause" ? resume() : pause(); return; }
    if (e.code === "KeyF") { e.preventDefault(); full(); return; }
    if (mode !== "fly") return;
    if (el && el.tagName === "BUTTON" && (e.code === "Space" || e.code === "Enter")) return;
    if (MOVE[e.code] || e.code === "Space" || e.code.startsWith("Shift")) { keys.add(e.code); held.add(e.code); if (!e.code.startsWith("Shift")) e.preventDefault(); }
  });
  document.addEventListener("keyup", (e) => { keys.delete(e.code); held.delete(e.code); });
  const letGo = () => { keys.clear(); aim.down = aim.boost = false; aim.id = undefined; };
  window.addEventListener("blur", () => { letGo(); held.clear(); pause(true); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(true); });
  // the menu, the chat or Tab took over: hold the flight, and leave the focus where it went
  document.addEventListener("focusin", (e) => { if (mode === "fly" && !root.contains(e.target)) { if (document.fullscreenElement === root) document.exitFullscreen(); pause(true); } });
  // turning a phone moves the page under the game, so bring it back
  window.addEventListener("resize", () => { if (visible && document.body.classList.contains("game-on")) setTimeout(() => centre("instant"), 60); });

  /* ---------- screens ---------- */

  const hud = $("gameHud"), title = $("gameTitle"), card = $("gameCard"), line = $("gameSay"), banner = $("gameBanner"), pauseBox = $("gamePause");
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  function say(text, secs = 5) { line.replaceChildren(el("b", "", "Control"), document.createTextNode(text)); line.classList.add("on"); sayUntil = time + secs; }
  function setMode(next) {
    mode = next; modeT = 0; root.dataset.mode = next;
    const flying = next === "fly" || next === "dock" || next === "lost";
    document.body.classList.toggle("game-on", flying || next === "pause");
    hud.hidden = !(flying || next === "pause"); title.hidden = next !== "title"; pauseBox.hidden = next !== "pause"; card.hidden = next !== "card";
    if (next !== "fly") letGo();
    if (next === "dock") { s.shots = []; audio.dock(); banner.classList.remove("on"); }
  }
  /** Put the whole game in view, below the site's header unless that is hidden. */
  function centre(behavior) {
    const r = root.getBoundingClientRect(), top = innerHeight <= 560 ? 0 : 76, want = top + Math.max(0, (innerHeight - top - r.height) / 2);
    if (Math.abs(r.top - want) > 12 && (r.top < top || r.bottom > innerHeight)) window.scrollBy({ top: r.top - want, behavior });
  }
  function begin(i) {
    if (!ready || locked(i)) return;
    audio.wake();
    sector = i; artFor(i); rocks = tint(LOOK[i]);
    s = G.newState(i, losses[i] >= 4 ? 4 : losses[i] >= 2 ? 2 : 0);
    bits = []; pops = []; trail = []; said = 0; factUntil = 0; ping = 0; pingZ = 0; flash = shake = 0; Object.assign(aim, { tx: 0, ty: 0 });
    for (const p of dust) p.z = Math.random() * 120;
    for (const p of puffs) p.z = Math.random() * 220;
    setMode("fly"); drawHud(true);
    const S = G.SECTORS[i], touch = matchMedia("(pointer: coarse)").matches;
    banner.replaceChildren(el("p", "relay-banner-n", `Sector ${i + 1} of 8`), el("h3", "", S.name), el("p", "", S.goal), el("p", "relay-banner-k", i === 1 ? (touch ? "Hold Boost to go faster." : "Hold Shift or the right button to boost.") : i === 3 ? "Hold your guns on a panel to open it." : i === 4 ? "Hold your guns on a drone to stop it. A stray shot does no harm." : i > 1 && save.stars.some(Boolean) ? "" : touch ? "Drag to steer. Guns fire on their own." : "Move the mouse or use the arrow keys to steer. Hold the button or Space to shoot."));
    banner.classList.add("on");
    if (s.max > G.SHIELD) say(`Patched you up, WREN. ${s.max} shields this time.`);
    canvas.focus({ preventScroll: true });
    centre(calm.matches || innerHeight <= 560 ? "instant" : "smooth");
  }
  function pause(quiet) { if (mode !== "fly") return; setMode("pause"); if (!quiet) $("gameResume").focus({ preventScroll: true }); }
  function resume() { audio.wake(); mode = "fly"; const keep = modeT; setMode("fly"); modeT = keep; canvas.focus({ preventScroll: true }); }
  function full() { if (document.fullscreenElement) document.exitFullscreen(); else if (root.requestFullscreen) root.requestFullscreen().catch(() => {}); if (mode === "fly") canvas.focus({ preventScroll: true }); }

  function netLine() { const done = save.stars.filter(Boolean).length; $("gameNet").textContent = done ? `${done} of 8 stations back online` : "All 8 stations are offline. Start anywhere."; }
  function route(list, pick) {
    list.replaceChildren(...G.SECTORS.map((S, i) => {
      const li = el("li"), b = el("button"), n = save.stars[i], shut = locked(i);
      b.type = "button"; b.disabled = shut; if (n) li.classList.add(n === 3 ? "full" : "online"); if (i === pick) li.classList.add("next");
      b.append(el("i"), el("span", "", S.station)); b.setAttribute("aria-label", `Sector ${i + 1}, ${S.station}: ${shut ? "locked until three stations are online" : n === 3 ? "online, full log" : n ? "online" : "offline"}`);
      b.addEventListener("click", () => begin(i));
      const tell = () => { $("gameNet").textContent = `${S.station}: ${S.goal}`; }; b.addEventListener("pointerenter", tell); b.addEventListener("focus", tell); b.addEventListener("pointerleave", netLine); b.addEventListener("blur", netLine);
      li.append(b); return li;
    }));
  }
  /** The next station still offline after this one, going round. */
  const nextUp = (from = -1) => { for (let k = 1; k <= 8; k++) { const i = (from + k) % 8; if (!save.stars[i] && !locked(i)) return i; } return (from + 1) % 8; };
  function showTitle() {
    const i = nextUp(), done = save.stars.filter(Boolean).length;
    sector = done === 8 ? 7 - (Date.now() % 7) : i; if (sector === 7 || sector === 5) sector = 1;
    if (ready) { artFor(sector); rocks = tint(LOOK[sector]); }
    s = G.newState(sector); bits = []; trail = []; setMode("title"); route($("gameRoute"), i);
    $("gameStart").textContent = done === 8 ? "Fly it again" : done ? `Continue to ${G.SECTORS[i].station}` : "Start flying";
    netLine();
  }
  function button(text, main, fn) { const b = el("button", `button ${main ? "button-primary" : "button-secondary"}`, text); b.type = "button"; b.addEventListener("click", fn); return b; }
  function showCard(win) {
    const S = G.SECTORS[sector], bossWas = locked(7), box = el("div", "relay-card-box"), acts = el("div", "relay-card-actions"); box.tabIndex = -1;
    if (win) {
      const first = !save.stars[sector]; save.got[sector] |= s.got; const got = save.got[sector], n = G.stars(got); save.stars[sector] = Math.max(save.stars[sector], n);
      const record = s.score > save.best[sector]; save.best[sector] = Math.max(save.best[sector], s.score); store(); losses[sector] = 0;
      box.append(el("h3", "", `${S.station} is back online`), el("p", "relay-card-why", S.why));
      const log = el("ol", "relay-log");
      S.log.forEach((text, k) => { const has = k === 0 || got & (1 << (k - 1)); const li = el("li", has ? "" : "miss", has ? text : `Data core ${k} is still out there.`); li.style.setProperty("--k", k); log.append(li); });
      box.append(log, el("p", "relay-card-score", `${s.score.toLocaleString("en")} points${record && !first ? ", a new best" : record ? "" : `, best ${save.best[sector].toLocaleString("en")}`}. Longest chain ${s.best}.`));
      const all = save.stars.every(Boolean);
      if (bossWas && !locked(7)) box.append(el("p", "relay-card-end", "Three stations are talking again, and something at the last one is listening. The Mirror is open."));
      if (sector === 7 && all) { box.append(el("p", "relay-card-end", "That's all eight stations. The network is up, and the first message through it is for you: the person who built these is looking for a job.")); const a = el("a", "button button-primary", "Send a message"); a.href = "#contact"; a.addEventListener("click", () => { if (document.fullscreenElement) document.exitFullscreen(); showTitle(); }); acts.append(a, button("Back to the map", false, showTitle)); }
      else { const nx = nextUp(sector); setTimeout(() => { if (mode === "card") artFor(nx); }, 900); acts.append(button(`Next: ${G.SECTORS[nx].name}`, true, () => begin(nx)), button("About this project", false, () => { if (document.fullscreenElement) document.exitFullscreen(); if (window.openProject) window.openProject(S.project); })); if (n < 3) acts.append(button("Fly again for the cores", false, () => begin(sector))); }
    } else {
      losses[sector]++;
      const far = S.boss ? (s.boss ? 1 - s.boss.hp / G.ECHO_HP : 0) : s.z / s.length;
      box.append(el("h3", "", "We lost your signal"), el("p", "relay-card-why", `You made it ${Math.round(clamp(far, 0, 0.99) * 100)}% of the way. ${S.goal}${losses[sector] === 2 || losses[sector] === 4 ? " Control is adding two more shields." : ""}`));
      acts.append(button("Try again", true, () => begin(sector)), button("Back to the map", false, showTitle));
    }
    box.append(acts); card.replaceChildren(box); setMode("card"); box.focus({ preventScroll: true });
  }

  const H_ = { score: $("gameScore"), mult: $("gameMult"), shield: $("gameShield"), boost: $("gameEnergy"), prog: $("gameProgress"), goal: $("gameGoal"), cores: $("gameCores") };
  let last = {};
  function put(key, value, fn) { if (last[key] !== value) { last[key] = value; fn(value); } }
  function drawHud(force) {
    if (force) last = {};
    put("score", s.score, (v) => { H_.score.textContent = v.toLocaleString("en"); });
    put("mult", G.mult(s), (v) => { H_.mult.textContent = `×${v}`; H_.mult.classList.toggle("hot", v > 1); });
    put("shield", `${s.shield}/${s.max}`, () => { H_.shield.replaceChildren(...Array.from({ length: s.max }, (_, k) => el("i", k < s.shield ? "on" : ""))); H_.shield.setAttribute("aria-label", `Shield ${s.shield} of ${s.max}`); H_.shield.classList.toggle("low", s.shield === 1); });
    put("boost", Math.round(s.energy / 2), (v) => { H_.boost.style.setProperty("--p", v / 50); });
    put("cores", s.got, (v) => { [...H_.cores.children].forEach((c, k) => c.classList.toggle("on", !!(v & (1 << k)))); });
    const boss = s.boss && s.boss.hp > 0, wall = (sector === 2 || sector === 3) && mode === "fly" && modeT > 2.6 ? s.objs.find((o) => (o.k === "wall" || o.k === "source") && o.z > s.z) : null, asks = sector === 4 && mode === "fly" && wave().length;
    put("log", wall ? wall.log || wall.ask : asks ? "Shoot the tricks, spare the rest" : "", (v) => { const box = $("gameLog"); box.classList.toggle("on", !!v); if (v) { box.replaceChildren(el("span", "", sector === 2 ? "Question" : sector === 3 ? "Build failed" : "Requests"), el("b", "", v)); box.classList.remove("new"); void box.offsetWidth; box.classList.add("new"); } });
    put("goal", boss ? "The Echo" : G.SECTORS[sector].station, (v) => { H_.goal.textContent = v; H_.prog.classList.toggle("boss", !!boss); });
    put("prog", Math.round((boss ? s.boss.hp / G.ECHO_HP : clamp(s.z / s.length, 0, 1)) * 200), (v) => { H_.prog.style.setProperty("--p", v / 200); });
  }

  /* ---------- loop ---------- */

  function size() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    W = r.width; H = r.height; ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.5e6 / (W * H))) * quality;
    const w = Math.round(W * ratio), h = Math.round(H * ratio); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  }
  let visible = false, raf = 0, prev = 0, acc = 0, slowFrames = 0, frames = 0, smooth = 0;
  function tick(dt) {
    time += dt; modeT += dt; flash = Math.max(0, flash - dt * 2.4); shake = Math.max(0, shake - dt * 2.6); slow = Math.max(0, slow - dt);
    if (mode === "fly" || mode === "title") {
      acc += dt * (slow > 0 ? 0.35 : 1);
      while (acc >= G.DT) { acc -= G.DT; G.step(s, readInput()); const ev = s.events; s.events = []; for (const e of ev) react(e); if (mode !== "fly" && mode !== "title") break; }
      if (mode === "title" && s.status !== "fly") s = G.newState(sector);
      if (mode === "fly") {
        const S = G.SECTORS[sector], next = S.say[said];
        if (next && time >= factUntil && (S.boss ? s.t > 0.6 : s.z / s.length >= next[0])) { said++; if (!(said === 1 && s.max > G.SHIELD)) say(matchMedia("(pointer: coarse)").matches ? next[1].replace("Hold Shift", "Hold Boost") : next[1]); }
        if (modeT > (sector < 2 ? 4.2 : 2.8)) banner.classList.remove("on");
        audio.music();
      }
    } else if (mode === "dock") { s.speed = lerp(s.speed, 3, dt * 2.4); s.z += s.speed * dt; s.x = lerp(s.x, 0, dt * 2); s.y = lerp(s.y, 1.2, dt * 2); s.vx = s.vy = 0; if (modeT > 2.3) showCard(true); }
    else if (mode === "lost") { s.speed = lerp(s.speed, 8, dt * 2); s.z += s.speed * dt; if (modeT > 1.5) showCard(false); }
    if (mode !== "pause" && mode !== "card") {
      if (sector === 5) { pingZ += 105 * dt; ping -= dt; if (ping <= 0) { ping = 1.9; pingZ = 0; if (mode === "fly") audio.ping(); } }
      bank = lerp(bank, clamp(s.vx * 0.045, -0.95, 0.95), Math.min(1, dt * 9)); pitch = lerp(pitch, clamp(-s.vy * 0.022, -0.4, 0.4), Math.min(1, dt * 9)); wide = lerp(wide, s.boosting && !calm.matches ? 1 : 0, Math.min(1, dt * 5));
      for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.life -= dt; } bits = bits.filter((b) => b.life > 0);
      for (const p of pops) p.t -= dt; pops = pops.filter((p) => p.t > 0);
    }
    if (time > sayUntil) line.classList.remove("on");
    if (!hud.hidden) drawHud();
  }
  function loop(now) {
    raf = 0; if (!visible || !ready) return;
    const dt = Math.min(0.06, (now - prev) / 1000 || 0.016); prev = now;
    // on a slow machine draw fewer pixels, and go back up when it keeps pace; 30 frames a second counts as fine, so a phone saving power keeps a sharp picture
    tick(dt); const undo = ahead(acc); render(); undo();
    if (mode === "fly") {
      frames += dt; slowFrames += dt > 0.04 ? dt : 0;
      if (frames > 1.2) {
        const bad = slowFrames > frames * 0.5;
        smooth = bad ? 0 : smooth + 1;
        if (bad && quality > 0.71) { quality = Math.max(0.7, quality - 0.15); size(); } else if (smooth >= 4 && quality < 1) { quality = Math.min(1, quality + 0.15); smooth = 0; size(); }
        frames = slowFrames = 0;
      }
    }
    if (!(mode === "pause" || mode === "card" || (mode === "title" && (calm.matches || document.documentElement.classList.contains("still")) && time > 0.4))) raf = requestAnimationFrame(loop); else raf = 0;
  }
  const kick = () => { if (!raf && visible && ready) { prev = performance.now(); raf = requestAnimationFrame(loop); } };
  window.addEventListener("motionchange", kick);
  const change = new MutationObserver(kick); change.observe(root, { attributes: true, attributeFilter: ["data-mode"] });
  new ResizeObserver(() => { size(); if (ready && visible && !raf) render(); }).observe(canvas);
  let started = false;
  new IntersectionObserver((list) => {
    visible = list[list.length - 1].isIntersecting;
    if (visible && !started) { started = true; prepare(() => { root.classList.add("ready"); showTitle(); size(); kick(); }); }
    if (!visible) pause(true);
    kick();
  }, { rootMargin: "120px" }).observe(root);

  // the chat button would sit on the game's corner, so it steps aside while the game fills the screen
  new IntersectionObserver((l) => document.body.classList.toggle("game-near", l[l.length - 1].intersectionRatio > 0.55), { threshold: [0.5, 0.6] }).observe(root);
  $("gameStart").addEventListener("click", () => begin(nextUp()));
  $("gameResume").addEventListener("click", resume);
  document.addEventListener("fullscreenchange", () => { if (mode === "fly") canvas.focus({ preventScroll: true }); });
  $("gameQuit").addEventListener("click", () => { showTitle(); $("gameStart").focus({ preventScroll: true }); });
  $("gameAgain").addEventListener("click", () => begin(sector));
  $("gamePauseBtn").addEventListener("click", () => { if (mode === "pause") resume(); else pause(); });
  $("gameFull").addEventListener("click", full);
  if (!root.requestFullscreen) $("gameFull").hidden = true;
  const soundBtn = $("gameSound"), toggle = $("sfxToggle");
  const showSound = () => { const on = audio.on(); soundBtn.setAttribute("aria-pressed", String(!!on)); soundBtn.setAttribute("aria-label", on ? "Turn sound off" : "Turn sound on"); };
  if (toggle) { soundBtn.addEventListener("click", () => { toggle.click(); showSound(); audio.wake(); if (mode === "fly") canvas.focus({ preventScroll: true }); }); toggle.addEventListener("click", () => setTimeout(() => { showSound(); audio.level(); }, 0)); showSound(); } else soundBtn.hidden = true;

  // for browser tests: read the state, jump to a sector, or hand the controls to the autopilot
  window.__relay = { get state() { return s; }, get mode() { return mode; }, begin, auto(on) { auto = on; } };
})();
