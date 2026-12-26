/* =========================================================
   MISSION CONTROL: the chat panel
   ---------------------------------------------------------
   Opens from the launcher button, the command palette (⌘K)
   or any [data-ask] button. The knowledge base (kb.js) loads
   the first time someone shows interest, not with the page.
   Everything is built with DOM methods, never innerHTML, so
   nothing a visitor types can become markup.
========================================================= */

(function () {
  "use strict";

  const launcher = document.getElementById("chatLauncher");
  const panel = document.getElementById("chatPanel");
  if (!launcher || !panel || !window.MissionBot) return;

  const log = document.getElementById("chatLog");
  const form = document.getElementById("chatForm");
  const input = document.getElementById("chatInput");
  const suggest = document.getElementById("chatSuggest");
  const closeBtn = document.getElementById("chatClose");
  const kbSrc = launcher.dataset.kb;
  const smallScreen = window.matchMedia("(max-width: 680px)");

  let botPromise = null;

  function loadBot() {
    botPromise ??= new Promise((resolve, reject) => {
      if (window.MISSION_KB) return resolve(window.MissionBot.createBot(window.MISSION_KB));
      const script = document.createElement("script");
      script.src = kbSrc;
      script.onload = () => (window.MISSION_KB ? resolve(window.MissionBot.createBot(window.MISSION_KB)) : reject(new Error("empty")));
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

  /* ---------- messages ---------- */

  function addMessage(who, ...children) {
    const msg = el("div", { class: `chat-msg ${who}` }, ...children);
    log.append(msg);
    msg.scrollIntoView({ block: "nearest", behavior: "auto" });
    log.scrollTop = log.scrollHeight;
    return msg;
  }

  function reply(answer) {
    switch (answer.kind) {
      case "answer": {
        const quote = el("p");
        answer.quote.forEach((sentence, i) => {
          if (i > 0) quote.append(" ");
          quote.append(sentence.mark ? el("mark", {}, sentence.text) : sentence.text);
        });
        const parts = [el("blockquote", { class: "chat-quote" }, quote), el("p", { class: "chat-source" }, el("span", {}, "SOURCE"), " ", sourceLink(answer.source))];
        if (answer.related.length) {
          parts.push(
            el(
              "div",
              { class: "chat-also" },
              el("span", {}, "ALSO RELEVANT"),
              el("ul", {}, answer.related.map((item) => el("li", {}, sourceLink(item, true)))),
            ),
          );
        }
        return parts;
      }
      case "list":
        return [
          el("p", {}, answer.about ? `${answer.projects.length} missions mention ${answer.about}. Open one:` : `There are ${answer.projects.length} missions on this page. Open one:`),
          el(
            "ul",
            { class: "chat-list" },
            answer.projects.map((p) =>
              el("li", {}, missionButton(p.name, p.label), p.live ? el("small", { class: "live" }, "live demo") : "", p.public ? "" : el("small", { class: "private" }, "private")),
            ),
          ),
        ];
      case "greeting":
        return [
          el("p", {}, "Hello. Ask about any of my projects, for example:"),
          suggestions(["How accurate is the AQI forecast?", "Does the support bot understand Roman Urdu?"]),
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
    suggest.hidden = true;
    addMessage("you", el("p", { dir: "auto" }, q));
    const pending = addMessage("bot pending", el("p", { class: "chat-typing" }, el("i"), el("i"), el("i"), el("span", { class: "sr-only" }, "Searching")));
    try {
      const bot = await loadBot();
      pending.classList.remove("pending");
      pending.replaceChildren(...reply(bot.ask(q)));
    } catch {
      pending.classList.remove("pending");
      pending.replaceChildren(el("p", {}, "The project docs didn't load. Check your connection, then ask again."));
    }
    log.scrollTop = log.scrollHeight;
  }

  /* ---------- open / close ---------- */

  let lastFocus = null;

  function open(question) {
    if (!panel.hidden && !question) {
      input.focus();
      return;
    }
    lastFocus = document.activeElement;
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add("open"));
    launcher.setAttribute("aria-expanded", "true");
    document.body.classList.add("chat-open");
    loadBot().catch(() => {});
    if (question) ask(question);
    setTimeout(() => input.focus(), 60);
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
