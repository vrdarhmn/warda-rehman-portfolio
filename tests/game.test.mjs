// Dark Relay, the flight game: the rules are in assets/game.js, the drawing in assets/game-view.js.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { missionFiles } from "../scripts/build-kb.mjs";

const require = createRequire(import.meta.url);
const G = require("../assets/game.js");
const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
const missions = missionFiles(read("script.js"));
const html = read("index.html");
const view = read("assets/game-view.js");
const all = G.SECTORS.map((_, i) => i);

/** Fly a sector with a given pilot until it ends, collecting every event. */
function fly(i, pilot, extra = 0, limit = 150) {
  const s = G.newState(i, extra), events = [];
  while (s.status === "fly" && s.t < limit) { G.step(s, pilot(s)); events.push(...s.events); s.events = []; }
  return { s, events };
}
const idle = () => ({ ax: 0, ay: 0 });

test("eight sectors, each at the station of a different real project", () => {
  assert.equal(G.SECTORS.length, 8);
  assert.equal(new Set(G.SECTORS.map((S) => S.project)).size, 8);
  for (const S of G.SECTORS) assert.ok(Object.keys(missions).includes(S.project), `${S.project} is not in script.js`);
});

test("every station has a goal, a reason, radio lines and a three-line log", () => {
  for (const S of G.SECTORS) {
    assert.ok(S.goal && S.why && S.name && S.station);
    assert.ok(S.say.length >= 1);
    assert.equal(S.log.length, 3);
  }
});

test("the autopilot brings back every station with both data cores, so each sector can be finished in full", () => {
  for (const i of all) {
    const { s } = fly(i, G.pilot);
    assert.equal(s.status, "docked", `sector ${i + 1} ended ${s.status} at ${Math.round(s.z)}`);
    assert.equal(G.stars(s.got), 3, `sector ${i + 1} missed a core`);
    assert.ok(s.t < 60, `sector ${i + 1} took ${Math.round(s.t)}s`);
  }
});

test("doing nothing never recovers a full log, and usually loses", () => {
  const runs = all.map((i) => fly(i, idle).s);
  for (const s of runs) assert.ok(s.status === "lost" || G.stars(s.got) < 3);
  assert.ok(runs.filter((s) => s.status === "lost").length >= 5);
});

test("the same flight always goes the same way", () => {
  for (const i of [0, 4, 7]) {
    const a = fly(i, G.pilot).s, b = fly(i, G.pilot).s;
    assert.deepEqual([a.t, a.x, a.y, a.score, a.shield], [b.t, b.x, b.y, b.score, b.shield]);
  }
});

test("rocks leave the safe line and the data cores clear", () => {
  for (const i of all) {
    const objs = G.build(i), cores = objs.filter((o) => o.k === "core");
    for (const o of objs) {
      if (o.k !== "rock" || o.swirl || o.moon) continue;
      const p = G.path(i, o.z);
      assert.ok(Math.hypot(o.x - p.x, o.y - p.y) > o.r + G.SHIP_R, `sector ${i + 1}: a rock blocks the line at ${Math.round(o.z)}`);
    }
    if (!G.SECTORS[i].boss) assert.equal(cores.length, 2);
    for (const c of cores) assert.ok(Math.abs(c.x) <= G.BX && Math.abs(c.y) <= G.BY);
  }
});

test("a source wall has one opening that names a source, and only that one is safe", () => {
  const walls = G.build(2).filter((o) => o.k === "source");
  assert.ok(walls.length >= 6);
  for (const w of walls) {
    assert.equal(w.labels.length, 3);
    w.labels.forEach((label, h) => assert.equal(/page|section|table|line|appendix/.test(label), h === w.pick, label));
  }
  const w = walls[0], through = (h) => { const s = G.newState(2); s.objs = [{ ...w, z: 4 }]; s.x = G.HOLES[h]; for (let k = 0; k < 20; k++) G.step(s, { tx: G.HOLES[h], ty: 0 }); return s.shield; };
  for (const h of [0, 1, 2]) assert.equal(through(h), h === w.pick ? G.SHIELD : G.SHIELD - 1);
});

test("a build wall only opens at its failing panel", () => {
  const wall = G.build(3).find((o) => o.k === "wall");
  const shoot = (cell) => { const s = G.newState(3), p = G.cellPos(cell), o = { ...wall, z: 30 }; s.objs = [o]; s.x = p.x; s.y = p.y; for (let k = 0; k < 24; k++) G.step(s, { tx: p.x, ty: p.y, fire: true }); return o.open; };
  assert.equal(shoot(wall.bad), true);
  assert.equal(shoot(wall.bad === 7 ? 6 : 7), false);
});

test("the Echo mirrors the ship, so it can only be hit from near the middle", () => {
  const hold = (x) => { const s = G.newState(7); while (s.t < 8 && s.status === "fly") { s.shield = 9; s.foes = []; s.objs = []; G.step(s, { tx: x, ty: 0, fire: true }); } return s.boss.hp; };
  assert.ok(hold(0) < G.ECHO_HP);
  assert.equal(hold(6), G.ECHO_HP);
});

test("boosting uses charge, goes faster and smashes small rocks", () => {
  const s = G.newState(0); s.objs = [{ k: "rock", x: 0, y: 0, z: 40, r: 1, hp: 1, rot: 0, spin: 0, v: 0 }]; s.energy = 100;
  for (let k = 0; k < 50; k++) G.step(s, { ax: 0, ay: 0, boost: true });
  assert.ok(s.speed > G.SPEED * 1.4 && s.energy < 100);
  assert.equal(s.shield, G.SHIELD);
  assert.equal(s.objs.length, 0);
});

test("the ship stays inside the lane however hard it is pushed", () => {
  const s = G.newState(6); s.objs = [];
  for (let k = 0; k < 600; k++) { G.step(s, { ax: 1, ay: 1 }); assert.ok(Math.abs(s.x) <= G.BX && Math.abs(s.y) <= G.BY); }
});

test("the page has every element the view asks for", () => {
  const ids = new Set([...view.matchAll(/\$\("(\w+)"\)/g)].map((m) => m[1]).concat("game", "gameCanvas"));
  assert.ok(ids.size > 20);
  for (const id of ids) assert.ok(html.includes(`id="${id}"`), `#${id} is missing`);
  assert.ok(html.indexOf("assets/game.js") < html.indexOf("assets/game-view.js"));
});
