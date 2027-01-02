// The mission film (assets/film.js): its timing, its flight path, and that it only says what the site says.
// How it looks is checked in a browser; these tests cover what can go wrong without one.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const { STOPS, GAP, NEAR, duration, startOf, progress, sceneAt, camera } = require("../assets/film.js");
const { PRESETS } = require("../assets/planets.js");
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const LAST = STOPS.length - 1;

test("the film runs for about 35 seconds and shows every stop once, in order", () => {
  assert.ok(duration() > 32 && duration() < 45, `${duration()} s`);
  const seen = [];
  for (let t = 0; t <= duration(); t += 0.05) {
    const s = sceneAt(t);
    if (s >= 0 && s !== seen.at(-1)) seen.push(s);
  }
  assert.deepEqual(seen, STOPS.map((_, i) => i));
  assert.equal(sceneAt(duration()), LAST, "the last words stay up");
  assert.equal(sceneAt(duration() + 60), LAST);
});

test("the words at each stop are up long enough to read", () => {
  for (let i = 0; i < LAST; i++) {
    const { title, text, stat = "", unit = "" } = STOPS[i];
    const count = `${title} ${text} ${stat} ${unit}`.trim().split(/\s+/).length;
    let up = 0;
    for (let t = startOf(i); t < startOf(i + 1); t += 0.01) if (sceneAt(t) === i) up += 0.01;
    assert.ok(count / up < 5.3, `${STOPS[i].label}: ${count} words in ${up.toFixed(1)} s`);
  }
});

test("the camera only ever moves forward, without jumps", () => {
  let before = progress(0);
  assert.equal(before, -1);
  for (let t = 1 / 60; t <= duration(); t += 1 / 60) {
    const u = progress(t);
    assert.ok(u >= before, `goes back at ${t.toFixed(2)} s`);
    assert.ok(u - before < 0.03, `jumps at ${t.toFixed(2)} s`);
    before = u;
  }
  for (let i = 1; i <= LAST; i++) assert.ok(Math.abs(progress(startOf(i)) - (i - 1)) < 1e-9);
  const a = camera(1.999999), b = camera(2);
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.01);
  assert.equal(camera(2).z, 2 * GAP);
});

test("every stop has its own planet with settings", () => {
  const planets = STOPS.flatMap((s) => s.worlds.map((w) => w.planet));
  for (const p of planets) assert.ok(PRESETS[p], p);
  assert.equal(new Set(planets).size, planets.length);
});

test("the story is told in the order it happened", () => {
  assert.deepEqual(STOPS.map((s) => s.label), ["Iqra University", "Projects", "DoubleSpeed", "10Pearls", "Your team?"]);
  const [, , fast, ...rest] = STOPS;
  assert.equal(fast.travel, rest[0].travel / 2, "DoubleSpeed is reached at double speed");
});

test("every project flown past is on the site under that name, and close enough to read while the words are up", () => {
  const html = read("index.html");
  const i = 1, { worlds, travel } = STOPS[i];
  const from = startOf(i) + travel, to = startOf(i + 1);
  assert.equal(worlds.length, 9);
  for (const w of worlds) {
    assert.ok(html.includes(`<h3>${w.name}</h3>`), w.name);
    let near = 0;
    for (let t = from; t < to + 1; t += 0.02) {
      const d = i * GAP + w.past + NEAR - progress(t) * GAP;
      if (d > 5 && d < 27) near += 0.02;
    }
    assert.ok(near > 1.2, `${w.name} can be read for ${near.toFixed(1)} s`);
  }
});

test("every number in the film is also on the site, and nobody else is named", () => {
  const site = read("index.html") + read("script.js") + read("content/notes.json");
  for (const s of STOPS) if (s.stat) assert.ok(new RegExp(`(?<![\\d.])${s.stat.replace(".", "\\.")}(?![\\d.]*\\d)`).test(site), `${s.label}: ${s.stat}`);
  assert.ok(!/sajjad|souljad|minal/i.test(read("assets/film.js")));
});

test("the page can open the film from the first screen and the command menu", () => {
  const html = read("index.html");
  assert.match(html, /<button[^>]*data-film hidden>/);
  assert.match(html, /data-command="film"/);
  assert.ok(html.indexOf("assets/film.js") > html.indexOf("assets/planets.js"), "film.js needs the planets");
  assert.ok(html.indexOf("assets/film.js") > html.indexOf("script.js"));
});
