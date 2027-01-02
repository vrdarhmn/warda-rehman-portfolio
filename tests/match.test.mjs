import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const { match, SHOWN, NOT_SHOWN, EXAMPLE } = createRequire(import.meta.url)("../assets/chat/match.js");
const box = { window: {} };
vm.runInNewContext(readFileSync(new URL("../assets/chat/kb.js", import.meta.url), "utf8"), box);
const kb = box.window.MISSION_KB;
const names = (post) => match(post).shown.map((s) => s.name);

test("every skill is backed by a project or note that mentions it", () => {
  const note = { job: "note:experience", skills: "note:skills" };
  for (const [name, asks, where, proof] of SHOWN) {
    assert.ok(where.length, name);
    for (const id of where) {
      const docs = note[id] ? kb.docs.filter((d) => d.id === note[id]) : kb.docs.filter((d) => d.project === id);
      assert.ok(docs.some((d) => (proof || asks).test(`${d.title} ${d.text}`)), `${name}: nothing about it in ${id}`);
    }
  }
});

test("no skill is listed as both shown and not shown", () => {
  const shown = new Set(SHOWN.map(([name]) => name));
  for (const [name] of NOT_SHOWN) assert.ok(!shown.has(name), name);
  assert.ok(NOT_SHOWN.some(([name]) => name === "Fine-tuning"), "no model here was fine-tuned");
});

test("the example post is matched, gaps included", () => {
  const { shown, missing } = match(EXAMPLE);
  for (const want of ["Python", "RAG", "AI agents", "FastAPI", "PostgreSQL", "Docker", "MCP", "LLM evaluation"]) assert.ok(shown.some((s) => s.name === want), want);
  assert.deepEqual(missing, ["Kubernetes", "Azure"]);
});

test("names that look alike are told apart", () => {
  assert.deepEqual(names("JavaScript"), []);
  assert.deepEqual(names("Java"), ["Java"]);
  assert.deepEqual(names("PostgreSQL"), ["PostgreSQL"]);
  assert.deepEqual(names("React Native"), []);
  assert.deepEqual(match("React Native").missing, ["React Native"]);
  assert.deepEqual(match("You will go above and beyond. R&D team.").missing, []);
  assert.deepEqual(match("Python, R, Go, Rust").missing, ["Go", "Rust", "R"]);
});

test("empty and huge posts are handled", () => {
  for (const post of ["", null, undefined, "We are a friendly team."]) assert.deepEqual(match(post), { shown: [], missing: [] });
  assert.doesNotThrow(() => match("python ".repeat(50000)));
});
