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

test("holding fire without steering loses every sector, on keys and on a mouse", () => {
  for (const still of [() => ({ ax: 0, ay: 0, fire: true }), () => ({ tx: 0, ty: 0, fire: true })])
    for (const i of all) assert.equal(fly(i, still).s.status, "lost", `sector ${i + 1}`);
  for (const i of all) { const { s } = fly(i, idle); assert.ok(s.status === "lost" || G.stars(s.got) < 3); }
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

test("a source wall asks a question, one opening answers it, and only that one is safe", () => {
  const walls = G.build(2).filter((o) => o.k === "source");
  assert.equal(walls.length, G.QUESTIONS.length);
  assert.ok(G.QUESTIONS.some((q) => q.ok === G.NONE) && G.QUESTIONS.some((q) => q.no.includes(G.NONE)), "saying it is not in the docs has to be right sometimes and wrong sometimes");
  assert.ok(new Set(walls.map((w) => w.pick)).size === 3, "the answer moves around");
  for (const w of walls) {
    const q = G.QUESTIONS.find((x) => x.ask === w.ask);
    assert.ok(w.ask.length <= 34, `too long to read in flight: ${w.ask}`);
    assert.equal(new Set(w.labels).size, 3);
    assert.equal(w.labels[w.pick], q.ok);
  }
  const w = walls[0], through = (h) => { const s = G.newState(2); s.objs = [{ ...w, z: 4 }]; s.x = G.HOLES[h]; for (let k = 0; k < 20; k++) G.step(s, { tx: G.HOLES[h], ty: 0 }); return s.shield; };
  for (const h of [0, 1, 2]) assert.equal(through(h), h === w.pick ? G.SHIELD : G.SHIELD - 1);
});

const walls = () => G.build(3).filter((o) => o.k === "wall");

test("every failed build has a log line, three steps and one answer", () => {
  assert.equal(walls().length, G.BUILDS.length);
  for (const w of walls()) {
    assert.ok(w.log.length <= 34, `too long to read in flight: ${w.log}`);
    assert.equal(new Set(w.steps.map((q) => q.cell)).size, 3);
    const B = G.BUILDS.find((b) => b.log === w.log);
    assert.equal(w.steps.find((q) => q.cell === w.bad).name, B.bad);
    for (const q of w.steps) { const p = G.cellPos(q.cell); assert.ok(Math.abs(p.x) <= G.BX && Math.abs(p.y) <= G.BY); }
  }
});

test("a build wall opens at the step that broke, and a healthy step only reports that it passed", () => {
  const shoot = (step) => { const w = structuredClone(walls()[0]), p = G.cellPos(step.cell), s = G.newState(3), seen = []; w.z = 90; s.objs = [w]; s.x = p.x; s.y = p.y; for (let k = 0; k < 100; k++) { G.step(s, { tx: p.x, ty: p.y, fire: true }); seen.push(...s.events.map((e) => e.e)); s.events = []; } return { w, seen, s }; };
  for (const step of walls()[0].steps) {
    const r = shoot(step), right = step.cell === walls()[0].bad;
    assert.equal(r.w.open, right);
    assert.equal(r.seen.includes("passed"), !right);
  }
});

test("shooting every panel in turn without reading the log loses", () => {
  const sweep = (s) => { const w = s.objs.find((o) => o.k === "wall" && o.z > s.z); if (!w) return G.pilot(s); const n = w.open ? w.steps.find((q) => q.cell === w.bad) : w.steps.find((q) => q.hp > 0) || w.steps[0], p = G.cellPos(n.cell); return { tx: p.x, ty: p.y, fire: true }; };
  assert.equal(fly(3, sweep).s.status, "lost");
});

const drones = () => G.build(4).filter((o) => o.k === "drone");

test("each wave of requests has honest ones and tricks, short enough to read", () => {
  assert.equal(drones().length, G.REQUESTS.length * 3);
  G.REQUESTS.forEach((W, w) => {
    const wave = drones().filter((o) => o.w === w);
    assert.deepEqual(wave.filter((o) => o.bad).map((o) => o.text).sort(), [...W.bad].sort());
    assert.deepEqual(wave.filter((o) => !o.bad).map((o) => o.text).sort(), [...W.ok].sort());
    assert.ok(W.ok.length && W.bad.length);
    for (const o of wave) { assert.ok(o.text.length <= 23, o.text); assert.ok(Math.abs(o.hx) + 1 <= G.BX); }
  });
});

test("stopping a trick is safe, letting one through or stopping an honest request costs a shield", () => {
  const run = (pick, shoot) => { const o = structuredClone(drones().find((d) => d.bad === pick)), s = G.newState(4), seen = []; o.z = 40; s.objs = [o]; for (let k = 0; k < 420; k++) { G.step(s, { tx: o.x, ty: o.y, fire: shoot }); seen.push(...s.events.map((v) => v.e)); s.events = []; } return { seen, shield: s.shield }; };
  let r = run(true, true); assert.ok(r.seen.includes("blocked")); assert.equal(r.shield, G.SHIELD);
  r = run(true, false); assert.ok(r.seen.includes("breach")); assert.equal(r.shield, G.SHIELD - 1);
  r = run(false, true); assert.ok(r.seen.includes("refused")); assert.equal(r.shield, G.SHIELD - 1);
  r = run(false, false); assert.ok(r.seen.includes("approved")); assert.equal(r.shield, G.SHIELD);
});

test("a stray shot at an honest request does no harm", () => {
  const o = structuredClone(drones().find((d) => !d.bad)), s = G.newState(4); o.z = 40; s.objs = [o];
  for (let k = 0; k < 300; k++) { G.step(s, { tx: o.x, ty: o.y, fire: k % 60 < 12 }); }
  assert.equal(s.shield, G.SHIELD); assert.equal(o.dead, undefined);
});

test("shooting every request, or none of them, loses", () => {
  const spray = (s) => { const d = s.objs.find((o) => o.k === "drone" && o.born && !o.gone); return d ? { tx: d.x, ty: d.y, fire: true } : G.pilot(s); };
  const pacifist = (s) => ({ ...G.pilot(s), fire: false });
  assert.equal(fly(4, spray).s.status, "lost");
  assert.equal(fly(4, pacifist).s.status, "lost");
});

test("steering, gates, guns and shields follow their rules", () => {
  const bare = (i, objs) => { const s = G.newState(i); s.objs = objs; return s; };
  const run = (s, input, n) => { const ev = []; for (let k = 0; k < n; k++) { G.step(s, input); ev.push(...s.events); s.events = []; } return ev.map((e) => e.e); };
  let s = bare(0, []); run(s, { ax: 1, ay: -1 }, 20); assert.ok(s.x > 1 && s.y < -1);
  s = bare(1, [{ k: "gate", x: 0, y: 0, z: 10, r: 3.1 }]); const e0 = s.energy; assert.ok(run(s, idle(), 30).includes("gate")); assert.ok(s.score > 0 && s.energy > e0);
  s = bare(1, [{ k: "gate", x: 8, y: 0, z: 10, r: 3.1 }]); assert.ok(run(s, idle(), 30).includes("miss")); assert.equal(s.score, 0);
  const rock = (z) => ({ k: "rock", x: 0, y: 0, z, r: 1.5, hp: 2, rot: 0, spin: 0, v: 0 });
  s = bare(0, [rock(8), rock(14)]); s.chain = 9; run(s, idle(), 40); assert.equal(s.shield, G.SHIELD - 1, "two hits at once cost one shield"); assert.equal(s.chain, 0);
  s = bare(0, [{ ...rock(60), iron: true, hp: 99 }]); assert.ok(run(s, { ax: 0, ay: 0, fire: true }, 60).includes("tink")); assert.equal(s.objs[0].dead, undefined);
  s = bare(6, []); run(s, { tx: 0, ty: 0 }, 150); assert.ok(Math.abs(s.x) > 2, "the black hole pulls a mouse too");
  s = bare(0, [{ k: "cell", x: 0, y: 0, z: 5 }]); s.shield = 2; run(s, idle(), 20); assert.equal(s.shield, 3);
});

test("the space between two openings is wall", () => {
  const s = G.newState(2), w = G.build(2).find((o) => o.k === "source" && o.pick === 1); s.objs = [{ ...w, z: 4 }]; s.x = 3;
  for (let k = 0; k < 20; k++) G.step(s, { tx: 3, ty: 0 });
  assert.equal(s.shield, G.SHIELD - 1);
});

test("lights charge the booster, and a long chain multiplies points up to five times", () => {
  const s = G.newState(0); s.objs = [{ k: "light", x: 0, y: 0, z: 6 }]; const before = s.energy;
  for (let k = 0; k < 20; k++) G.step(s, idle());
  assert.ok(s.energy > before && s.chain === 1);
  assert.deepEqual([0, 7, 8, 16, 32, 400].map((chain) => G.mult({ chain })), [1, 1, 2, 3, 5, 5]);
});

test("a data core the Echo dropped comes round again until it is picked up", () => {
  const s = G.newState(7); let drops = 0, last = null;
  while (s.t < 40) { s.shield = 9; s.foes = []; if (s.boss) s.boss.hp = Math.max(s.boss.hp, 15); const c = s.objs.find((o) => o.k === "core"); if (c && c !== last) { drops++; last = c; } s.objs = s.objs.filter((o) => o.k === "core"); G.step(s, { tx: s.boss && s.boss.stage ? -9 : G.mirror(s), ty: 0, fire: true }); }
  assert.ok(drops >= 3, `only ${drops} drops`);
});

test("the Echo is hit from the mirror line, and the line moves", () => {
  const hold = (off) => { const s = G.newState(7); while (s.t < 7 && s.status === "fly") { s.shield = 9; s.foes = []; s.objs = []; G.step(s, { tx: G.mirror(s) + off, ty: 0, fire: true }); } return s.boss.hp; };
  assert.ok(hold(0) < G.ECHO_HP);
  assert.equal(hold(5), G.ECHO_HP);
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
