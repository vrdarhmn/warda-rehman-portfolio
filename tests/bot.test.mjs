// Tests for mission control, the site's chat. Run with: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";

import { anchor, chunk, missionFiles, sections } from "../scripts/build-kb.mjs";

const require = createRequire(import.meta.url);
const { createBot, FOLLOW_UPS, sentences, stem, tokens } = require("../assets/chat/bot.js");

const text = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const json = (path) => JSON.parse(text(path));

// kb.js is "window.MISSION_KB = {...};" so the page can load it from file:// too.
const kbSource = text("../assets/chat/kb.js");
const kb = JSON.parse(kbSource.slice(kbSource.indexOf("{"), kbSource.lastIndexOf("}") + 1));
const golden = json("./golden.json");
const holdout = json("./holdout.json");
const sources = json("../content/sources.json");
const missions = missionFiles(text("../script.js"));
const bot = createBot(kb);

function accuracy(cases) {
  const misses = cases.filter((c) => {
    const result = bot.ask(c.q);
    const project = result.kind === "answer" ? result.source.project : result.kind;
    return project !== c.project || (c.id && result.source?.id !== c.id);
  });
  return { rate: 1 - misses.length / cases.length, misses: misses.map((c) => c.q) };
}

test("answers the development questions from the right project", () => {
  const { rate, misses } = accuracy(golden.answerable);
  assert.ok(rate >= 0.95, `accuracy ${rate.toFixed(2)}; missed: ${misses.join(" | ")}`);
});

test("answers the held-out questions from the right project", () => {
  // First and only blind run (2026-12-24): 16 of 20 answered from the right
  // project, 4 of 4 off-topic questions declined. The four misses were fixed
  // afterwards, so this set is no longer blind; write a new one to measure again.
  const { rate, misses } = accuracy(holdout.answerable);
  assert.ok(rate >= 0.85, `accuracy ${rate.toFixed(2)}; missed: ${misses.join(" | ")}`);
});

test("declines questions the docs don't cover", () => {
  for (const q of [...golden.unanswerable, ...holdout.unanswerable]) assert.equal(bot.ask(q).kind, "none", q);
});

test("never answers a named project with a quote from another project", () => {
  const cases = [
    ["Does evaltk need the Anthropic SDK?", "eval-toolkit"],
    ["What does NovaDesk cost?", "novadesk"],
    ["Is VocaMate on the App Store?", "vocamate"],
    ["Does the bank management system use a database?", "bank"],
  ];
  for (const [q, project] of cases) {
    const result = bot.ask(q);
    if (result.kind === "answer") assert.equal(result.source.project, project, q);
    else assert.deepEqual([result.kind, result.project], ["none", project], q);
  }
});

test("recognises greetings, thanks and requests for the project list", () => {
  for (const c of golden.intents) assert.equal(bot.ask(c.q).kind, c.kind, c.q);
  const list = bot.ask("What projects have you built?");
  assert.deepEqual(
    list.projects.map((p) => p.name),
    Object.keys(missions),
  );
});

test("every quote comes from its source passage and marks one sentence", () => {
  for (const c of [...golden.answerable, ...holdout.answerable]) {
    const result = bot.ask(c.q);
    if (result.kind !== "answer") continue;
    const doc = kb.docs.find((d) => d.id === result.source.id);
    assert.equal(result.quote.filter((s) => s.mark).length, 1, c.q);
    for (const s of result.quote) assert.ok(doc.text.includes(s.text), `${c.q}: "${s.text}"`);
  }
});

test("empty and oversized questions are handled", () => {
  assert.equal(bot.ask("").kind, "empty");
  assert.equal(bot.ask("   ").kind, "empty");
  assert.doesNotThrow(() => bot.ask("forecast ".repeat(5000)));
});

test("every mission on the page is in the knowledge base, and nothing else", () => {
  assert.deepEqual(Object.keys(sources.projects).sort(), Object.keys(missions).sort());
  for (const id of Object.keys(missions)) {
    assert.equal(kb.projects[id]?.label, missions[id].title, id);
    assert.ok(kb.docs.some((d) => d.id === `mission:${id}`), id);
  }
  const html = text("../index.html");
  for (const id of Object.keys(missions)) assert.ok(html.includes(`data-project="${id}"`), `no card for ${id} in index.html`);
});

test("private projects contribute only their mission file and notes", () => {
  const privateIds = Object.entries(sources.projects).filter(([, p]) => p.private).map(([id]) => id);
  assert.ok(privateIds.length > 0);
  for (const doc of kb.docs) {
    if (privateIds.includes(doc.project)) assert.ok(doc.kind === "mission" || doc.kind === "note", doc.id);
    for (const id of privateIds) assert.ok(!doc.url.includes(`github.com/vrdarhmn/${id}`), doc.url);
  }
  for (const id of privateIds) {
    assert.equal(kb.projects[id].public, false);
    assert.equal(kb.projects[id].repo, null);
    assert.equal(missions[id].repo, undefined, `${id} is private but its mission file links a repository`);
  }
});

test("every passage has a source the page can link to", () => {
  for (const doc of kb.docs) {
    assert.ok(doc.id && doc.project && doc.title && doc.text, doc.id);
    assert.ok(kb.projects[doc.project], `${doc.id}: unknown project ${doc.project}`);
    assert.match(doc.url, /^(https:\/\/github\.com\/vrdarhmn\/|#[a-z]+$)/, doc.id);
    if (doc.url.startsWith("#")) assert.ok(text("../index.html").includes(`id="${doc.url.slice(1)}"`), `${doc.id}: no ${doc.url} on the page`);
  }
});

test("stemming treats word forms alike", () => {
  assert.equal(stem("evaluated"), stem("evaluate"));
  assert.equal(stem("forecasting"), stem("forecasts"));
  assert.equal(stem("languages"), stem("language"));
  assert.deepEqual(tokens("What is the sandbox?"), ["sandbox"]);
  assert.deepEqual(tokens("What skills does Warda have today?"), ["skill"]);
});

test("sentences split on full stops, not on abbreviations or colons", () => {
  assert.deepEqual(sentences("It reads Rs. 1,200 amounts. Then it stops."), ["It reads Rs. 1,200 amounts.", "Then it stops."]);
  assert.deepEqual(sentences("Redact: tokens are removed. Done."), ["Redact: tokens are removed.", "Done."]);
});

test("README parsing skips code blocks and tables of contents, and turns tables into sentences", () => {
  const md = [
    "# demo",
    "Intro text.",
    "## Table of Contents",
    "- [How it works](#how-it-works)",
    "## How it works",
    "```bash",
    "# not a heading",
    "```",
    "| Tool | What it does |",
    "|---|---|",
    "| `scan` | Finds **errors** in every log it is given |",
    "",
    "| Metric | Result |",
    "|---|---:|",
    "| MAE | 8.80 |",
    "| R² | 0.913 |",
    "---",
    "",
    "- **Redact.** Tokens are removed",
    "- plain item",
    "## License & Data Attribution",
    "MIT",
  ].join("\n");
  assert.deepEqual(
    sections(md, "demo").map((s) => [s.title, s.blocks]),
    [
      ["demo", [{ text: "Intro text.", label: undefined }]],
      [
        "How it works",
        [
          { text: "scan: Finds errors in every log it is given.", label: "scan" },
          { text: "MAE: 8.80.", label: undefined },
          { text: "R²: 0.913.", label: undefined },
          { text: "Redact. Tokens are removed.", label: "Redact" },
          { text: "plain item.", label: undefined },
        ],
      ],
    ],
  );
  assert.deepEqual(chunk([{ text: "a." }, { text: "b.", label: "B" }, { text: "c." }, { text: "d." }]), [
    { text: "a." },
    { text: "b.", label: "B" },
    { text: "c.\nd." },
  ]);
  assert.equal(anchor("Why it's built this way"), "why-its-built-this-way");
});

test("answers a recruiter's questions about Warda from the notes, and declines the rest", () => {
  const cases = {
    "What experience does she have?": "note:experience", "What is Warda's work experience?": "note:experience", "Did Warda work at 10Pearls?": "note:experience",
    "Tell me about DoubleSpeed": "note:experience", "Where did Warda study?": "note:education", "Where is Warda located?": "note:about", "Can I see the resume?": "note:contact",
    "Does Warda know Python?": "note:skills", "How accurate is the AQI forecast?": "note:pearlsaqi-accuracy",
  };
  for (const [q, id] of Object.entries(cases)) assert.equal(bot.ask(q).source?.id, id, q);
  for (const q of ["When was the 10Pearls internship?", "How long was your internship?", "When did you start at DoubleSpeed?"]) {
    const reply = bot.ask(q);
    assert.equal(reply.source?.id, "note:experience", q);
    assert.match(reply.quote.map((s) => s.text).join(" "), /July to October 2026|September 2025/, q);
  }
  for (const q of ["Did Warda work at Google?", "Does Warda know Kubernetes?", "Does Warda know Rust?", "What is Warda's phone number?", "Salary expectation?", "What is Warda's GPA?", "When is the convocation?", "How old is Warda?", "What is your notice period?", "Does Warda speak Urdu?"]) assert.equal(bot.ask(q).kind, "personal", q);
  for (const q of ["warda se rabta kaise karun?", "\u0648\u0631\u062f\u06c1 \u06a9\u0648\u0646 \u06c1\u06d2"]) assert.equal(bot.ask(q).kind, "urdu", q);
  assert.equal(bot.ask("Which projects use MCP?").source.id, "mission:ci-doctor-mcp");
  const python = bot.ask("Which projects use Python?");
  assert.equal(python.kind, "list"); assert.ok(python.projects.length > 1 && python.projects.length < 16);
});

test("the notes in the knowledge base match content/notes.json", () => {
  for (const n of json("../content/notes.json").notes) assert.ok(kb.docs.some((d) => d.id === `note:${n.id}` && d.text === n.text), `${n.id}: run npm run kb`);
});

test("every suggested follow-up question gets an answer about the same project", () => {
  for (const [id, questions] of Object.entries(FOLLOW_UPS)) {
    for (const q of questions) {
      const reply = bot.ask(q);
      assert.equal(reply.kind, "answer", q);
      assert.equal(reply.source.project, id, q);
    }
  }
  for (const id of Object.keys(missions)) if (Number(missions[id].number.match(/\d+/)[0]) <= 11) assert.ok(FOLLOW_UPS[id], id);
});
