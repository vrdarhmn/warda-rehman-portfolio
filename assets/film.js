/* =========================================================
   MISSION FILM
   "Play my story": a 40-second flight past six worlds, one
   for each stop in Warda's story. One camera moves through
   3D space; the stars, the beacons on the route and the
   planets all follow it, so distances and speed are real.

   The planets are drawn by assets/planets.js, the same as the
   rest of the page. Everything waits for the visitor to press
   Play, and it can be paused, stepped through or closed.

   The timing and camera are plain functions with no page in
   them, so tests/film.test.mjs can check them.
========================================================= */

(function (root) {
  "use strict";

  /* side: which half of the screen the planet sits in (the words take the other).
     size: the planet's radius at the stop, as a share of the screen's shorter side.
     x, y: how far off the straight line the route bends here. */
  const STOPS = [
    {
      planet: "hero", label: "Iqra University", side: 1, size: 0.25, x: 0, y: 0,
      when: "Karachi, 2022 to 2026", title: "It starts with a degree.",
      text: "B.Sc. Computer Science, with machine learning, computer vision and embedded systems.",
      stat: "3.58", unit: "CGPA out of 4.0",
    },
    {
      planet: "pearlsaqi", label: "10Pearls", side: -1, size: 0.36, x: 16, y: -3,
      when: "10Pearls, July to October 2026", title: "Then I forecast the air.",
      text: "An internship that became a live forecast for 12 Pakistani cities, three days ahead.",
      stat: "0.913", unit: "R² for the next day, on held-out data",
    },
    {
      planet: "reflekt-ai", label: "Reflekt AI", side: 1, size: 0.35, x: -10, y: 4,
      when: "Reflekt AI, final-year project", title: "We built a mirror that coaches you.",
      text: "A team project. It checks your form as you exercise, and no photos leave it.",
      stat: "33", unit: "body points tracked",
    },
    {
      planet: "pr-triage-agent", label: "pr-triage-agent", side: -1, size: 0.25, x: 14, y: 2,
      when: "pr-triage-agent, my own project", title: "I gave an agent rules it can't break.",
      text: "It reviews code in a sandbox. It can raise a risk score, never lower it.",
      stat: "16", unit: "test pull requests with planted bugs",
    },
    {
      planet: "grounded-qa", label: "grounded-qa", side: 1, size: 0.36, x: -6, y: -4,
      when: "grounded-qa, my own project", title: "I made answers show their sources.",
      text: "When the documents don't cover a question, it says so instead of guessing.",
      stat: "58", unit: "golden questions check every build",
    },
    {
      planet: "contact", label: "Your team?", side: 1, size: 0.44, x: 0, y: 0,
      when: "Convocation January 2027", title: "Next mission: unassigned",
      text: "I'm looking for a graduate or junior role in AI, machine learning or Python. Your team could be the next stop.",
    },
  ];

  const TRAVEL = 2.4;   // seconds between stops
  const HOLD = 5.2;     // seconds at a stop
  const GAP = 100;      // distance between stops
  const NEAR = 12;      // distance to the planet at a stop
  const DRIFT = 0.04;   // the camera never quite stands still at a stop
  const LEG = TRAVEL + HOLD;

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const smooth = (p) => p * p * p * (p * (p * 6 - 15) + 10);

  /** The film ends as soon as the last stop is reached and its words are up. */
  const duration = (n = STOPS.length) => (n - 1) * LEG + TRAVEL;
  const startOf = (i) => i * LEG;

  /** Where on the route the camera is: -1 is the start, 0 the first stop, and so on. Never goes back. */
  function progress(t, n = STOPS.length) {
    const time = clamp(t, 0, duration(n));
    const leg = Math.min(n - 1, Math.floor(time / LEG));
    const into = time - leg * LEG;
    return leg - 1 + (1 - DRIFT) * smooth(clamp(into / TRAVEL, 0, 1)) + DRIFT * (into / LEG);
  }

  /** Which stop's words are showing, or -1 between stops. */
  function sceneAt(t, n = STOPS.length) {
    const time = clamp(t, 0, duration(n));
    const leg = Math.min(n - 1, Math.floor(time / LEG));
    const into = time - leg * LEG;
    if (into < TRAVEL * 0.62) return -1;
    return leg < n - 1 && into > LEG - 0.3 ? -1 : leg;
  }

  function camera(u, stops = STOPS) {
    const i = Math.floor(u), e = smooth(u - i);
    const at = (k) => stops[clamp(k, 0, stops.length - 1)];
    const a = at(i), b = at(i + 1);
    return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, z: u * GAP };
  }

  const api = { STOPS, TRAVEL, HOLD, LEG, GAP, NEAR, duration, startOf, progress, sceneAt, camera };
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
  film.setAttribute("aria-label", "My story, a 40-second film");
  film.hidden = true;

  const sky = make("canvas", "film-sky");
  sky.setAttribute("aria-hidden", "true");
  const space = make("div", "film-space");
  space.setAttribute("aria-hidden", "true");
  const words = make("div", "film-words");
  const spoken = make("p", "sr-only");
  spoken.setAttribute("aria-live", "polite");

  const planets = STOPS.map((stop) => {
    const p = PRESETS[stop.planet].pal;
    const el = make("div", "film-planet");
    // shown only when the GPU planets can't run
    el.style.setProperty("--ball", `radial-gradient(circle at 32% 30%, ${p[3]}, ${p[2]} 28%, ${p[1]} 58%, ${p[0]} 86%)`);
    const c = make("canvas", "planet-gl");
    c.dataset.planet = stop.planet;
    c.dataset.film = "";
    el.append(c);
    el.hidden = true;
    space.append(el);
    return { el, x: 0, y: 0, z: 0 };
  });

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
  const cv = link("button button-secondary", "Download CV", "Syeda-Warda-Rehman-CV.pdf");
  cv.setAttribute("download", "");
  const work = link("button button-secondary", "See my work", "#work");
  actions.append(hire, cv, work);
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

  film.append(sky, space, words, spoken, bar, closeBtn);
  document.body.append(film);

  const ctx = sky.getContext("2d");
  const BOX = 130; // the stars fill a box this deep that repeats along the route
  const stars = Array.from({ length: root.innerWidth < 700 ? 520 : 1100 }, () => ({
    x: (Math.random() - 0.5) * 190, y: (Math.random() - 0.5) * 130, z: Math.random() * BOX,
    r: 0.55 + Math.random() ** 3 * 1.7,
    color: Math.random() < 0.1 ? "#efc777" : Math.random() < 0.16 ? "#a9d4ea" : "#e9edf3",
  }));

  let W = 0, H = 0, focal = 1, base = [];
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
    base = STOPS.map((stop, i) => {
      const end = i === LAST;
      // a planet that sits at (sx, sy) with radius r on screen when the camera reaches its stop
      const r = stop.size * (tall ? Math.min(W * 0.8, H * 0.5) : Math.min(H, W * 0.62));
      const sx = tall ? (end ? W * 0.2 : 0) : stop.side * W * (end ? 0.27 : 0.235);
      const sy = tall ? -H * (end ? 0.27 : 0.23) : end ? H * 0.02 : -H * 0.04;
      const cam = camera(i);
      Object.assign(planets[i], { x: cam.x + (sx * NEAR) / focal, y: cam.y + (sy * NEAR) / focal, z: cam.z + NEAR });
      planets[i].el.style.width = planets[i].el.style.height = `${(2 * r).toFixed(1)}px`;
      return r;
    });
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
    const step = clamp((cam.z - was.z) / Math.max(frameTime, 0.004), 0, 110) * 0.075;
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

    planets.forEach((p, i) => {
      const d = p.z - cam.z;
      const seen = d > 1.6 && d < 98;
      if (p.el.hidden === seen) p.el.hidden = !seen;
      if (!seen) return;
      const [x, y] = place(p.x - cam.x, p.y - cam.y, d);
      p.el.style.transform = `translate(${(x - base[i]).toFixed(1)}px, ${(y - base[i]).toFixed(1)}px) scale(${(NEAR / d).toFixed(4)})`;
      p.el.style.opacity = Math.min(1, (98 - d) / 22, (d - 1.6) / 3.4).toFixed(3);
    });

    const along = (clamp(u, 0, LAST) / LAST) * 100;
    ship.style.left = `${along}%`;
    flown.style.transform = `scaleX(${along / 100})`;

    const now = sceneAt(time);
    if (now !== scene) show(now);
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
    spoken.textContent = `${stop.when}. ${stop.title} ${stop.text} ${stop.stat ? `${stop.stat} ${stop.unit}.` : ""}`;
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
    const leg = Math.floor(time / LEG);
    time = Math.min(duration(), time + dt);
    if (Math.floor(time / LEG) > leg) { sfx("warp"); controls(); }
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
      time = to === LAST ? duration() : startOf(to) + TRAVEL + HOLD * 0.6;
      pause();
      return;
    }
    time = startOf(to);
    sfx("warp");
    play();
  }

  /** The stop on screen, or the one being flown to. */
  const current = () => Math.min(LAST, Math.floor(time / LEG));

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
