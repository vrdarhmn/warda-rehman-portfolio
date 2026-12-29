// The 3D planets (assets/planets.js): their settings, and how they line up with the page.
// The shaders themselves are checked in a browser; these tests cover what can go wrong without one.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const { PRESETS, orientation, hexToLinear, types, FRAG } = require("../assets/planets.js");
const { STOPS } = require("../assets/film.js"); // the mission film has planets of its own
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../style.css", import.meta.url), "utf8");

const canvases = [...html.matchAll(/<canvas class="planet-gl" data-planet="([^"]+)">/g)].map((m) => m[1]);
const close = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

test("every planet on the page has settings, and every setting is used", () => {
  assert.equal(canvases.length, 10);
  const used = new Set([...canvases, ...STOPS.flatMap((s) => s.worlds.map((w) => w.planet))]);
  assert.deepEqual([...used].sort(), Object.keys(PRESETS).sort());
});

test("each card's planet is the project's own", () => {
  const cards = [...html.matchAll(/data-project="([^"]+)"[^>]*>\s*<div class="tile-planet[^"]*"><span><\/span><canvas class="planet-gl" data-planet="([^"]+)">/g)];
  assert.equal(cards.length, 8);
  for (const m of cards) assert.equal(m[2], m[1]);
});

test("a card's planet has rings exactly when its CSS fallback does", () => {
  const tiles = [...html.matchAll(/<div class="tile-planet( ringed)?"><span><\/span><canvas class="planet-gl" data-planet="([^"]+)">/g)];
  assert.equal(tiles.length, 8);
  for (const m of tiles) assert.equal(Boolean(PRESETS[m[2]].ring), Boolean(m[1]), m[2]);
});

test("settings are complete and valid", () => {
  const hex = /^#[0-9a-f]{6}$/i;
  for (const [name, p] of Object.entries(PRESETS)) {
    assert.ok(Object.values(types).includes(p.type), `${name}: type`);
    assert.equal(p.pal.length, 5, `${name}: five palette colours`);
    for (const c of [...p.pal, p.accent, p.atmo, ...(p.ringPal || [])]) assert.match(c, hex, `${name}: ${c}`);
    assert.ok(p.spin > 0 && p.spin < 0.2, `${name}: a slow spin`);
    if (p.light) assert.equal(p.light.length, 3, `${name}: light direction`);
  }
});

test("rings and air fit inside each planet's canvas", () => {
  for (const [name, p] of Object.entries(PRESETS)) {
    const room = 1 / p.scale; // the canvas half-width, in planet radii
    assert.ok(1 + p.atmoParams[1] < room, `${name}: atmosphere is clipped`);
    if (p.ring) {
      const [inner, outer, opacity, gap] = p.ring;
      assert.ok(inner > 1 && inner < outer, `${name}: ring starts outside the planet`);
      assert.ok(outer < room, `${name}: ring is clipped`);
      assert.ok(opacity > 0 && opacity <= 1 && gap > 0 && gap < 1, `${name}: ring opacity and gap`);
      assert.equal(p.ringPal.length, 3, `${name}: ring colours`);
    } else {
      assert.ok(room < 1.5, `${name}: a planet without rings should not pay for a large canvas`);
    }
  }
});

test("orientation is a pure rotation and the axis is its image of +Y", () => {
  for (const [incline, roll] of [[0, 0], [22, 16], [34, -28], [90, 45]]) {
    const { M, axis } = orientation(incline, roll);
    const row = (i) => M.slice(i * 3, i * 3 + 3);
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) assert.ok(close(dot(row(i), row(j)), i === j ? 1 : 0), `rows ${i},${j}`);
    }
    const det = M[0] * (M[4] * M[8] - M[5] * M[7]) - M[1] * (M[3] * M[8] - M[5] * M[6]) + M[2] * (M[3] * M[7] - M[4] * M[6]);
    assert.ok(close(det, 1), "no mirroring");
    assert.deepEqual(axis, [M[1], M[4], M[7]]);
    // The axis leans toward the viewer by the incline, so a ring's ellipse is sin(incline) as tall as it is wide
    assert.ok(close(axis[2], Math.sin((incline * Math.PI) / 180)));
  }
});

test("the hero planet's rings lie in the same plane as the moons' orbits", () => {
  const tilt = Number(css.match(/--tilt:\s*(-?[\d.]+)deg/)[1]);
  const skew = Number(css.match(/--skew:\s*(-?[\d.]+)deg/)[1]);
  // CSS tips the orbit plane back by --tilt and turns it by --skew (clockwise on screen when positive)
  assert.equal(PRESETS.hero.incline, 90 - tilt);
  assert.equal(PRESETS.hero.roll, -skew);
});

test("colours are converted to linear light for the shader", () => {
  assert.deepEqual(hexToLinear("#000000"), [0, 0, 0]);
  assert.deepEqual(hexToLinear("#ffffff"), [1, 1, 1]);
  const [r, g, b] = hexToLinear("#808080");
  assert.ok(r > 0.2 && r < 0.23 && r === g && g === b);
});

test("each world type compiles as its own program", () => {
  assert.ok(FRAG.startsWith("#version 300 es\n"));
  for (const t of Object.values(types)) assert.ok(FRAG.includes(`#if WORLD == ${t}`), `world ${t}`);
  assert.ok(!/\buType\b/.test(FRAG), "the world is chosen at compile time, not with a uniform");
  // Loops bounded by uZero are not unrolled, which is what keeps Direct3D's compile under a second
  assert.ok(!/for \(int i = 0; i < \d+; i\+\+\)/.test(FRAG), "a constant-bound loop would be unrolled");
});
