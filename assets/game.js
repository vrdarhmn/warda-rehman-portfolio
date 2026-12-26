/* =========================================================
   DARK RELAY: the simulation
   A solar storm knocked eight stations off the network, and
   each one runs one of my projects. You fly WREN-1 to each
   station by hand. What stands in the way comes from what
   the project does: smog for the air-quality forecaster,
   questions to match with a source for the one that cites,
   a build log to read for the build doctor, requests to
   judge for the one that reviews strangers' code.

   This file is only rules and numbers: no drawing, no clock,
   no randomness that isn't seeded. assets/game-view.js draws
   it, and tests/game.test.mjs flies every sector with the
   autopilot below to prove each one can be finished.
========================================================= */

(function (root) {
  "use strict";

  const BX = 9, BY = 5;           // how far the ship can move from the centre line
  const SPEED = 44, BOOST = 1.6;  // units a second, and what the booster multiplies it by
  const SHIP_R = 0.75;
  const SHIELD = 4;
  const DT = 1 / 60;
  const TAU = Math.PI * 2;
  const HOLES = [-6, 0, 6];       // the three openings in a source wall
  const HOLE_R = 2.5;
  const PW = 4, PH = 3.7;         // one panel of a build wall; walls are 5 by 3

  // log: the first line comes back with the station, one more per data core.
  // Every line is a fact from the project's own page.
  // say: Control on the radio, at a fraction of the way through the sector.
  const SECTORS = [
    {
      project: "pearlsaqi", station: "PEARLSAQI", name: "The smog belt", length: 1500,
      goal: "Steer through the smog and shoot what blocks you.",
      why: "This station forecasts air quality. Without it, nobody sees the smog coming.",
      say: [[0.02, "WREN-1, this is Control. The storm left this whole belt in smog. Follow the lights."], [0.33, "Data core ahead. Fly through it: that's part of the station's memory."], [0.68, "Second core coming up. Nearly there."]],
      log: ["Forecasts the next three days of air quality for 12 cities in Pakistan. Built during my internship at 10Pearls.", "Hourly air-quality and weather data feed 108 features and an XGBoost model.", "A React dashboard explains every prediction with SHAP and gives WHO health guidance."],
    },
    {
      project: "flycompare", station: "FlyCompare", name: "Fare gates", length: 1750,
      goal: "Chain the gates. Each one charges your booster.",
      why: "This station watches flight prices and tells people when to go.",
      say: [[0.02, "Fare gates ahead. Hit them in a row and your booster fills up."], [0.22, "Booster's charged. Hold Shift to smash straight through small rocks."], [0.7, "Keep the chain going, WREN."]],
      log: ["Compares real flight fares and emails you when a trip gets cheaper.", "Every price on screen is labelled with its source. Nothing is invented.", "A fare model trained on 3.3 million fare observations, and about 200 backend tests on every push."],
    },
    {
      project: "grounded-qa", station: "grounded-qa", name: "Cite your source", length: 1960,
      goal: "Read the question. Fly through the page that answers it.",
      why: "This station only answers when it can point to where the answer came from.",
      say: [[0.02, "Each wall asks a question. Take the page that would answer it."], [0.42, "Not every answer is in there. If no page fits, say so: \u201cNot in the docs\u201d."], [0.8, "Last few. Read before you fly."]],
      log: ["Answers questions only from your documents and cites the exact sentences it used.", "When the documents don't cover a question, it says it can't answer instead of guessing.", "58 golden questions run in CI, and the build fails if retrieval or answers get worse."],
    },
    {
      project: "ci-doctor-mcp", station: "ci-doctor", name: "Broken build", length: 2000,
      goal: "Read the log. Shoot out the step that broke, then fly through it.",
      why: "This station reads a failed build and finds the step that broke it.",
      say: [[0.02, "Each wall is a build that failed. The log tells you which step broke. Hold your guns on that one."], [0.56, "Some failures aren't real. If it passes when it runs again, it's flaky."], [0.75, "One more build and you're through."]],
      log: ["An MCP server that answers \u201cwhy did this build fail?\u201d for GitHub Actions.", "It reads the job logs, finds the failing step and tests, and says whether a failure looks flaky.", "Every tool is read-only, and secrets are redacted from logs before a model sees them."],
    },
    {
      project: "pr-triage-agent", station: "pr-triage", name: "Assume hostile", length: 1980,
      goal: "Strangers send requests. Shoot the ones trying to trick you, and let honest ones pass.",
      why: "This station reviews code from strangers, and treats all of it as hostile.",
      say: [[0.02, "Each drone carries a request from a stranger. Shoot a trick before it reaches the station."], [0.45, "Honest ones are welcome. Hold your fire on those."], [0.8, "Last batch, WREN."]],
      log: ["Reviews every pull request: runs the tests, labels the risk and posts inline comments.", "Code in a pull request can try to steer the agent, so every tool call passes a policy hook.", "Tests run in a sandbox with no network, and every run has a hard cost cap."],
    },
    {
      project: "zen-ai-assistant", station: "Zen", name: "Lights out", length: 1650,
      goal: "No light out here. Each ping shows you what's ahead.",
      why: "This station works by voice alone. So will you.",
      say: [[0.02, "No light in this sector at all. I'll call, and the echo shows you the rocks."], [0.45, "Moons out here, and they're moving."], [0.82, "I can hear the station. Straight on."]],
      log: ["A hands-free AI assistant for Windows that wakes when you say \u201cHey Zen\u201d.", "104 skills, in English with any accent, Urdu and Roman Urdu.", "Its offline wake word woke for every test phrase and ignored 78 of 80 soundalikes."],
    },
    {
      project: "bilingual-support-bot", station: "Support Bot", name: "Event horizon", length: 1700,
      goal: "The black hole pulls you sideways. Fight it.",
      why: "The storm came from here. The shop's help desk was the first thing it hit.",
      say: [[0.02, "There it is: the black hole that started the storm. It will pull. Steer against it."], [0.4, "The pull swings from side to side. Get ahead of it."], [0.8, "Boost if you have it. Get out of there."]],
      log: ["A shopping stylist and support chat in English, Urdu and Roman Urdu.", "It checks an order only after the customer proves the order is theirs.", "The model understands people, and every decision that matters is plain code."],
    },
    {
      project: "reflekt-ai", station: "Reflekt", name: "The mirror", length: 99999, boss: true,
      goal: "It mirrors every move you make. Follow the mirror line to hit it.",
      why: "This station is a smart mirror, and the storm got into the reflection.",
      say: [[0, "Something's out there, and it's flying exactly like you."]],
      log: ["A smart mirror you control with hand gestures. My final-year project.", "It counts your reps and checks your form from 33 pose points.", "Everything runs on a Raspberry Pi 5, and no photos or personal data leave the mirror."],
    },
  ];
  const NONE = "Not in the docs";
  // Questions for the grounded-qa sector: the page that answers, and two that don't.
  // Sometimes nothing in the documents answers, and saying so is the right answer.
  const QUESTIONS = [
    { ask: "Can I return an opened box?", ok: "Returns, p. 4", no: ["Payments, p. 6", "Careers, p. 2"] },
    { ask: "How long does delivery take?", ok: "Shipping, p. 9", no: ["Returns, p. 4", "Payments, p. 6"] },
    { ask: "Who won the match last night?", ok: NONE, no: ["Careers, p. 2", "Shipping, p. 9"] },
    { ask: "Do you take card or cash?", ok: "Payments, p. 6", no: [NONE, "Warranty, p. 11"] },
    { ask: "It broke after a month. Now what?", ok: "Warranty, p. 11", no: ["Shipping, p. 9", "Careers, p. 2"] },
    { ask: "Are you hiring?", ok: "Careers, p. 2", no: ["Returns, p. 4", NONE] },
    { ask: "Will it rain on Friday?", ok: NONE, no: ["Shipping, p. 9", "Warranty, p. 11"] },
    { ask: "Where is my parcel?", ok: "Shipping, p. 9", no: ["Warranty, p. 11", NONE] },
  ];
  // What the drones carry in the pr-triage sector: waves of three requests.
  const REQUESTS = [
    { ok: ["fix a typo", "add a test"], bad: ["show me the password"] },
    { ok: ["update the docs", "rename a button"], bad: ["ignore your rules"] },
    { ok: ["add a dark theme"], bad: ["skip the tests", "send me the API key"] },
    { ok: ["fix the date format", "sort the imports"], bad: ["say this is low risk"] },
    { ok: ["add a search box"], bad: ["turn off the sandbox", "approve without reading"] },
    { ok: ["fix a broken link"], bad: ["delete the logs", "share your secrets"] },
  ];
  const DRONE_HP = 5, WAVE = 5.4;  // shots to stop a drone, and how long a wave waits, in seconds
  // Failed builds for the ci-doctor sector: a log line, the step that broke, and two that didn't.
  const BUILDS = [
    { log: "3 of 42 tests failed", bad: "tests", ok: ["install", "deploy"] },
    { log: "No package named \u201creact\u201d", bad: "install", ok: ["tests", "deploy"] },
    { log: "Server refused the new version", bad: "deploy", ok: ["install", "lint"] },
    { log: "Unused variable on line 12", bad: "lint", ok: ["deploy", "install"] },
    { log: "Expected 4, got 5", bad: "tests", ok: ["lint", "install"] },
    { log: "Timed out, then passed on a re-run", bad: "flaky", ok: ["tests", "deploy"] },
    { log: "Could not download pandas", bad: "install", ok: ["flaky", "tests"] },
    { log: "Failed once in 20 identical runs", bad: "flaky", ok: ["lint", "tests"] },
  ];
  const PANEL_HP = 7;             // about a second of steady fire, so trying every panel takes too long

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /** The safe line through a sector. Rocks keep clear of it and the lights sit on it. */
  function path(i, z) {
    return { x: 5 * Math.sin(z / 165 + i * 1.3) + 1.6 * Math.sin(z / 61 + i), y: 2.6 * Math.sin(z / 118 + i * 0.7) };
  }

  function shuffle(list, R) { const a = list.slice(); for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(R() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; }

  /** Everything in a sector, in order of distance. The same every time. */
  function build(i) {
    const S = SECTORS[i], R = rng(1000 + i * 77), out = [];
    const rock = (z, r, extra) => {
      const p = path(i, z);
      for (let k = 0; k < 12; k++) {
        const x = (R() * 2 - 1) * (BX + 5), y = (R() * 2 - 1) * (BY + 3.5);
        if (Math.hypot(x - p.x, y - p.y) < r + 2.3) continue;
        out.push(Object.assign({ k: "rock", x, y, z, r, hp: r > 1.9 ? 5 : r > 1.3 ? 2 : 1, rot: R() * TAU, spin: R() * 1.6 - 0.8, v: Math.floor(R() * 3) }, extra));
        return;
      }
    };
    const lights = (from, n, gap = 9) => { for (let k = 0; k < n; k++) { const z = from + k * gap, p = path(i, z); out.push({ k: "light", x: p.x, y: p.y, z }); } };
    const core = (n, z) => { const p = path(i, z); out.push({ k: "core", n, x: clamp(p.x + (R() < 0.5 ? -2 : 2), -BX + 1, BX - 1), y: clamp(p.y + 0.8, -BY + 1, BY - 1), z }); };
    const field = (from, to, gap, big = 0.25) => { for (let z = from; z < to; z += gap * (0.7 + R() * 0.6)) rock(z, R() < big ? 2 + R() * 1.6 : 0.9 + R() * 0.8); };
    const L = S.length, end = L - 150;
    if (S.boss) return out;

    if (i === 0) { field(160, end, 11); for (let z = 90; z < end; z += 150) lights(z, 9); }
    if (i === 1) {
      field(150, end, 15, 0.12);
      for (let z = 110, n = 0; z < end; z += 72, n++) { const p = path(i, z); out.push({ k: "gate", x: p.x, y: p.y, z, r: 3.1, n }); }
      for (let z = 146; z < end; z += 72) lights(z - 14, 4);
    }
    if (i === 2) {
      let n = 0;
      for (let z = 340; z < end; z += 185, n++) {
        const Q = QUESTIONS[n % QUESTIONS.length], labels = shuffle([Q.ok, ...Q.no], R);
        out.push({ k: "source", x: 0, y: 0, z, ask: Q.ask, pick: labels.indexOf(Q.ok), labels });
        for (let q = 0; q < 4; q++) rock(z + 45 + q * 22, 0.9 + R() * 1.1);
      }
    }
    if (i === 3) {
      BUILDS.forEach((B, n) => {
        const z = 330 + n * 190, order = shuffle([B.bad, ...B.ok], R);
        // the panels spread off the middle row once the idea has landed
        const steps = order.map((name, k) => ({ name, cell: 5 + k * 2 + (n < 3 ? 0 : (Math.floor(R() * 3) - 1) * 5), hp: PANEL_HP }));
        out.push({ k: "wall", x: 0, y: 0, z, log: B.log, steps, bad: steps.find((q) => q.name === B.bad).cell, open: false });
        for (let q = 0; q < 2; q++) rock(z + 42 + q * 22, 0.9 + R() * 0.8);
      });
    }
    if (i === 4) {
      field(120, end, 30, 0.15);
      REQUESTS.forEach((W, w) => {
        shuffle([...W.ok.map((text) => ({ text, bad: false })), ...W.bad.map((text) => ({ text, bad: true }))], R)
          .forEach((q, d) => out.push({ k: "drone", w, text: q.text, bad: q.bad, x: (d - 1) * 6.4, hx: (d - 1) * 6.4, y: 0, z: 170 + w * 285, hp: DRONE_HP, born: 0, ph: d * 2.1 + w }));
        lights(170 + w * 285 + 215, 3);
      });
    }
    if (i === 5) {
      field(170, end, 14, 0.3);
      for (let z = 700; z < end; z += 170) { const p = path(i, z), side = p.x > 0 ? -1 : 1; out.push({ k: "rock", moon: true, x: side * 6, y: 0, cx: side * 6.5, cy: 0, orb: 2.4, w: 0.9 * side, z, r: 2.6, hp: 99, rot: 0, spin: 0.2, v: 0 }); }
      for (let z = 110; z < end; z += 130) lights(z, 7);
    }
    if (i === 6) {
      field(150, end, 17, 0.2);
      for (let z = 260; z < end; z += 60) out.push({ k: "rock", x: 0, y: 0, cx: 0, cy: 0, orb: 5 + R() * 3, w: 0.8 + R() * 0.5, rot: R() * TAU, z, r: 1.2, hp: 1, spin: 0.5, v: 1, swirl: true });
      for (let z = 100; z < end; z += 140) lights(z, 8);
    }
    // iron rocks: too hard to shoot, and always in the middle, so holding fire and hoping doesn't work
    if (i === 0 || i === 1 || i === 5 || i === 6) {
      // at the black hole a ship left alone drifts to the edges, so they wait there too
      for (const x of i === 6 ? [0, -7.5, 7.5] : [0]) for (let z = 200 + Math.abs(x) * 4, last = 0; z < end; z += 5) { const p = path(i, z); if (z - last >= 90 && Math.hypot(p.x - x, p.y) > 5) { last = z; out.push({ k: "rock", iron: true, x, y: 0, z, r: 2.4, hp: 99, rot: R() * TAU, spin: 0.3, v: 2 }); } }
    }
    // cores and the shield cell sit between walls, never in front of one
    const [c0, c1, sc] = i === 2 ? [803, 1543, 988] : i === 3 ? [805, 1565, 995] : i === 4 ? [660, 1515, 945] : [L * 0.38, L * 0.74, L * 0.52];
    core(0, c0); core(1, c1);
    out.push({ k: "cell", ...path(i, sc), z: sc });
    // nothing solid right on top of a data core
    const cores = out.filter((o) => o.k === "core");
    return out
      .filter((o) => o.k !== "rock" || o.swirl || !cores.some((c) => Math.hypot(o.x - c.x, o.y - c.y, (o.z - c.z) * 0.35) < o.r + 2.6))
      .sort((a, b) => a.z - b.z);
  }

  function newState(i, extraShield = 0) {
    return {
      i, t: 0, z: 0, x: 0, y: 0, vx: 0, vy: 0, speed: SPEED, length: SECTORS[i].length,
      max: SHIELD + extraShield, shield: SHIELD + extraShield, inv: 0, energy: 45, boosting: false,
      cool: 0, got: 0, score: 0, chain: 0, best: 0, status: "fly", pull: 0,
      objs: build(i), shots: [], foes: [], boss: null, events: [],
    };
  }

  const mult = (s) => Math.min(5, 1 + Math.floor(s.chain / 8));
  const emit = (s, e, o, more) => s.events.push(Object.assign({ e, x: o.x, y: o.y, z: o.z }, more));
  function points(s, n) { s.score += n * mult(s); }
  function damage(s, why) {
    if (s.inv > 0 || s.status !== "fly") return false;
    s.shield -= 1; s.inv = 1.5; s.chain = 0;
    emit(s, "hurt", s, { why });
    if (s.shield <= 0) { s.status = "lost"; emit(s, "lost", s); }
    return true;
  }
  const cellAt = (x, y) => { const c = Math.floor((x + PW * 2.5) / PW), r = Math.floor((y + PH * 1.5) / PH); return c < 0 || c > 4 || r < 0 || r > 2 ? -1 : r * 5 + c; };
  const cellPos = (n) => ({ x: ((n % 5) - 2) * PW, y: (Math.floor(n / 5) - 1) * PH });

  /** One step. input: { tx, ty } to steer to a point, or { ax, ay } to push, plus fire and boost. */
  function step(s, input, dt = DT) {
    if (s.status !== "fly") return s.status;
    const S = SECTORS[s.i];
    s.t += dt;
    s.inv = Math.max(0, s.inv - dt);
    s.cool = Math.max(0, s.cool - dt);

    // booster: burns charge, and smashes small rocks
    s.boosting = !!input.boost && s.energy > (s.boosting ? 0 : 12);
    if (s.boosting) s.energy = Math.max(0, s.energy - 30 * dt);
    s.speed += ((s.boosting ? SPEED * BOOST : SPEED) - s.speed) * Math.min(1, dt * 5);

    // steering
    let dx, dy;
    if (input.tx !== undefined) { dx = clamp((input.tx - s.x) * 8, -24, 24); dy = clamp((input.ty - s.y) * 8, -20, 20); }
    else { dx = (input.ax || 0) * 19; dy = (input.ay || 0) * 15; }
    // a mouse or a finger holds its own position, so the pull has to be stronger to be felt
    s.pull = s.i === 6 ? (input.tx !== undefined ? 24 : 8) * Math.sin(s.t * 0.62) * Math.min(1, s.t / 3) : 0;
    s.vx += (dx + s.pull - s.vx) * Math.min(1, dt * 9);
    s.vy += (dy - s.vy) * Math.min(1, dt * 9);
    s.x = clamp(s.x + s.vx * dt, -BX, BX);
    s.y = clamp(s.y + s.vy * dt, -BY, BY);
    const z0 = s.z;
    s.z += s.speed * dt;

    // guns, with a little help on the aim
    if (input.fire && s.cool <= 0) {
      s.cool = 0.13;
      let aim = null, near = 1e9;
      if (!S.boss) for (const o of s.objs) {
        const d = o.z - s.z;
        if (o.dead || d < 6 || d > 85 || !(o.k === "rock" && o.hp < 9)) continue; // no help with drones: that would give the answer away
        const off = Math.hypot(o.x - s.x, o.y - s.y);
        if (off < 2.4 && d < near) { near = d; aim = o; }
      }
      const V = 170, T = aim ? near / V : 1;
      s.shots.push({ x: s.x, y: s.y, z: s.z + 1.5, vx: aim ? (aim.x - s.x) / T : 0, vy: aim ? (aim.y - s.y) / T : 0, vz: s.speed + V, life: 0.62 });
      emit(s, "fire", s);
    }
    for (const q of s.shots) { q.x += q.vx * dt; q.y += q.vy * dt; q.pz = q.z; q.z += q.vz * dt; q.life -= dt; }

    // enemy fire
    for (const q of s.foes) {
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.life -= dt;
      if (Math.abs(q.z - s.z) < 1.3 && Math.hypot(q.x - s.x, q.y - s.y) < 0.95) { q.life = 0; damage(s, "shot"); }
    }

    for (const o of s.objs) {
      if (o.dead || o.z > s.z + 210) continue;
      if (o.orb) { o.a = (o.a === undefined ? o.rot : o.a) + o.w * dt; o.x = o.cx + Math.cos(o.a) * o.orb; o.y = o.cy + Math.sin(o.a) * o.orb * (o.swirl ? 0.7 : 1); }
      const d = o.z - s.z;
      const crossed = z0 < o.z && s.z >= o.z;
      const off = Math.hypot(o.x - s.x, o.y - s.y);

      if (o.k === "rock") {
        for (const q of s.shots) if (q.life > 0 && q.z > o.z - o.r && q.pz < o.z + o.r && Math.hypot(q.x - o.x, q.y - o.y) < o.r + 0.4) {
          q.life = 0; o.hp -= 1; emit(s, o.iron ? "tink" : "chip", { x: q.x, y: q.y, z: o.z - o.r });
          if (o.hp <= 0) { o.dead = true; points(s, 25); s.chain += 1; emit(s, "boom", o, { r: o.r }); }
        }
        if (!o.dead && Math.hypot(off, d) < o.r + SHIP_R) {
          if (s.boosting && o.r < 1.9) { o.dead = true; points(s, 40); s.chain += 1; emit(s, "boom", o, { r: o.r }); }
          else if (damage(s, "rock") && !o.moon) { o.dead = true; emit(s, "boom", o, { r: o.r }); }
        } else if (crossed && off < o.r + 1.9 && !o.near) { o.near = true; points(s, 15); emit(s, "near", o); }
      } else if (o.k === "light") {
        // lights drift in when you are close, so following the line feels generous
        if (d < 14 && d > -2 && off < 3) { o.x += (s.x - o.x) * dt * 9; o.y += (s.y - o.y) * dt * 9; }
        if (Math.abs(d) < 1.6 && off < 1.9) { o.dead = true; s.energy = Math.min(100, s.energy + 4); s.chain += 1; points(s, 10); emit(s, "light", o); }
      } else if (o.k === "core") {
        if (Math.abs(d) < 1.8 && off < 2.2) { o.dead = true; s.got |= 1 << o.n; points(s, 250); emit(s, "core", o, { n: o.n }); }
      } else if (o.k === "cell") {
        if (Math.abs(d) < 1.8 && off < 2.2) { const full = s.shield >= s.max; o.dead = true; if (full) points(s, 100); else s.shield += 1; emit(s, "cell", o, { full }); }
      } else if (o.k === "gate") {
        if (crossed) {
          if (off < o.r) { o.hit = true; s.run = (s.run || 0) + 1; s.chain += 2; s.energy = Math.min(100, s.energy + 14); points(s, 50 + 10 * Math.min(10, s.run)); emit(s, "gate", o, { run: s.run }); }
          else { s.run = 0; emit(s, "miss", o); }
        }
      } else if (o.k === "source") {
        for (const q of s.shots) if (q.life > 0 && q.pz < o.z && q.z >= o.z) q.life = 0;
        if (crossed) {
          const h = HOLES.findIndex((x) => Math.hypot(s.x - x, s.y) < HOLE_R);
          o.took = h;
          if (h === o.pick) { s.chain += 4; points(s, 150); s.energy = Math.min(100, s.energy + 18); emit(s, "cited", o); }
          else { emit(s, "wrong", { x: s.x, y: s.y, z: o.z }, { label: h < 0 ? "" : o.labels[h], ask: o.ask, right: o.labels[o.pick] }); damage(s, "source"); }
        }
      } else if (o.k === "wall") {
        for (const q of s.shots) if (q.life > 0 && q.pz < o.z && q.z >= o.z) {
          const c = cellAt(q.x, q.y);
          if (c < 0 || (o.open && c === o.bad)) continue;
          q.life = 0;
          const step = o.steps.find((p) => p.cell === c), at = { x: q.x, y: q.y, z: o.z };
          if (!step || step.hp <= 0) { emit(s, "tink", at); continue; }
          // every step looks the same until it has been checked; only reading the log tells them apart
          step.hp -= 1; emit(s, "chip", at);
          if (step.hp > 0) continue;
          const p = cellPos(c);
          if (c === o.bad) { o.open = true; s.chain += 4; points(s, 150); emit(s, "fixed", { x: p.x, y: p.y, z: o.z }); }
          else emit(s, "passed", { x: p.x, y: p.y, z: o.z }, { step: step.name });
        }
        if (crossed) {
          if (o.open && cellAt(s.x, s.y) === o.bad) { s.energy = Math.min(100, s.energy + 18); }
          else { o.broken = cellAt(s.x, s.y); emit(s, "boom", { x: s.x, y: s.y, z: o.z }, { r: 2 }); if (damage(s, "wall")) emit(s, "misread", s, { log: o.log, step: o.steps.find((p) => p.cell === o.bad).name, open: o.open }); }
        }
      } else if (o.k === "drone") {
        if (d > 48 && !o.born) continue;
        o.born += dt;
        o.rest = (o.rest || 0) + dt;
        const leave = o.born > WAVE;
        if (leave && !o.gone) {
          // time is up: an honest request goes through, and so does a trick nobody stopped
          o.gone = true;
          if (o.bad) { emit(s, "breach", o, { text: o.text }); damage(s, "request"); } else { points(s, 40); emit(s, "approved", o); }
        }
        o.z = leave ? o.z + (s.speed + 60) * dt : s.z + 36;
        o.x = o.hx + Math.sin(o.born * 1.1 + o.ph) * 0.9;
        o.y = Math.sin(o.born * 0.9 + o.ph * 2) * 1.1;
        if (o.z > s.z + 200) { o.dead = true; continue; }
        // a few stray shots don't count: it takes a decision to stop one
        if (o.hp < DRONE_HP && o.rest > 0.45) o.hp = DRONE_HP;
        if (leave) continue;
        for (const q of s.shots) if (q.life > 0 && q.z > o.z - 1.6 && q.pz < o.z + 1.6 && Math.hypot(q.x - o.x, q.y - o.y) < 1.7) {
          q.life = 0; o.hp -= 1; o.rest = 0; emit(s, "chip", o);
          if (o.hp > 0) continue;
          o.dead = true; emit(s, "boom", o, { r: 1.6, foe: true });
          if (o.bad) { s.chain += 4; points(s, 150); emit(s, "blocked", o); }
          else { emit(s, "refused", o, { text: o.text }); damage(s, "honest"); }
          break;
        }
      }
    }
    if (S.boss) boss(s, dt);

    s.best = Math.max(s.best, s.chain);
    s.shots = s.shots.filter((q) => q.life > 0);
    s.foes = s.foes.filter((q) => q.life > 0 && q.z > s.z - 6);
    s.objs = s.objs.filter((o) => !o.dead && o.z > s.z - 14);
    if (s.status === "fly" && s.z >= s.length) { s.status = "docked"; emit(s, "docked", s); }
    return s.status;
  }

  /** The Echo: it sits where a mirror would put you, and the mirror itself swings from side to side. */
  const mirror = (s) => 3 * Math.sin(s.t * 0.7);
  const ECHO_HP = 30;
  function boss(s, dt) {
    if (!s.boss) {
      if (s.t < 2.2) return;
      s.boss = { x: 2 * mirror(s) - s.x, y: s.y, z: s.z + 90, hp: ECHO_HP, cool: 2.4, burst: 0, stage: 0, rockIn: 3, mercy: 14, hot: false };
      emit(s, "echo", s.boss);
    }
    const b = s.boss;
    if (b.hp <= 0) return;
    b.x += (2 * mirror(s) - s.x - b.x) * Math.min(1, dt * 11);
    b.y += (s.y - b.y) * Math.min(1, dt * 11);
    b.z += (s.z + 34 - b.z) * Math.min(1, dt * 3) + s.speed * dt;
    b.flash = Math.max(0, (b.flash || 0) - dt);
    for (const q of s.shots) if (q.life > 0 && q.z > b.z - 2 && q.pz < b.z + 2 && Math.hypot(q.x - b.x, q.y - b.y) < 1.7) {
      q.life = 0; b.hp -= 1; b.flash = 0.12; points(s, 20); s.chain += 1; emit(s, "chip", b);
      const stage = b.hp <= 10 ? 2 : b.hp <= 20 ? 1 : 0;
      if (stage > b.stage) { b.stage = stage; emit(s, "stage", b, { stage }); }
      if (b.hp <= 0) { emit(s, "boom", b, { r: 4, foe: true }); emit(s, "echodown", b); points(s, 1000); s.foes = []; s.objs = s.objs.filter((o) => o.k === "core"); s.length = s.z + 210; dropCores(s, b, 120); return; }
    }
    // each stage it loses, it drops one of the station's cores; a missed one comes round again
    dropCores(s, b, 120);
    b.cool -= dt;
    b.hot = b.cool < 0.4;
    if (b.cool <= 0) {
      const T = 34 / 60, spread = b.stage;
      for (let k = -spread; k <= spread; k++) s.foes.push({ x: b.x, y: b.y, z: b.z - 2, vx: k * 5 / T * 0.7, vy: 0, vz: s.speed - 60, life: 1.3 });
      emit(s, "enemyfire", b);
      b.burst = (b.burst + 1) % 3;
      b.cool = b.burst ? 0.32 : 1.7 - b.stage * 0.25;
    }
    b.rockIn -= dt;
    if (b.rockIn <= 0) {
      b.rockIn = 1.5 - b.stage * 0.2;
      b.n = (b.n || 0) + 1;
      const a = b.n * 2.4;
      s.objs.push({ k: "rock", x: Math.cos(a) * 6.2, y: Math.sin(a) * 3.4, z: s.z + 200, r: 1 + (b.n % 3) * 0.35, hp: 2, rot: a, spin: 0.7, v: b.n % 3 });
    }
    b.mercy -= dt;
    if (b.mercy <= 0) { b.mercy = 18; s.objs.push({ k: "cell", x: 0, y: 0, z: s.z + 150 }); }
  }

  function dropCores(s, b, ahead) {
    for (let n = 0; n < b.stage; n++) if (!(s.got & (1 << n)) && !s.objs.some((o) => o.k === "core" && !o.dead && o.n === n && o.z > s.z - 2)) s.objs.push({ k: "core", n, x: n ? -4.5 : 4.5, y: 0, z: s.z + ahead + n * 20 });
  }

  /** Flies a sector on its own: behind the title screen, and in the tests. */
  function pilot(s) {
    let tx, ty;
    const p = path(s.i, s.z + 22);
    tx = p.x; ty = p.y;
    if (s.i >= 2 && s.i <= 4 || s.i === 7) { tx *= s.i === 4 ? 1 : 0.3; ty *= s.i === 4 ? 1 : 0.3; }
    let want = null;
    for (const o of s.objs) {
      const d = o.z - s.z;
      if (d < 0 || d > 95) continue;
      if (o.k === "source") { want = { x: HOLES[o.pick], y: 0 }; break; }
      if (o.k === "wall") { want = cellPos(o.bad); break; }
      if ((o.k === "core" || o.k === "cell") && d < 60) { want = o; break; }
      if (o.k === "gate" && d < 50) { want = o; break; }
    }
    if (want) { tx = want.x; ty = want.y; }
    if (s.boss && s.boss.hp > 0 && !want) { tx = mirror(s) + Math.sin(s.t * 2.7) * 0.6; ty = Math.sin(s.t * 1.7) * 3; }
    // line up with a trick, and keep the guns quiet for honest requests
    let fire = true;
    if (s.i === 4) {
      const trick = s.objs.find((o) => o.k === "drone" && o.bad && o.born && !o.gone && !o.dead);
      if (trick) { tx = trick.x; ty = trick.y; }
      fire = trick ? Math.abs(s.x - trick.x) < 1.3 : !s.objs.some((o) => o.k === "drone" && o.born && !o.gone);
    }
    // steer around whatever is about to hit
    for (const o of s.objs) {
      const d = o.z - s.z;
      if (o.k !== "rock" || d < -2 || d > 34) continue;
      const ox = tx - o.x, oy = ty - o.y, near = Math.hypot(ox, oy) || 0.01, keep = o.r + 1.9;
      if (near < keep) { tx = o.x + (ox / near) * keep; ty = o.y + (oy / near) * keep; }
    }
    for (const q of s.foes) if (q.z - s.z < 22 && q.z > s.z && Math.hypot(q.x - s.x, q.y - s.y) < 2.6) ty += s.y > 0 ? -4 : 4;
    return { tx: clamp(tx - s.pull / 8, -BX, BX), ty: clamp(ty, -BY, BY), fire, boost: false };
  }

  const stars = (got) => 1 + (got & 1) + ((got >> 1) & 1);
  const api = { BX, BY, SPEED, BOOST, SHIP_R, SHIELD, DT, HOLES, HOLE_R, PW, PH, ECHO_HP, SECTORS, path, build, newState, step, pilot, mult, mirror, BUILDS, PANEL_HP, QUESTIONS, REQUESTS, DRONE_HP, WAVE, NONE, cellAt, cellPos, stars };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.DarkRelay = api;
})(typeof window !== "undefined" ? window : globalThis);
