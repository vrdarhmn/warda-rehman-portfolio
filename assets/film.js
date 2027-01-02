/* =========================================================
   MISSION FILM
   "Play my story": a flight of about 35 seconds through Warda's
   story, in order: the degree, the projects, DoubleSpeed,
   10Pearls, and the next stop. One camera moves through 3D space; the stars, the beacons on the route and the
   planets all follow it, so distances and speed are real.

   The planets are drawn by assets/planets.js, the same as the
   rest of the page. Everything waits for the visitor to press
   Play, and it can be paused, stepped through or closed.

   The timing and camera are plain functions with no page in
   them, so tests/film.test.mjs can check them.
========================================================= */

(function (root) {
  "use strict";

  /* side: which half of the screen the planets sit in (the words take the other).
     x, y: how far off the straight line the route bends here.
     travel, hold: seconds flying there and staying there, when not the usual ones.
     glide: how much of the way there is flown while the words are up.
     worlds: the planets at this stop. size is the radius as a share of the screen's shorter side;
     at is how far right and down of the centre, in half screens, once the planet is NEAR;
     past is how far beyond the stop's own place it lies along the route. */
  const STOPS = [
    {
      label: "Iqra University", side: 1, x: 0, y: 0, hold: 4.8,
      when: "Karachi, 2022 to 2026", title: "It starts with a degree.",
      text: "B.Sc. Computer Science, with machine learning, computer vision and embedded systems.",
      stat: "2026", unit: "B.Sc. complete",
      worlds: [{ planet: "hero", size: 0.25 }],
    },
    {
      label: "Projects", side: 1, x: 9, y: -3, travel: 2.6, hold: 9.4, glide: 0.34,
      when: "Along the way", title: "I couldn't stop building.",
      text: "Agents that review code, answers that cite their sources, a mirror that coaches you, and more.",
      stat: "16", unit: "projects so far",
      worlds: [
        { planet: "reflekt-ai", name: "Reflekt AI", what: "Smart mirror, team project", size: 0.17, at: [1.22, -0.9], past: -28 },
        { planet: "grounded-qa", name: "grounded-qa", what: "Answers with sources", size: 0.16, at: [0.37, 0.26], past: -32 },
        { planet: "pr-triage-agent", name: "pr-triage-agent", what: "Reviews pull requests", size: 0.13, at: [1.0, -0.9], past: -17 },
        { planet: "flycompare", name: "FlyCompare AI", what: "Compares flight prices", size: 0.17, at: [1.4, 0.55], past: -22 },
        { planet: "ci-doctor-mcp", name: "ci-doctor-mcp", what: "Explains failed builds", size: 0.14, at: [0.62, -0.74], past: -4 },
        { planet: "bilingual-support-bot", name: "Bilingual Support Bot", what: "Chats in English and Urdu", size: 0.13, at: [0.89, 0.37], past: -4 },
        { planet: "eval-toolkit", name: "eval-toolkit", what: "Tests AI answers", size: 0.15, at: [0.49, -0.78], past: 1 },
        { planet: "shiptrack", name: "ShipTrack", what: "Java logistics backend", size: 0.16, at: [0.93, -0.09], past: 5 },
        { planet: "sheet-skills", name: "sheet-skills", what: "Cleans spreadsheets", size: 0.12, at: [0.35, -0.31], past: 9 },
      ],
    },
    {
      // reached at twice the usual speed, and two worlds circle each other
      label: "DoubleSpeed", side: -1, x: -6, y: 3, travel: 1.2, hold: 5.2,
      when: "DoubleSpeed, September 2025 to today", title: "Then I got into DoubleSpeed.",
      text: "As Operations Manager, I run social media across several platforms and keep the work on time.",
      worlds: [
        { planet: "doublespeed", size: 0.2, circles: 0.55 },
        { planet: "doublespeed-twin", size: 0.13, circles: -1.25 },
      ],
    },
    {
      // one light for each city the forecast covers
      label: "10Pearls", side: 1, x: 10, y: -3, hold: 5.6, lights: 12,
      when: "10Pearls, July to October 2026", title: "At 10Pearls I forecast the air.",
      text: "A data science internship that became a live forecast for 12 Pakistani cities, three days ahead.",
      stat: "0.913", unit: "R² for the next day, on held-out data",
      worlds: [{ planet: "pearlsaqi", size: 0.27 }],
    },
    {
      label: "Your team?", side: 1, x: 0, y: 0,
      when: "What comes next", title: "Next mission: unassigned",
      text: "I'm looking for a graduate or junior role in AI, machine learning or Python. Your team could be the next stop.",
      worlds: [{ planet: "contact", size: 0.44 }],
    },
  ];

  const TRAVEL = 2.4;   // seconds between stops
  const HOLD = 5.2;     // seconds at a stop
  const GAP = 100;      // distance between stops
  const NEAR = 12;      // distance to the planet at a stop
  const DRIFT = 0.04;   // the camera never quite stands still at a stop
  STOPS.forEach((s) => { s.travel ??= TRAVEL; s.hold ??= HOLD; });

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const smooth = (p) => p * p * p * (p * (p * 6 - 15) + 10);
  const gentle = (p) => p - Math.sin(p * 2 * Math.PI) / (2 * Math.PI); // for the long glide past the projects

  /** When the flight to stop i begins. */
  const startOf = (i) => STOPS.slice(0, i).reduce((sum, s) => sum + s.travel + s.hold, 0);
  const STARTS = STOPS.map((_, i) => startOf(i));
  /** The film ends as soon as the last stop is reached and its words are up. */
  const DURATION = STARTS.at(-1) + STOPS.at(-1).travel;
  const duration = () => DURATION;
  /** The stop at time t, or the one being flown to. */
  const legAt = (t) => STARTS.findLastIndex((start) => t >= start);

  /** Where on the route the camera is: -1 is the start, 0 the first stop, and so on. Never goes back. */
  function progress(t) {
    const time = clamp(t, 0, DURATION);
    const leg = legAt(time), { travel, hold, glide = 0 } = STOPS[leg];
    const into = time - STARTS[leg], from = travel * 0.6;
    return leg - 1 + (1 - DRIFT - glide) * smooth(clamp(into / travel, 0, 1)) + DRIFT * (into / (travel + hold))
      + glide * gentle(clamp((into - from) / (travel + hold - from), 0, 1));
  }

  /** Which stop's words are showing, or -1 between stops. */
  function sceneAt(t) {
    const time = clamp(t, 0, DURATION);
    const leg = legAt(time), { travel, hold } = STOPS[leg];
    const into = time - STARTS[leg];
    if (into < travel * 0.62) return -1;
    return leg < STOPS.length - 1 && into > travel + hold - 0.3 ? -1 : leg;
  }

  function camera(u, stops = STOPS) {
    const i = Math.floor(u), e = smooth(u - i);
    const at = (k) => stops[clamp(k, 0, stops.length - 1)];
    const a = at(i), b = at(i + 1);
    return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, z: u * GAP };
  }

  const api = { STOPS, GAP, NEAR, duration, startOf, progress, sceneAt, camera };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }

  /* ---------- The page ---------- */

  const openers = [...document.querySelectorAll("[data-film]")];
  if (!openers.length || !root.MissionPlanets) return;
  const PRESETS = root.MissionPlanets.PRESETS;
  const LAST = STOPS.length - 1;

  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const button = (cls, text) => { const b = make("button", cls, text); b.type = "button"; return b; };

  const film = make("div", "film");
  film.id = "film";
  film.setAttribute("role", "dialog");
  film.setAttribute("aria-modal", "true");
  film.setAttribute("aria-label", "My story, a 35-second film");
  film.hidden = true;

  const sky = make("canvas", "film-sky");
  sky.setAttribute("aria-hidden", "true");
  const space = make("div", "film-space");
  space.setAttribute("aria-hidden", "true");
  const words = make("div", "film-words");
  const spoken = make("p", "sr-only");
  spoken.setAttribute("aria-live", "polite");

  const tags = make("div", "film-tags");
  tags.setAttribute("aria-hidden", "true");

  const planets = STOPS.flatMap((stop, i) => stop.worlds.map((world) => {
    const p = PRESETS[world.planet].pal;
    const el = make("div", "film-planet");
    // shown only when the GPU planets can't run
    el.style.setProperty("--ball", `radial-gradient(circle at 32% 30%, ${p[3]}, ${p[2]} 28%, ${p[1]} 58%, ${p[0]} 86%)`);
    const c = make("canvas", "planet-gl");
    c.dataset.planet = world.planet;
    c.dataset.film = "";
    el.append(c);
    el.hidden = true;
    space.append(el);
    let tag = null;
    if (world.name) {
      tag = make("p", "film-tag");
      tag.append(make("b", "", world.name), make("span", "", world.what));
      tag.hidden = true;
      tags.append(tag);
    }
    return { el, tag, world, stop: i, r: 0, x: 0, y: 0, z: 0 };
  }));

  const scenes = STOPS.map((stop, i) => {
    const el = make("section", `film-scene ${stop.side > 0 ? "left" : "right"}${i === LAST ? " final" : ""}`);
    el.append(make("p", "film-when", stop.when));
    const title = make("h2", "film-title");
    stop.title.split(" ").forEach((w, k) => {
      const mask = make("span", "fw"), word = make("span", "", w);
      word.style.setProperty("--w", k);
      mask.append(word);
      title.append(mask, " ");
    });
    el.append(title, make("p", "film-text", stop.text));
    if (stop.stat) {
      const stat = make("p", "film-stat");
      stat.append(make("b", "", stop.stat), make("span", "", stop.unit));
      el.append(stat);
    }
    words.append(el);
    return el;
  });

  const link = (cls, text, href) => { const a = make("a", cls, text); a.href = href; return a; };
  const actions = make("div", "film-actions");
  const hire = link("button button-primary", "Get in touch", "#contact");
  const resume = link("button button-secondary", "Download resume", "Syeda-Warda-Rehman-Resume.pdf");
  resume.setAttribute("download", "");
  const work = link("button button-secondary", "See my work", "#work");
  actions.append(hire, resume, work);
  scenes[LAST].append(actions);

  const closeBtn = button("film-close", "Close");
  closeBtn.setAttribute("aria-label", "Close the film");

  const bar = make("div", "film-bar");
  const playBtn = button("film-play");
  const back = button("film-step", "‹"), next = button("film-step", "›");
  back.setAttribute("aria-label", "Previous stop");
  next.setAttribute("aria-label", "Next stop");
  const route = make("div", "film-route");
  const flown = make("span", "film-flown"), ship = make("span", "film-ship");
  route.append(make("span", "film-line"), flown, ship);
  const pins = STOPS.map((stop, i) => {
    const b = button("film-pin");
    b.style.left = `${(i / LAST) * 100}%`;
    b.append(make("i"), make("span", "", stop.label));
    b.addEventListener("click", () => jump(i));
    route.append(b);
    return b;
  });
  bar.append(playBtn, back, route, next);

  film.append(sky, space, tags, words, spoken, bar, closeBtn);
  document.body.append(film);

  const ctx = sky.getContext("2d");
  const BOX = 130; // the stars fill a box this deep that repeats along the route
  const stars = Array.from({ length: root.innerWidth < 700 ? 520 : 1100 }, () => ({
    x: (Math.random() - 0.5) * 190, y: (Math.random() - 0.5) * 130, z: Math.random() * BOX,
    r: 0.55 + Math.random() ** 3 * 1.7,
    color: Math.random() < 0.1 ? "#efc777" : Math.random() < 0.16 ? "#a9d4ea" : "#e9edf3",
  }));

  let W = 0, H = 0, focal = 1, floor = 0; // floor: names stop here, above the words or the controls
  let frameTime = 1 / 60, time = 0, playing = false, loop = 0, last = 0, scene = null, from = null, prev = null;

  const isOpen = () => !film.hidden;
  const ended = () => time >= duration();
  const sfx = (name) => root.__sfx && root.__sfx(name);

  function layout() {
    const dpr = Math.min(root.devicePixelRatio || 1, 2);
    W = film.clientWidth; H = film.clientHeight;
    sky.width = W * dpr; sky.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    focal = 0.8 * Math.max(W, H);
    const tall = W < H;
    film.classList.toggle("tall", tall);
    floor = tall ? H * 0.53 : H - (H <= 520 ? 58 : 88);
    for (const p of planets) {
      const { size, at, past = 0 } = p.world, stop = STOPS[p.stop], end = p.stop === LAST;
      // a planet that sits at (sx, sy) with radius r on screen when it is NEAR
      const r = size * (tall ? Math.min(W * 0.8, H * 0.5) : Math.min(H, W * 0.62));
      let sx = tall ? (end ? W * 0.2 : 0) : stop.side * W * (end ? 0.27 : 0.235);
      let sy = tall ? -H * (end ? 0.27 : 0.23) : end ? H * 0.02 : -H * 0.04;
      if (at) [sx, sy] = tall ? [(at[0] - 0.85) * W * 0.75, -H * 0.25 + at[1] * H * 0.16] : [at[0] * W / 2, at[1] * H / 2];
      const cam = camera(p.stop + past / GAP);
      Object.assign(p, { r, x: cam.x + (sx * NEAR) / focal, y: cam.y + (sy * NEAR) / focal, z: cam.z + NEAR });
      p.el.style.width = p.el.style.height = `${(2 * r).toFixed(1)}px`;
      if (p.tag) {
        p.tag.hidden = false; // measured once here, so no frame has to
        p.tagW = p.tag.offsetWidth; p.tagH = p.tag.offsetHeight;
        p.tag.hidden = true;
      }
    }
  }

  const wrap = (v, size) => ((v % size) + size) % size;

  function render() {
    const u = progress(time);
    const cam = camera(u);
    const was = prev || cam;
    prev = cam;
    const tilt = clamp(((cam.x - was.x) / Math.max(frameTime, 0.004)) * 0.0045, -0.09, 0.09); // leans into the bends
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const place = (x, y, z) => {
      const k = focal / z, px = x * k, py = y * k;
      return [W / 2 + px * ct - py * st, H / 2 + px * st + py * ct];
    };

    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";
    // Stars: each is a line from where it was to where it is, so speed stretches it.
    // The length comes from speed, not from the last frame, so it is the same on any screen.
    const step = clamp((cam.z - was.z) / Math.max(frameTime, 0.004), 0, 160) * 0.075;
    for (const s of stars) {
      const z = wrap(s.z - cam.z, BOX);
      if (z < 0.8) continue;
      const x = wrap(s.x - cam.x + 95, 190) - 95, y = wrap(s.y - cam.y + 65, 130) - 65;
      const [ax, ay] = place(x, y, z);
      if (ax < -60 || ax > W + 60 || ay < -60 || ay > H + 60) continue;
      ctx.globalAlpha = Math.min(1, (BOX - z) / 45) * Math.min(1, 0.42 + 16 / z);
      const width = Math.min(2.6, s.r * (0.7 + 7 / z));
      if (step > 0.4) {
        const [bx, by] = place(x, y, z + step);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = width;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ax, ay); ctx.stroke();
      } else {
        ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.arc(ax, ay, width * 0.62, 0, 6.3); ctx.fill();
      }
    }

    // Beacons along the route ahead, up to the next stop
    ctx.fillStyle = "#e2b45c";
    const until = Math.min(LAST, Math.floor(u) + 1) * GAP;
    for (let z = Math.ceil((cam.z + 3) / 5) * 5; z <= Math.min(until, cam.z + 105); z += 5) {
      const p = camera(z / GAP), d = z - cam.z;
      const [bx, by] = place(p.x - cam.x, p.y - cam.y + 3.4, d);
      ctx.globalAlpha = Math.min(0.85, (105 - d) / 60) * Math.min(1, (d - 2) / 6);
      ctx.beginPath(); ctx.arc(bx, by, Math.min(4, 0.9 + 14 / d), 0, 6.3); ctx.fill();
    }
    ctx.globalAlpha = 1;

    const discs = [], named = [];
    for (const p of planets) {
      let { x: px, y: py, z: pz } = p;
      if (p.world.circles) { // two worlds around one point, the lighter one further out
        const reach = (p.world.circles * STOPS[p.stop].worlds[0].size * p.r * NEAR) / (p.world.size * focal);
        const a = time * 1.15;
        px += Math.cos(a) * reach; py += Math.sin(a) * reach * 0.3; pz += Math.sin(a) * reach;
      }
      const d = pz - cam.z;
      const seen = d > 1.6 && d < 98;
      if (p.el.hidden === seen) p.el.hidden = !seen;
      const near = p.tag && d > 3.5 && d < 27;
      if (p.tag && p.tag.hidden === !!near) p.tag.hidden = !near;
      if (!seen) continue;
      const [x, y] = place(px - cam.x, py - cam.y, d), k = NEAR / d;
      p.el.style.transform = `translate(${(x - p.r).toFixed(1)}px, ${(y - p.r).toFixed(1)}px) scale(${k.toFixed(4)})`;
      p.el.style.opacity = Math.min(1, (98 - d) / 22, (d - 1.6) / 3.4).toFixed(3);
      p.el.style.zIndex = Math.round(1000 - d * 8);
      discs.push({ p, x, y, r: p.r * k });
      if (near) named.push({ p, d, x, y: y + p.r * k * 1.08 + 8 });
      if (STOPS[p.stop].lights) lights(p, x, y, p.r * k);
    }
    // A name shows only while nothing is in its way: no planet, and no nearer planet's name
    named.sort((a, b) => a.d - b.d);
    named.forEach((n, i) => {
      const { tag } = n.p, hw = n.p.tagW / 2, h = n.p.tagH;
      tag.style.transform = `translate(${(n.x - hw).toFixed(1)}px, ${n.y.toFixed(1)}px)`;
      const covered = discs.some((o) => o.p !== n.p
        && Math.hypot(Math.max(0, Math.abs(n.x - o.x) - hw), Math.max(0, Math.abs(n.y + h / 2 - o.y) - h / 2)) < o.r * 1.02);
      const crowded = named.slice(0, i).some((o) => Math.abs(n.x - o.x) < hw + o.p.tagW / 2 + 6 && Math.abs(n.y - o.y) < h + 2);
      const outside = n.x - hw < 4 || n.x + hw > W - 4 || n.y + h > floor;
      tag.classList.toggle("on", n.d > 4.5 && n.d < 26 && !covered && !crowded && !outside);
    });

    const along = (clamp(u, 0, LAST) / LAST) * 100;
    ship.style.left = `${along}%`;
    flown.style.transform = `scaleX(${along / 100})`;

    const now = sceneAt(time);
    if (now !== scene) show(now);
  }

  /** A ring of small lights around a planet, switched on one after the other. */
  function lights(p, x, y, r) {
    const n = STOPS[p.stop].lights, into = time - STARTS[p.stop] - STOPS[p.stop].travel * 0.9;
    const a = r * 1.42, b = r * 1.27, on = clamp(into / 2.6, 0, 1) * n;
    ctx.strokeStyle = "#e2b45c";
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.28;
    ctx.beginPath(); ctx.ellipse(x, y, a, b, -0.3, 0, 6.3); ctx.stroke();
    for (let k = 0; k < n; k++) {
      const t = (k / n) * 2 * Math.PI - 1.57 + time * 0.07;
      const ex = a * Math.cos(t), ey = b * Math.sin(t), c = Math.cos(-0.3), s = Math.sin(-0.3);
      const lit = clamp(on - k, 0, 1), pop = 1 + Math.sin(lit * Math.PI) * 0.9;
      ctx.globalAlpha = 0.35 + 0.65 * lit;
      ctx.fillStyle = lit > 0 ? "#efc777" : "#7d8899";
      ctx.beginPath(); ctx.arc(x + ex * c - ey * s, y + ex * s + ey * c, Math.max(1.5, r * (0.018 + 0.018 * lit) * pop), 0, 6.3); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function show(i) {
    scene = i;
    scenes.forEach((s, k) => s.classList.toggle("on", k === i));
    if (i < 0) return;
    const stop = STOPS[i];
    pins.forEach((p, k) => {
      p.classList.toggle("on", k === i);
      p.classList.toggle("past", k < i);
      if (k === i) p.setAttribute("aria-current", "step"); else p.removeAttribute("aria-current");
    });
    spoken.textContent = `${stop.when}. ${stop.title} ${stop.text} ${stop.stat ? `${stop.stat} ${stop.unit}.` : ""}`
      + stop.worlds.filter((w) => w.name).map((w) => ` ${w.name}: ${w.what}.`).join("");
    sfx(i === LAST ? "chime" : "radio");
  }

  function controls() {
    const state = ended() ? "again" : playing ? "pause" : "play";
    film.dataset.state = state;
    playBtn.setAttribute("aria-label", { again: "Watch again", pause: "Pause", play: "Play" }[state]);
    back.disabled = time < startOf(1);
    next.disabled = time >= startOf(LAST);
  }

  function tick(now) {
    loop = 0;
    if (!isOpen() || !playing) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frameTime = dt;
    const leg = legAt(time);
    time = Math.min(duration(), time + dt);
    if (legAt(time) > leg) { sfx("warp"); controls(); }
    if (ended()) { playing = false; controls(); }
    render();
    if (playing) loop = requestAnimationFrame(tick);
  }

  function play() {
    if (still()) return; // with motion off, the film is stepped through by hand
    if (ended()) time = 0;
    playing = true;
    last = performance.now();
    prev = null;
    controls();
    if (!loop) loop = requestAnimationFrame(tick);
  }

  function pause() {
    playing = false;
    controls();
    prev = null; // no streaks in a paused picture
    render();
  }

  function jump(i) {
    const to = clamp(i, 0, LAST);
    prev = null;
    if (still()) {
      time = to === LAST ? duration() : startOf(to) + STOPS[to].travel + STOPS[to].hold * 0.6;
      pause();
      return;
    }
    time = startOf(to);
    sfx("warp");
    play();
  }

  /** The stop on screen, or the one being flown to. */
  const current = () => legAt(time);

  function open(opener) {
    if (isOpen()) return;
    from = opener || null;
    film.hidden = false;
    film.classList.toggle("by-hand", still());
    document.documentElement.classList.add("filming"); // the page's own planets and stars rest
    syncLayers();
    layout();
    time = 0; scene = null;
    if (still()) jump(0); else { sfx("launch"); play(); }
    (still() ? next : playBtn).focus({ preventScroll: true });
  }

  function close(keepFocus) {
    if (!isOpen()) return;
    playing = false;
    film.hidden = true;
    document.documentElement.classList.remove("filming");
    syncLayers();
    root.dispatchEvent(new Event("motionchange")); // wakes the page's planets
    if (keepFocus !== false && from && document.contains(from)) from.focus({ preventScroll: true });
  }

  playBtn.addEventListener("click", () => (playing ? pause() : play()));
  back.addEventListener("click", () => jump(current() - 1));
  next.addEventListener("click", () => jump(current() + 1));
  closeBtn.addEventListener("click", () => close());
  // These links scroll the page behind the film, so the film closes first
  [hire, work].forEach((a) => a.addEventListener("click", () => close(false)));

  root.addEventListener("keydown", (e) => {
    if (!isOpen()) return;
    e.stopPropagation(); // the page's own shortcuts wait until the film is closed
    if ((e.metaKey || e.ctrlKey) && e.code === "KeyK") { e.preventDefault(); return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") { e.preventDefault(); if (!next.disabled) jump(current() + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); if (!back.disabled) jump(current() - 1); }
    else if (e.key === " " && !e.target.closest("a, button")) { e.preventDefault(); playing ? pause() : play(); }
  }, true);

  document.addEventListener("visibilitychange", () => { if (document.hidden && isOpen() && playing) pause(); });
  root.addEventListener("resize", () => { if (isOpen()) { layout(); prev = null; render(); } });

  openers.forEach((b) => { b.hidden = false; b.addEventListener("click", () => open(b)); });
  root.openMissionFilm = open;

  // A link ending in #story opens the film straight away
  if (root.location.hash === "#story") launchDone.then(() => open(openers[0]));
  root.addEventListener("hashchange", () => { if (root.location.hash === "#story") open(openers[0]); });
})(typeof window !== "undefined" ? window : globalThis);
