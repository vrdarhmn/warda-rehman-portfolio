// Slingshot, the gravity game (assets/game.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { missionFiles } from "../scripts/build-kb.mjs";

const require = createRequire(import.meta.url);
const G = require("../assets/game.js");
const missions = missionFiles(readFileSync(new URL("../script.js", import.meta.url), "utf8"));
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const rad = (deg) => (deg * Math.PI) / 180;

// One known three-star shot per mission (angle in degrees, power), found by a
// search over angles and powers. Moving a planet or a shard can break one.
const THREE_STAR = [[-44.68, 0.35], [-55.02, 0.425], [-59.53, 1], [87.84, 0.475], [38.09, 0.975], [53.71, 0.475], [18.55, 1], [59.54, 0.625]];

/** Every winning launch on a 1° by 0.05-power grid, at powers a player would use. */
function wins(level, lo = 0.35, hi = 1.0001) {
  const found = [];
  for (let deg = -180; deg < 180; deg += 1) {
    for (let p = lo; p <= hi; p += 0.05) {
      if (G.simulate(level, rad(deg), p).state === "win") found.push([deg, +p.toFixed(2)]);
    }
  }
  return found;
}

test("eight missions, each landing on a real project, none twice", () => {
  const ids = new Set(Object.keys(missions));
  assert.equal(G.LEVELS.length, 8);
  assert.equal(new Set(G.LEVELS.map((L) => L.project)).size, 8);
  assert.equal(new Set(G.LEVELS.map((L) => L.title)).size, 8);
  for (const L of G.LEVELS) assert.ok(ids.has(L.project), `${L.project} is not a mission in script.js`);
});

test("the probe, the beacon and the shards start clear of everything, on the board", () => {
  for (const L of G.LEVELS) {
    const bodies = [...L.planets, ...L.rocks];
    const onBoard = (pt, pad) => pt.x > pad && pt.x < G.W - pad && pt.y > pad && pt.y < G.H - pad;
    for (const body of bodies) {
      assert.ok(Math.hypot(body.x - L.start.x, body.y - L.start.y) > body.r + G.PROBE_R + 10, `${L.project}: the probe starts inside something`);
      assert.ok(Math.hypot(body.x - L.target.x, body.y - L.target.y) > body.r + L.target.r, `${L.project}: the beacon overlaps something`);
      for (const d of L.shards) assert.ok(Math.hypot(body.x - d.x, body.y - d.y) > body.r + G.SHARD_R, `${L.project}: a shard sits inside something`);
    }
    for (const m of L.moons || []) {
      const at = G.moonAt(m, 0);
      assert.ok(Math.hypot(at.x - L.start.x, at.y - L.start.y) > m.r + 40, `${L.project}: the moon starts on the probe`);
    }
    assert.ok(onBoard(L.start, 0) && onBoard(L.target, 0), `${L.project}: off the board`);
    assert.equal(L.shards.length, 2, `${L.project}: needs two shards`);
    for (const d of L.shards) assert.ok(onBoard(d, 30), `${L.project}: a shard is too close to the edge to see`);
  }
});

test("every mission can be won at powers a player would use", () => {
  for (const L of G.LEVELS) {
    const found = wins(L);
    assert.ok(found.length >= 5, `${L.project}: only ${found.length} winning launches`);
    const [deg, p] = found[0];
    const flight = G.simulate(L, rad(deg), p);
    assert.equal(flight.state, "win");
    assert.ok(flight.steps <= G.MAX_STEPS);
  }
});

test("every mission has a three-star shot with some room for error", () => {
  G.LEVELS.forEach((L, i) => {
    const [deg, p] = THREE_STAR[i];
    for (const d of [deg - 0.5, deg, deg + 0.5]) {
      const r = G.simulate(L, rad(d), p);
      assert.equal(r.state, "win", `${L.project}: the three-star shot at ${d}° no longer lands`);
      assert.equal(G.starsFor(L, r.got), 3, `${L.project}: the shot at ${d}° misses a shard`);
    }
  });
});

test("after the first mission, aiming straight at the beacon never works", () => {
  for (const L of G.LEVELS.slice(1)) {
    const dir = Math.atan2(L.target.y - L.start.y, L.target.x - L.start.x);
    for (const p of [0.4, 0.6, 0.8, 1]) {
      assert.notEqual(G.simulate(L, dir, p).state, "win", `${L.project}: a straight shot at power ${p} wins`);
    }
  }
});

test("stars: one for landing and one per shard on the same flight", () => {
  const L = G.LEVELS[0];
  assert.equal(G.starsFor(L, 0), 1);
  assert.equal(G.starsFor(L, 0b01), 2);
  assert.equal(G.starsFor(L, 0b10), 2);
  assert.equal(G.starsFor(L, 0b11), 3);
});

test("a wormhole sends the probe out of the other end, heading the same way", () => {
  const level = {
    start: { x: 100, y: 100 }, target: { x: 900, y: 500, r: 20 }, planets: [], rocks: [], shards: [],
    holes: [{ a: { x: 110, y: 100 }, b: { x: 600, y: 300 }, r: 20 }],
  };
  const s = { x: 100, y: 100, vx: 4, vy: 0, t: 0, got: 0, cool: 0, warps: 0 };
  assert.equal(G.step(level, s), "warp");
  assert.ok(Math.abs(s.y - 300) < 1e-9 && s.x > 600, "it comes out past the far end");
  assert.deepEqual([s.vx, s.vy], [4, 0]);
  // and it does not bounce straight back
  assert.equal(G.step(level, s), "fly");
});

test("moons move only with flight time, so every launch meets them in the same place", () => {
  const m = G.LEVELS[5].moons[0];
  assert.deepEqual(G.moonAt(m, 0), G.moonAt(m, 0));
  const a = G.moonAt(m, 0), b = G.moonAt(m, 100);
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 10);
  assert.ok(Math.abs(Math.hypot(b.x - m.cx, b.y - m.cy) - m.R) < 1e-9, "it stays on its orbit");
});

test("the thruster adds speed along the heading, once", () => {
  const s = { x: 0, y: 0, vx: 3, vy: 4, t: 0, got: 0, cool: 0, warps: 0 };
  G.thrust(s);
  assert.ok(Math.abs(Math.hypot(s.vx, s.vy) - (5 + G.BOOST)) < 1e-9, "it adds BOOST to the speed");
  assert.ok(Math.abs(Math.atan2(s.vy, s.vx) - Math.atan2(4, 3)) < 1e-9, "it keeps the heading");
});

test("the black hole pulls hard enough that a straight shot falls in", () => {
  const L = G.LEVELS.find((l) => l.planets.some((p) => p.look === "hole"));
  assert.ok(L, "one mission has a black hole");
  const dir = Math.atan2(L.target.y - L.start.y, L.target.x - L.start.x);
  assert.equal(G.simulate(L, dir, 1).state, "crash");
});

test("every station has a name on the map, a briefing and a three-line log", () => {
  const names = new Set();
  for (const L of G.LEVELS) {
    assert.ok(L.station && !names.has(L.station), `${L.project}: needs its own station name`);
    names.add(L.station);
    assert.ok(typeof L.brief === "string" && L.brief.length > 60 && L.brief.length < 260, `${L.project}: the briefing should be a few sentences`);
    assert.equal(L.log.length, 3, `${L.project}: one log line for the landing and one per data core`);
    for (const line of L.log) assert.ok(line.length > 20 && line.length < 130, `${L.project}: a log line is too short or too long`);
  }
});

test("the same launch always flies the same path", () => {
  for (const L of [G.LEVELS[3], G.LEVELS[5]]) {
    const a = G.simulate(L, -0.4, 0.7, true);
    const b = G.simulate(L, -0.4, 0.7, true);
    assert.deepEqual(a, b);
  }
});

test("the page has the game's canvas and controls", () => {
  for (const id of ["gameCanvas", "gameStatus", "gameCard", "gameRestart", "gameSkip", "gameStrip", "gameStars", "gameLaunches", "gamePower", "gameIntro", "gameStart", "gameSpeed", "gameFull", "gameT1", "gameT2", "gameT3", "gameBrief", "gameBriefText", "gameBriefGo", "gameBriefBtn", "gameNet"]) {
    assert.match(html, new RegExp(`id="${id}"`), `index.html is missing #${id}`);
  }
  assert.match(html, /<script src="assets\/game\.js/);
});
