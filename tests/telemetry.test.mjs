// The live status line on each project card (assets/telemetry.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { missionFiles } from "../scripts/build-kb.mjs";

const require = createRequire(import.meta.url);
const { ago, runState, describe, latestPush } = require("../assets/telemetry.js");
const missions = missionFiles(readFileSync(new URL("../script.js", import.meta.url), "utf8"));
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

const NOW = Date.parse("2026-12-24T12:00:00Z");
const before = (seconds) => new Date(NOW - seconds * 1000).toISOString();
const run = (status, conclusion, at = before(600)) => ({ status, conclusion, at, url: "https://github.com/vrdarhmn/x/actions/runs/1" });

test("relative times read the way people say them", () => {
  assert.equal(ago(before(10), NOW), "just now");
  assert.equal(ago(before(14 * 60), NOW), "14 minutes ago");
  assert.equal(ago(before(3 * 3600), NOW), "3 hours ago");
  assert.equal(ago(before(30 * 3600), NOW), "yesterday");
  assert.equal(ago(before(11 * 86400), NOW), "11 days ago");
  assert.equal(ago("not a date", NOW), "");
});

test("a run is passing, failing, running or says nothing", () => {
  assert.equal(runState(run("completed", "success")), "passing");
  assert.equal(runState(run("completed", "failure")), "failing");
  assert.equal(runState(run("completed", "timed_out")), "failing");
  assert.equal(runState(run("in_progress", null)), "running");
  assert.equal(runState(run("completed", "cancelled")), "unknown");
  assert.equal(runState(run("completed", "skipped")), "unknown");
  assert.equal(runState(undefined), "unknown");
});

test("CI cards say whether the build passes, and failures are shown, not hidden", () => {
  const gh = { repo: "grounded-qa", workflow: "ci.yml", label: "CI" };
  const repo = { pushed: before(2 * 3600) };
  assert.deepEqual(describe(gh, repo, run("completed", "success"), NOW),
    { state: "passing", lead: "CI passing", href: "https://github.com/vrdarhmn/x/actions/runs/1", rest: "pushed 2 hours ago" });
  assert.equal(describe(gh, repo, run("completed", "failure"), NOW).lead, "CI failing");
  assert.equal(describe(gh, repo, run("queued", null), NOW).lead, "CI running");
});

test("pipeline cards say when the job last ran", () => {
  const gh = { repo: "PEARLSAQI", workflow: "hourly_data_pipeline.yml", label: "Hourly data pipeline" };
  assert.equal(describe(gh, {}, run("completed", "success", before(16 * 60)), NOW).lead, "Hourly data pipeline ran 16 minutes ago");
  assert.equal(describe(gh, {}, run("completed", "failure", before(16 * 60)), NOW).lead, "Hourly data pipeline failed 16 minutes ago");
});

test("without a usable run a card falls back to its last push, or stays quiet", () => {
  const gh = { repo: "reflekt-ai" };
  assert.deepEqual(describe(gh, { pushed: before(11 * 86400) }, undefined, NOW), { state: "idle", lead: "Pushed 11 days ago", href: "", rest: "" });
  const cancelled = describe({ repo: "x", workflow: "ci.yml", label: "CI" }, { pushed: before(60) }, run("completed", "cancelled"), NOW);
  assert.equal(cancelled.lead, "Pushed 1 minute ago");
  assert.equal(describe(gh, undefined, undefined, NOW), null);
  assert.equal(describe(undefined, {}, undefined, NOW), null);
});

test("the hero shows the most recent push", () => {
  assert.equal(latestPush({ a: { pushed: "2026-12-01T00:00:00Z" }, b: { pushed: "2026-12-23T22:55:44Z" }, c: {} }), "2026-12-23T22:55:44Z");
  assert.equal(latestPush({}), "");
});

test("every public project with a card has live status, and private ones never call GitHub", () => {
  for (const [id, p] of Object.entries(missions)) {
    if (p.gh) {
      assert.ok(p.repo, `${id} has telemetry but no repository link`);
      assert.ok(p.repo.toLowerCase().endsWith(`/${p.gh.repo.toLowerCase()}`), `${id}: telemetry reads ${p.gh.repo} but the card links ${p.repo}`);
      assert.ok(html.includes(`data-telemetry="${id}"`), `${id} has telemetry but no status line on its card`);
    } else {
      assert.ok(!html.includes(`data-telemetry="${id}"`), `${id} has a status line but no gh field`);
    }
  }
  for (const id of ["eval-toolkit", "sheet-skills"]) assert.equal(missions[id].gh, undefined, `${id} is private`);
});
