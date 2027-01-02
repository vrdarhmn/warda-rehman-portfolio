// Builds assets/chat/kb.js, the knowledge base that mission control searches.
//
// Three sources, all public:
//   1. The mission files in script.js (the same data the project pop-ups show).
//   2. The README of each public project, fetched from GitHub at the branch
//      listed in content/sources.json.
//   3. The hand-written notes in content/notes.json (bio, skills, contact,
//      and the private projects, whose files are never read).
//
//   node scripts/build-kb.mjs        (or: npm run kb)
//
// Run it again after changing a mission file, a note or a README.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const SKIP_SECTIONS = /^(license.*|project layout|layout|files|development|project structure|repository structure|repo layout|contributing|acknowledgements?|credits|table of contents|contents|configuration)$/i;
const MAX_CHUNK = 700;

/** GitHub's heading anchor: lower case, punctuation dropped, spaces to hyphens. */
export function anchor(heading) {
  return heading
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .trim()
    .replace(/\s/g, "-");
}

/** Markdown inline syntax to plain text. */
export function plain(line) {
  return line
    .replace(/<[^>]+>/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(^|\s)\*([^*\s][^*]*)\*/g, "$1$2")
    .replace(/(^|\s)_([^_\s][^_]*)_/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}

function endSentence(text) {
  return /[.!?:]["”')]*$/.test(text) ? text : `${text}.`;
}

function tableRow(line) {
  return line
    .replace(/^\s*\|/, "")
    .replace(/\|\s*$/, "")
    .split("|")
    .map((cell) => plain(cell));
}

// A paragraph or list item that opens with a bold run-in head, such as
// "**Redact.** Tokens are...", is a small section of its own.
const RUN_IN = /^\*\*([^*]{2,60}?)[.:]?\*\*[.:]?\s+\S/;

/**
 * Split a README into sections of plain-text blocks (paragraphs, list items,
 * table rows). A block is { text, label? }: the label is a run-in head or the
 * first cell of a table row, and makes the block a passage of its own.
 */
export function sections(markdown, fallbackTitle) {
  const out = [];
  let current = { title: fallbackTitle, path: [], blocks: [] };
  let para = [];
  let fence = null;
  let table = null;
  const parents = [];

  const flushPara = () => {
    if (para.length) {
      const raw = para.join(" ");
      const text = plain(raw);
      const runIn = raw.match(RUN_IN);
      if (text) current.blocks.push({ text: endSentence(text), label: runIn ? plain(runIn[1]) : undefined });
      para = [];
    }
  };
  const flushTable = () => {
    if (!table) return;
    const [header, ...rows] = table;
    for (const row of rows) {
      if (row.every((cell) => /^:?-{2,}:?$/.test(cell) || cell === "")) continue;
      const [first, ...rest] = row;
      const body =
        header.length > 2
          ? rest.map((cell, i) => `${header[i + 1]} ${cell}`.trim()).join("; ")
          : rest.join("; ");
      const text = [first, body].filter(Boolean).join(": ");
      // A row with a short value, like "MAE: 8.80 AQI", reads best with the rest of
      // its table; a row that describes something, like a tool, stands alone.
      const label = first && first.length <= 60 && body.length >= 30 ? first : undefined;
      if (text) current.blocks.push({ text: endSentence(text), label });
    }
    table = null;
  };

  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trimEnd();
    const fenceMark = line.match(/^\s*(```|~~~)/);
    if (fenceMark) {
      if (fence === null) {
        flushPara();
        flushTable();
        fence = fenceMark[1];
      } else if (fenceMark[1] === fence) {
        fence = null;
      }
      continue;
    }
    if (fence !== null) continue;

    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      flushPara();
      flushTable();
      if (current.blocks.length) out.push(current);
      const level = heading[1].length;
      const title = plain(heading[2]);
      while (parents.length && parents[parents.length - 1].level >= level) parents.pop();
      const path = parents.map((p) => p.title);
      parents.push({ level, title });
      current = { title: level === 1 ? fallbackTitle : title, path, anchor: level === 1 ? "" : anchor(title), blocks: [] };
      continue;
    }

    if (/^\s*\|/.test(line)) {
      flushPara();
      (table ??= []).push(tableRow(line));
      continue;
    }
    flushTable();

    // A horizontal rule (---, ***, ___) only separates sections visually.
    if (line.trim() === "" || /^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      flushPara();
      continue;
    }
    const item = line.match(/^\s*(?:[-*+]|\d+[.)])\s+(.*)$/);
    if (item) {
      flushPara();
      para.push(item[1]);
      continue;
    }
    para.push(line.replace(/^\s*>\s?/, ""));
  }
  flushPara();
  flushTable();
  if (current.blocks.length) out.push(current);
  return out.filter((s) => !SKIP_SECTIONS.test(s.title));
}

// Group unlabelled blocks into passages of up to MAX_CHUNK characters; a
// labelled block is always its own passage. Blocks stay on separate lines so
// a table row or list item is never run into the next one.
export function chunk(blocks) {
  const chunks = [];
  let buf = "";
  const flush = () => {
    if (buf) chunks.push({ text: buf });
    buf = "";
  };
  for (const block of blocks) {
    if (block.label) {
      flush();
      chunks.push({ text: block.text, label: block.label });
      continue;
    }
    if (buf && buf.length + block.text.length + 1 > MAX_CHUNK) flush();
    buf = buf ? `${buf}\n${block.text}` : block.text;
  }
  flush();
  return chunks;
}

/** The `projects` object from script.js, the single source of the mission files. */
export function missionFiles(scriptSource) {
  const start = scriptSource.indexOf("const projects = {");
  const end = scriptSource.indexOf("\n};\n", start);
  if (start === -1 || end === -1) throw new Error("script.js: couldn't find `const projects = { ... };`");
  const literal = scriptSource.slice(start + "const projects = ".length, end + 2);
  // It's this repository's own file and holds only data, so evaluating it is safe.
  return new Function(`return (${literal});`)();
}

/** One passage per mission file: the overview, what was built, the stack. */
export function missionPassage(id, mission) {
  const lines = [mission.overview, ...mission.features.map(endSentence), `Technologies: ${mission.stack.join(", ")}.`];
  if (mission.live) lines.push(`There is a live demo at ${new URL(mission.live).host}.`);
  return {
    id: `mission:${id}`,
    kind: "mission",
    project: id,
    title: `${mission.title}: ${mission.subtitle}`,
    url: "#work",
    keywords: [mission.title, mission.category, ...mission.stack].flatMap((s) => s.split(/[\s/·]+/)).filter(Boolean),
    text: lines.join("\n"),
  };
}

async function fetchReadme(owner, { repo, branch }) {
  const url = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/README.md`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.text();
}

async function main() {
  const sources = JSON.parse(readFileSync(join(root, "content/sources.json"), "utf8"));
  const { notes } = JSON.parse(readFileSync(join(root, "content/notes.json"), "utf8"));
  const missions = missionFiles(readFileSync(join(root, "script.js"), "utf8"));

  const missing = Object.keys(missions).filter((id) => !sources.projects[id]);
  const extra = Object.keys(sources.projects).filter((id) => !missions[id]);
  if (missing.length || extra.length) {
    throw new Error(`content/sources.json and script.js disagree. Not in sources.json: ${missing.join(", ") || "none"}. Not in script.js: ${extra.join(", ") || "none"}.`);
  }

  const projects = {};
  const docs = [];
  let readmes = 0;

  for (const [id, mission] of Object.entries(missions)) {
    const source = sources.projects[id];
    const isPrivate = Boolean(source.private);
    projects[id] = {
      label: mission.title,
      mission: true,
      public: !isPrivate,
      live: mission.live ?? null,
      repo: isPrivate ? null : (mission.repo ?? null),
      aliases: source.aliases,
    };
    docs.push(missionPassage(id, mission));

    if (!source.readme || isPrivate) continue;
    const markdown = await fetchReadme(sources.owner, source.readme);
    readmes++;
    const base = `https://github.com/${sources.owner}/${source.readme.repo}`;
    const readmeUrl = source.readme.branch === "main" ? base : `${base}/blob/${source.readme.branch}/README.md`;
    for (const section of sections(markdown, mission.title)) {
      const url = section.anchor ? `${readmeUrl}#${section.anchor}` : readmeUrl;
      const title = [...section.path.slice(1), section.title].join(" / ") || mission.title;
      chunk(section.blocks).forEach(({ text, label }, i) => {
        docs.push({ id: `${id}:${section.anchor || "intro"}:${i}`, kind: "readme", project: id, title: label ? `${title} / ${label}` : title, url, text });
      });
    }
  }

  projects.about = { label: "About", mission: false, public: true, aliases: [] };
  projects.site = { label: "Mission control", mission: false, public: true, aliases: [] };
  for (const note of notes) {
    if (!projects[note.project]) throw new Error(`content/notes.json: note ${note.id} names unknown project ${note.project}`);
    docs.push({ id: `note:${note.id}`, kind: "note", project: note.project, title: note.title, url: note.url, text: note.text, keywords: note.keywords });
  }

  const kb = { version: 1, projects, docs };
  const outFile = join(root, "assets/chat/kb.js");
  writeFileSync(
    outFile,
    `/* Generated by scripts/build-kb.mjs from script.js, content/ and the project READMEs. Don't edit by hand. */\nwindow.MISSION_KB = ${JSON.stringify(kb, null, 1)};\n`,
  );
  console.log(`Wrote ${docs.length} passages (${Object.keys(missions).length} mission files, ${readmes} READMEs, ${notes.length} notes) to assets/chat/kb.js`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
