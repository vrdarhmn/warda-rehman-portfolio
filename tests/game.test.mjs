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

/** Every winning launch on a 1° by 0.05-power grid, at powers a player would use. */
function wins(level, lo = 0.4, hi = 0.96) {
  const found = [];
  for (let deg = -180; deg < 180; deg += 1) {
    for (let p = lo; p <= hi; p += 0.05) {
      if (G.simulate(level, (deg * Math.PI) / 180, p).state === "win") found.push([deg, +p.toFixed(2)]);
    }
  }
  return found;
}

test("every mission lands on a real project", () => {
  const ids = new Set(Object.keys(missions));
  assert.equal(G.LEVELS.length, 5);
  for (const L of G.LEVELS) assert.ok(ids.has(L.project), `${L.project} is not a mission in script.js`);
});

test("the probe and the beacon start clear of every planet and rock", () => {
  for (const L of G.LEVELS) {
    for (const body of [...L.planets, ...L.rocks]) {
      assert.ok(Math.hypot(body.x - L.start.x, body.y - L.start.y) > body.r + G.PROBE_R + 10, `${L.project}: the probe starts inside something`);
      assert.ok(Math.hypot(body.x - L.target.x, body.y - L.target.y) > body.r + L.target.r, `${L.project}: the beacon overlaps something`);
    }
    for (const pt of [L.start, L.target]) {
      assert.ok(pt.x > 0 && pt.x < G.W && pt.y > 0 && pt.y < G.H, `${L.project}: off the board`);
    }
  }
});

test("every mission can be won at a normal launch power, in under twenty seconds", () => {
  for (const L of G.LEVELS) {
    const found = wins(L);
    assert.ok(found.length >= 5, `${L.project}: only ${found.length} winning launches between 0.4 and 0.95 power`);
    const [deg, p] = found[0];
    const flight = G.simulate(L, (deg * Math.PI) / 180, p);
    assert.equal(flight.state, "win");
    assert.ok(flight.steps <= G.MAX_STEPS);
  }
});

test("after the first mission, aiming straight at the beacon never works", () => {
  for (const L of G.LEVELS.slice(1)) {
    const dir = Math.atan2(L.target.y - L.start.y, L.target.x - L.start.x);
    for (const p of [0.4, 0.6, 0.8, 1]) {
      assert.notEqual(G.simulate(L, dir, p).state, "win", `${L.project}: a straight shot at power ${p} wins`);
    }
  }
});

test("the same launch always flies the same path", () => {
  const L = G.LEVELS[2];
  const a = G.simulate(L, -0.4, 0.7, true);
  const b = G.simulate(L, -0.4, 0.7, true);
  assert.deepEqual(a, b);
});

test("the page has the game's canvas and controls", () => {
  for (const id of ["gameCanvas", "gameStatus", "gameCard", "gameRestart", "gameSkip", "gamePips"]) {
    assert.match(html, new RegExp(`id="${id}"`), `index.html is missing #${id}`);
  }
  assert.match(html, /<script src="assets\/game\.js/);
});
