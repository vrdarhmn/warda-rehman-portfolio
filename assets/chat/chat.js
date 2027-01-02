/* =========================================================
   MISSION CONTROL: the chat panel
   ---------------------------------------------------------
   Opens from the launcher button, the command palette (⌘K)
   or any [data-ask] button. The knowledge base (kb.js) loads
   the first time someone shows interest, not with the page.
   Everything is built with DOM methods, never innerHTML, so
   nothing a visitor types can become markup.
   Two views: questions (bot.js) and matching a job post
   against the projects (match.js).
========================================================= */

(function () {
  "use strict";

  const launcher = document.getElementById("chatLauncher");
  const panel = document.getElementById("chatPanel");
  if (!launcher || !panel || !window.MissionBot) return;

  const log = document.getElementById("chatLog");
  const form = document.getElementById("chatForm");
  const input = document.getElementById("chatInput");
  const home = document.getElementById("chatHome");
  const closeBtn = document.getElementById("chatClose");
  const resetBtn = document.getElementById("chatReset");
  const growBtn = document.getElementById("chatGrow");
  const statusText = document.getElementById("chatStatus");
  const kbSrc = launcher.dataset.kb;
  const smallScreen = window.matchMedia("(max-width: 680px)");

  let botPromise = null;

  const NEXT = window.MissionBot.FOLLOW_UPS;

  function loadBot() {
    botPromise ??= new Promise((resolve, reject) => {
      const online = () => { statusText.textContent = `Online, ${window.MISSION_KB.docs.length} passages on file`; };
      if (window.MISSION_KB) return resolve(window.MissionBot.createBot(window.MISSION_KB));
      const script = document.createElement("script");
      script.src = kbSrc;
      script.onload = () => {
        if (!window.MISSION_KB) return reject(new Error("empty"));
        online();
        resolve(window.MissionBot.createBot(window.MISSION_KB));
      };
      script.onerror = () => {
        script.remove();
        reject(new Error("load"));
      };
      document.body.appendChild(script);
    }).catch((error) => {
      botPromise = null;
      throw error;
    });
    return botPromise;
  }

  /* ---------- small DOM helpers ---------- */

  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key === "class") node.className = value;
      else if (key === "dataset") Object.assign(node.dataset, value);
      else node.setAttribute(key, value);
    }
    for (const child of children.flat()) {
      if (child !== null && child !== undefined && child !== false) node.append(child);
    }
    return node;
  }

  function missionButton(id, text) {
    return el("button", { type: "button", class: "chat-link", dataset: { mission: id } }, text);
  }

  function external(href, text) {
    return el("a", { href, target: "_blank", rel: "noopener noreferrer", class: "chat-link" }, text, " ↗");
  }

  function inPage(href, text) {
    return el("a", { href, class: "chat-link", dataset: { inpage: "" } }, text);
  }

  // Where a passage came from, as a link or a button that opens its mission file.
  function sourceLink(src, short = false) {
    if (src.kind === "mission") return missionButton(src.project, short ? `${src.label} mission file` : `the ${src.label} mission file`);
    if (src.kind === "readme") {
      const section = src.title === src.label ? "" : ` · ${src.title}`;
      return external(src.url, `${src.label} README${section}`);
    }
    if (src.url.startsWith("#")) {
      // Notes about a private project open that project's mission file.
      if (src.project !== "about" && src.project !== "site") return missionButton(src.project, short ? src.title : `my notes on ${src.label} (private repository)`);
      return inPage(src.url, short ? src.title : `${src.title} on this page`);
    }
    return external(src.url, src.title);
  }

  function suggestions(questions) {
    return el(
      "div",
      { class: "chat-chips" },
      questions.map((q) => el("button", { type: "button", class: "chat-chip", dataset: { q } }, q)),
    );
  }

  // The project's planet, in the colours its card uses
  function planet(id) {
    const dot = el("i", { "aria-hidden": "true" });
    const card = document.querySelector(`[data-project="${id}"]`);
    for (const name of ["--planet", "--planet-2"]) {
      const colour = card?.style.getPropertyValue(name);
      if (colour) dot.style.setProperty(name, colour);
    }
    return dot;
  }

  function act(href, text, { main = false, download = false } = {}) {
    const a = el("a", { href, class: `chat-act${main ? " main" : ""}` }, text);
    if (download) a.setAttribute("download", "");
    else if (/^https:/.test(href)) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    else if (href.startsWith("#")) a.dataset.inpage = "";
    return a;
  }

  const RESUME = document.querySelector(".header-resume")?.getAttribute("href");

  // What you can do with an answer: open the project, or act on a note about Warda
  function actions(source) {
    const project = window.MISSION_KB.projects[source.project];
    if (project?.mission) {
      return [
        el("button", { type: "button", class: "chat-act", dataset: { mission: source.project } }, "Open project"),
        project.live && act(project.live, "Live demo ↗"),
        project.public && project.repo && act(project.repo, "Code ↗"),
      ].filter(Boolean);
    }
    if (source.id === "note:contact") return [act(RESUME, "Download resume", { main: true, download: true }), act("#contact", "Write a message")];
    if (source.id === "note:experience" || source.id === "note:education") return [act("#experience", "See the timeline"), act(RESUME, "Download resume", { download: true })];
    if (source.id === "note:skills") return [act("#skills", "See all skills")];
    return [];
  }

  // Two questions worth asking next, about the same project
  function nextFor(source, asked) {
    const list = NEXT[source.project] || NEXT.about;
    return list.filter((q) => q.toLowerCase() !== asked.toLowerCase()).slice(0, 2);
  }

  /* ---------- messages ---------- */

  function addMessage(who, ...children) {
    const msg = el("div", { class: `chat-msg ${who}` }, ...children);
    log.append(msg);
    log.scrollTop = log.scrollHeight;
    return msg;
  }

  function reply(answer, asked) {
    switch (answer.kind) {
      case "answer": {
        const quote = el("p");
        answer.quote.forEach((sentence, i) => {
          if (i > 0) quote.append(" ");
          quote.append(sentence.mark ? el("mark", {}, sentence.text) : sentence.text);
        });
        const parts = [
          el(
            "div",
            { class: "chat-card" },
            el("p", { class: "chat-from" }, planet(answer.source.project), answer.source.project === "about" ? "About Warda" : answer.source.label),
            el("blockquote", { class: "chat-quote" }, quote),
            el("p", { class: "chat-source" }, "From ", sourceLink(answer.source)),
            el("div", { class: "chat-acts" }, actions(answer.source)),
          ),
        ];
        const next = nextFor(answer.source, asked);
        if (next.length) parts.push(el("div", { class: "chat-next" }, el("span", {}, "Ask next"), suggestions(next)));
        return parts;
      }
      case "list":
        return [
          el("p", {}, answer.about ? `${answer.projects.length} missions mention ${answer.about}. Open one:` : `There are ${answer.projects.length} missions on this page. Open one:`),
          el(
            "ul",
            { class: "chat-list" },
            answer.projects.map((p) =>
              el("li", {}, el("button", { type: "button", dataset: { mission: p.name } }, planet(p.name), p.label, p.live ? el("small", { class: "live" }, "Live demo") : p.public ? "" : el("small", {}, "Private"))),
            ),
          ),
        ];
      case "greeting":
        return [
          el("p", {}, "Hello. Ask about any of my projects, for example:"),
          suggestions(["How accurate is the AQI forecast?", "What is Warda's work experience?"]),
        ];
      case "urdu":
        return [el("p", { lang: "ur-Latn" }, "Jawab sirf English mein milega."), el("p", {}, "I can only answer in English for now. Ask again in English, or ", inPage("#contact", "write to Warda"), ".")];
      case "personal":
        return [el("p", {}, "That isn't in my notes, and I don't guess about people. ", inPage("#contact", "Ask Warda directly"), ".")];
      case "thanks":
        return [el("p", {}, "You're welcome. Ask another question any time.")];
      default: {
        const label = answer.project ? window.MISSION_KB.projects[answer.project]?.label : null;
        if (label) {
          return [
            el("p", {}, `Nothing in the ${label} docs covers that. Try rewording the question, or open `, missionButton(answer.project, `the ${label} mission file`), "."),
          ];
        }
        return [
          el("p", {}, "Nothing in my project docs covers that. I can only answer from what's written about my projects. Questions like these work:"),
          suggestions(["How does FlyCompare AI find cheaper flights?", "When is an LLM judge trusted?"]),
        ];
      }
    }
  }

  async function ask(question) {
    const q = question.trim().slice(0, 300);
    if (!q) {
      input.focus();
      return;
    }
    input.value = "";
    show("ask");
    home.hidden = true;
    resetBtn.hidden = false;
    addMessage("you", el("p", { dir: "auto" }, q));
    const pending = addMessage("bot pending", el("p", { class: "chat-typing" }, el("i"), el("i"), el("i"), el("span", { class: "sr-only" }, "Searching")));
    try {
      const bot = await loadBot();
      pending.classList.remove("pending");
      pending.replaceChildren(...reply(bot.ask(q), q));
    } catch {
      pending.classList.remove("pending");
      pending.replaceChildren(el("p", {}, "The project docs didn't load. Check your connection, then ask again."));
    }
    // Long answers start at their question, not at their last line
    log.scrollTop = Math.min(log.scrollHeight, Math.max(0, (pending.previousElementSibling || pending).offsetTop - log.offsetTop - 12));
  }

  function reset() {
    log.replaceChildren(home);
    home.hidden = false;
    resetBtn.hidden = true;
    log.scrollTop = 0;
    input.focus();
  }

  /* ---------- two views ---------- */

  const views = { ask: ["tabAsk", "viewAsk"], match: ["tabMatch", "viewMatch"] };
  const byId = (id) => document.getElementById(id);
  const matchForm = byId("matchForm"), matchInput = byId("matchInput"), matchResult = byId("matchResult");
  const current = () => (byId("viewMatch").hidden ? input : matchForm.hidden ? matchResult : matchInput);

  function show(name) {
    for (const [key, [tab, view]] of Object.entries(views)) {
      byId(tab).setAttribute("aria-selected", String(key === name));
      byId(tab).tabIndex = key === name ? 0 : -1;
      byId(view).hidden = key !== name;
    }
    resetBtn.hidden = name !== "ask" || !home.hidden;
  }
  for (const [key, [tab]] of Object.entries(views)) {
    byId(tab).addEventListener("click", () => { show(key); current().focus({ preventScroll: true }); });
    byId(tab).addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      const other = key === "ask" ? "match" : "ask";
      show(other);
      byId(views[other][0]).focus();
    });
  }

  /* ---------- matching a job post ---------- */

  const PLACES = { job: ["#experience", "DoubleSpeed"], skills: ["#skills", "Skills list"] };
  const nameOf = (id) => window.__missionProjects?.[id]?.title || id;

  function showMatch({ shown, missing }) {
    const total = shown.length + missing.length;
    const again = el("button", { type: "button", class: "chat-act" }, "Check another");
    again.addEventListener("click", () => { matchResult.hidden = true; matchForm.hidden = false; matchInput.select(); });
    if (!total) {
      matchResult.replaceChildren(
        el("p", { class: "chat-hello" }, "No skills found in that text"),
        el("p", { class: "chat-about" }, "I look for named skills such as Python, RAG or Docker. Paste the requirements part of the post and check again."),
        el("div", { class: "match-acts" }, again),
      );
    } else {
      const bar = el("div", { class: "match-bar", "aria-hidden": "true" });
      for (let i = 0; i < total; i++) {
        const part = el("i", i < shown.length ? { class: "yes" } : {});
        part.style.setProperty("--i", i);
        bar.append(part);
      }
      const write = act("#contact", "Write to Warda about it", { main: true });
      matchResult.replaceChildren(
        el("p", { class: "match-score" }, el("b", {}, `${shown.length} of ${total}`), el("span", {}, total === 1 ? "named skill is shown on this site" : "named skills are shown on this site")),
        bar,
        ...(shown.length ? [el("h3", {}, "Where each one is shown"), el("ul", { class: "match-rows" }, shown.map((s) => el("li", {}, el("b", {}, s.name), el("span", {}, s.where.map((id) => (PLACES[id] ? inPage(...PLACES[id]) : missionButton(id, nameOf(id))))))))] : []),
        ...(missing.length ? [el("h3", {}, "Not shown here"), el("p", { class: "match-missing" }, `${missing.join(", ")}. Nothing on this site uses ${missing.length === 1 ? "it" : "them"}, so ask Warda directly.`)] : []),
        el("div", { class: "match-acts" }, write, again),
      );
    }
    matchForm.hidden = true;
    matchResult.hidden = false;
    byId("matchLog").scrollTop = 0;
    matchResult.focus({ preventScroll: true });
  }
  matchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!matchInput.value.trim()) return matchInput.focus();
    showMatch(window.JobMatch.match(matchInput.value));
  });
  byId("matchExample").addEventListener("click", () => {
    matchInput.value = window.JobMatch.EXAMPLE;
    showMatch(window.JobMatch.match(matchInput.value));
  });

  /* ---------- open / close ---------- */

  let lastFocus = null;

  function open(question) {
    if (!panel.hidden && !question) {
      current().focus();
      return;
    }
    lastFocus = document.activeElement;
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add("open"));
    launcher.setAttribute("aria-expanded", "true");
    document.body.classList.add("chat-open");
    loadBot().catch(() => {});
    if (question) ask(question);
    setTimeout(() => current().focus({ preventScroll: true }), 60);
  }

  function close() {
    panel.classList.remove("open");
    launcher.setAttribute("aria-expanded", "false");
    document.body.classList.remove("chat-open");
    setTimeout(() => {
      if (!panel.classList.contains("open")) panel.hidden = true;
    }, 260);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    else launcher.focus();
  }

  window.openMissionChat = open;

  launcher.addEventListener("click", () => (panel.hidden ? open() : close()));
  closeBtn.addEventListener("click", close);
  resetBtn.addEventListener("click", reset);
  growBtn.addEventListener("click", () => {
    const large = panel.classList.toggle("large");
    growBtn.setAttribute("aria-pressed", String(large));
  });
  for (const type of ["pointerenter", "focus"]) launcher.addEventListener(type, () => loadBot().catch(() => {}), { once: true });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    ask(input.value);
  });

  panel.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-q]");
    if (chip) return ask(chip.dataset.q);
    const mission = event.target.closest("[data-mission]");
    if (mission && typeof window.openProject === "function") return window.openProject(mission.dataset.mission);
    if (event.target.closest("[data-inpage]") && smallScreen.matches) close();
  });

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-ask]");
    if (trigger) open(trigger.dataset.ask || undefined);
  });

  // Capture phase, so this runs before script.js closes a pop-up on the same
  // key press: Escape closes the pop-up or palette first, the chat after.
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || panel.hidden) return;
      if (document.querySelector(".project-modal.open, .command-overlay.open, .mobile-nav.open")) return;
      close();
    },
    true,
  );

  launcher.hidden = false;
})();
