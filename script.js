/* =========================================================
   PROJECT DATA
========================================================= */

const projects = {
  pearlsaqi: {
    number: "MISSION 01",
    category: "AI / FORECASTING",
    eyebrow: "INTERNSHIP PROJECT · 10PEARLS",
    title: "PEARLSAQI",
    subtitle: "Pakistan AQI Prediction & Forecasting Platform",
    overview:
      "Built during my internship at 10Pearls. An end-to-end air-quality platform for Pakistan that collects hourly air-quality and weather data, stores it in DuckDB, engineers 108 features and uses an XGBoost model to forecast the next three days of AQI for 12 cities. A Flask API serves a React dashboard that explains every prediction with SHAP.",
    features: [
      "Live current-hour AQI, six pollutants and weather per city",
      "3-day recursive forecast and 36-hour hourly outlook",
      "What-if scenario simulator with presets like Heavy Smog",
      "SHAP explainability for all 108 features",
      "WHO-guideline health guidance",
      "Hourly ingestion and daily pipeline on GitHub Actions"
    ],
    stack: ["Python", "XGBoost", "SHAP", "DuckDB", "Flask", "React", "Vite", "GitHub Actions"],
    live: "https://pearlsaqi.vercel.app",
    repo: "https://github.com/vrdarhmn/PEARLSAQI",
    images: [
      ["aqi-dashboard.webp", "Live AQI dashboard"],
      ["aqi-cities.webp", "City cards"],
      ["aqi-map.webp", "Pakistan AQI map"],
      ["aqi-forecast.webp", "Forecast and hourly outlook"],
      ["aqi-insights.webp", "Air quality insights"],
      ["aqi-explainability.webp", "Model explainability"]
    ],
    gh: { repo: "PEARLSAQI", workflow: "hourly_data_pipeline.yml", label: "Hourly data pipeline" }
  },

  flycompare: {
    number: "MISSION 02",
    category: "FULL-STACK / ML",
    eyebrow: "DEPLOYED PROJECT",
    title: "FlyCompare AI",
    subtitle: "Flight Fare Comparison & Price Alerts",
    overview:
      "A full-stack platform to compare real flight fares, see how they change and get emailed when a trip gets cheaper. React + TypeScript frontend, FastAPI backend and PostgreSQL, with a strict rule that nothing on screen is invented: every price is labelled by its source.",
    features: [
      "Real fares from the Aviasales Data API (optionally Duffel)",
      "Sign-in with emailed one-time codes or a password",
      "Price alerts checked every few hours, emailed on each new low",
      "Insights, travel guides and a day-by-day trip planner",
      "Log-ridge fare model trained on 3.3M fare observations",
      "~200 backend tests run by GitHub Actions on every push"
    ],
    stack: ["React", "TypeScript", "Vite", "FastAPI", "PostgreSQL", "SQLAlchemy", "Recharts", "MapLibre"],
    live: "https://flycompare-ai.vercel.app",
    repo: "https://github.com/vrdarhmn/flycompare-ai",
    images: [
      ["fly-home.webp", "Home and flight search"],
      ["fly-trip-planner.webp", "Trip planner"],
      ["fly-travel-guide.webp", "Travel guide"],
      ["fly-insights.webp", "Insights"],
      ["fly-how-its-built.webp", "How it's built"]
    ],
    gh: { repo: "flycompare-ai", workflow: "price-alerts.yml", label: "Price-alert check" }
  },

  "zen-ai-assistant": {
    number: "MISSION 03",
    category: "AI / VOICE ASSISTANT",
    eyebrow: "OPEN SOURCE · WINDOWS · UNITY",
    title: "Zen",
    subtitle: "Zero-Effort Navigator: a hands-free AI assistant for Windows",
    overview:
      "Say “Hey Zen” and it runs your PC, looks at your screen or webcam, fetches live information, and keeps your tasks, notes, routines and memories. Common commands are matched instantly and for free; anything else goes to Gemini, which can call all 104 skills itself, and a small Ollama model takes over when Gemini can't answer. It understands English in any accent, Urdu and Roman Urdu, and a Unity frontend draws it as a particle avatar that reacts to its own voice.",
    features: [
      "104 skills: apps, files, reminders, focus sessions, routines, maps and live information",
      "Offline “Hey Zen” wake word with Vosk: woke for every test phrase and ignored 78 of 80 soundalikes",
      "Gemini as the brain, with an offline Ollama fallback that is offered only the ten best-matching skills",
      "Answers from your own notes and files, and says which file the answer came from",
      "A rulebook checked on every action; shutting down or sending a message always asks first",
      "Unity 6 frontend: about 14,000 GPU particles, a 3D memory palace and live system telemetry"
    ],
    stack: ["Python", "Gemini", "Ollama", "Vosk", "edge-tts", "Unity", "MediaPipe"],
    repo: "https://github.com/vrdarhmn/zen-ai-assistant",
    gh: { repo: "zen-ai-assistant" }
  },

  "reflekt-ai": {
    number: "MISSION 04",
    category: "COMPUTER VISION / EMBEDDED",
    eyebrow: "FINAL-YEAR PROJECT · RASPBERRY PI 5",
    title: "Reflekt AI",
    subtitle: "A smart mirror you control with hand gestures",
    overview:
      "My final-year project. A camera behind a two-way mirror watches your hand, face and body, and the screen behind the glass gives you a skin analysis, a workout coach that counts your reps and checks your form, a personal diet plan and a progress dashboard for each person who uses it. Everything runs on a Raspberry Pi 5, and no photos or personal data leave the mirror.",
    features: [
      "Hand-gesture cursor with MediaPipe Hands: point to move, a V-sign to click, a fist to go back",
      "Skin analysis on the skin only, with eyes, brows, lips and hair masked out using Face Mesh",
      "Rep counting and form warnings for squats, push-ups, curls and shoulder press from 33 pose points",
      "Diet plans from the Mifflin-St Jeor formula, adjusted for each person's goal",
      "Profiles made with an on-screen keyboard, and a guest mode that saves nothing",
      "107 automatic tests, including a click-through of every screen with no camera"
    ],
    stack: ["Python", "MediaPipe", "OpenCV", "pygame", "Raspberry Pi 5"],
    repo: "https://github.com/vrdarhmn/reflekt-ai",
    gh: { repo: "reflekt-ai" }
  },

  "pr-triage-agent": {
    number: "MISSION 05",
    category: "AI AGENTS / CODE REVIEW",
    eyebrow: "OPEN SOURCE · CLAUDE AGENT SDK",
    title: "pr-triage-agent",
    subtitle: "A pull request reviewer that treats every pull request as hostile",
    overview:
      "A pull request reviewer built on the Claude Agent SDK. When a pull request opens, it checks out the code, runs the tests in a sandbox, labels the risk as low, medium or high, and posts a review with inline comments. Code, tests and descriptions in a pull request can all try to steer the agent, so every tool call passes a policy hook and the tests run with no network.",
    features: [
      "Every tool call checked by a policy hook",
      "Tests run in an OS sandbox with no network",
      "Rules score the diff first: the model can raise the risk but never lower it",
      "A hard cost cap on every run, logged with its cost, turns and tool calls",
      "Traces with OpenTelemetry",
      "Measured on 16 pull requests with planted bugs"
    ],
    stack: ["Python", "Claude Agent SDK", "FastAPI", "OpenTelemetry", "GitHub Actions"],
    repo: "https://github.com/vrdarhmn/pr-triage-agent",
    gh: { repo: "pr-triage-agent", workflow: "ci.yml", label: "CI" }
  },

  "ci-doctor-mcp": {
    number: "MISSION 06",
    category: "MCP / DEVELOPER TOOLS",
    eyebrow: "OPEN SOURCE · MODEL CONTEXT PROTOCOL",
    title: "ci-doctor-mcp",
    subtitle: "Answers “why did this build fail?” for GitHub Actions",
    overview:
      "An MCP server that answers “why did this build fail?” for GitHub Actions. Point Claude or any MCP client at a repository and it reads the job logs, finds the failing step, the error lines and the failing tests, says whether the failure looks flaky and suggests a next step. Every tool is read-only, and secrets are redacted from logs before a model sees them.",
    features: [
      "Four read-only tools: failed runs, run diagnosis, flaky tests and job logs",
      "Groups matrix jobs that failed the same way",
      "Finds flaky tests from re-runs and from commits that passed elsewhere",
      "Redacts tokens and secrets from every log",
      "209 tests and an eval gate in CI",
      "Scored on blind holdout sets written before tuning"
    ],
    stack: ["TypeScript", "Node.js", "MCP SDK", "Zod", "Vitest", "GitHub API"],
    repo: "https://github.com/vrdarhmn/ci-doctor-mcp",
    gh: { repo: "ci-doctor-mcp", workflow: "ci.yml", label: "CI" }
  },

  "grounded-qa": {
    number: "MISSION 07",
    category: "AI / RAG",
    eyebrow: "OPEN SOURCE · RETRIEVAL",
    title: "grounded-qa",
    subtitle: "Question answering that cites its sources or says it can't answer",
    overview:
      "A question-answering service that answers only from your documents, cites the exact sentences it used, and says it can't answer when the documents don't cover the question. A golden question set runs in CI, and the build fails if retrieval or answer quality drops below set thresholds.",
    features: [
      "Hybrid retrieval: BM25 or Postgres full-text search plus embeddings, merged with Reciprocal Rank Fusion",
      "Cited answers from Claude, every claim tied to a source and a quote",
      "One fixed refusal sentence when the sources don't hold the answer",
      "Eval gate: 48 answerable and 10 unanswerable golden questions",
      "In-memory index or Postgres with pgvector, both passing the same gate",
      "FastAPI service with API-key protection"
    ],
    stack: ["Python", "Claude API", "FastAPI", "PostgreSQL", "pgvector", "NumPy"],
    repo: "https://github.com/vrdarhmn/grounded-qa",
    gh: { repo: "grounded-qa", workflow: "ci.yml", label: "CI" }
  },

  "bilingual-support-bot": {
    number: "MISSION 08",
    category: "AI / CONVERSATIONAL",
    eyebrow: "LIVE DEMO · ENGLISH · URDU · ROMAN URDU",
    title: "Bilingual Support Bot",
    subtitle: "Shopping stylist and support chatbot in English, Urdu and Roman Urdu",
    overview:
      "A shopping stylist and support chatbot for a fictional clothing shop in Pakistan. It chats in English, Urdu and Roman Urdu, suggests outfits for an occasion and a budget, fills a bag, checks orders only after the customer proves the order is theirs, and hands the chat to a person when it should. The model understands people; every decision that matters is plain code.",
    features: [
      "Product cards, comparisons and a bag with size and stock checks",
      "Order lookups only after the customer proves the order is theirs",
      "Policy answers from the shop's own policy pages",
      "Returns that the customer must confirm",
      "Web chat widget with voice input, plus an inbox for human agents",
      "Language detection right on 90 of 90 test messages"
    ],
    stack: ["Python", "Claude API", "FastAPI", "Pyodide", "Hugging Face Spaces"],
    live: "https://vrda01-bilingual-support-bot.static.hf.space",
    repo: "https://github.com/vrdarhmn/bilingual-support-bot",
    gh: { repo: "bilingual-support-bot", workflow: "ci.yml", label: "CI" }
  },

  "eval-toolkit": {
    number: "MISSION 09",
    category: "LLM EVALUATION",
    eyebrow: "PRIVATE REPOSITORY",
    title: "eval-toolkit",
    subtitle: "Golden-dataset evals that gate pull requests",
    overview:
      "Runs golden-dataset evaluations for LLM apps in code review. It scores each pull request's outputs with deterministic scorers where it can and an LLM judge where it can't, compares the run with the baseline on the same items, comments on the pull request and fails the check when quality drops.",
    features: [
      "Deterministic scorers for exact answers, phrases, numbers, JSON fields, citations and refusals",
      "An LLM judge that must agree with reviewer labels before it can gate anything",
      "Paired confidence interval and significance test against the baseline",
      "Protected tags: one safety regression fails the gate even if averages rise",
      "Saved judgments replayed in CI, so a pull request never spends money by surprise",
      "A GitHub Action that comments on the pull request"
    ],
    stack: ["Python", "Claude API", "GitHub Actions", "pytest"]
  },

  "sheet-skills": {
    number: "MISSION 10",
    category: "AI AGENTS / DATA",
    eyebrow: "PRIVATE REPOSITORY",
    title: "sheet-skills",
    subtitle: "Agent Skills for Claude that clean messy spreadsheets",
    overview:
      "Three Agent Skills for Claude that handle messy spreadsheets: one cleans an export, one reconciles a bank statement against a ledger, and one turns a clean table into a report. A benchmark generates messy exports from clean tables, so every correct answer is known in advance.",
    features: [
      "Finds the real header under title rows; drops total, blank and duplicate rows",
      "Reads dates and amounts in many formats, including Rs. amounts and Urdu digits",
      "Matches a bank statement against a ledger, allowing for posting delays",
      "Reports totals by group and period as Markdown, JSON and Excel",
      "Logs every change it makes",
      "12 of 12 on a blind holdout, where a careful pandas script got 0"
    ],
    stack: ["Python", "Claude Agent Skills", "openpyxl", "pandas"]
  },

  shiptrack: {
    number: "MISSION 11",
    category: "BACKEND / MICROSERVICES",
    eyebrow: "OPEN SOURCE · JAVA 21",
    title: "ShipTrack",
    subtitle: "A logistics backend built as Java microservices",
    overview:
      "Customers create shipments, drivers move them through delivery and post live locations, and the system bills each delivered shipment automatically. Four services (auth, shipments, billing and tracking) sit behind one API gateway, each with its own database, built with Spring Boot and Micronaut and started with one Docker Compose command.",
    features: [
      "JWT sign-in with three roles; every service checks the token itself",
      "A shipment lifecycle that can't skip steps, with a status history",
      "Delivery needs the receiver's four-digit code, stored only as a BCrypt hash",
      "Invoices created on delivery; billing being down never fails a delivery",
      "Idempotency keys and optimistic locking against duplicate and concurrent requests",
      "Testcontainers tests, Checkstyle and a 70% coverage gate"
    ],
    stack: ["Java 21", "Spring Boot", "Micronaut", "MySQL", "Docker", "AWS"],
    repo: "https://github.com/vrdarhmn/ShipTrack",
    gh: { repo: "ShipTrack" }
  },

  novadesk: {
    number: "MISSION 12",
    category: "AI / AUTOMATION",
    eyebrow: "AI ASSISTANT",
    title: "NovaDesk",
    subtitle: "AI-Powered Desktop Assistant",
    overview:
      "A desktop assistant designed to automate desktop tasks through natural-language and voice interaction.",
    features: [
      "GPT-4 integration for natural-language interaction",
      "Desktop task automation through PyAutoGUI",
      "SpeechRecognition for voice input",
      "Text-to-speech for voice interaction",
      "Natural-language control of desktop applications"
    ],
    stack: ["Python", "GPT-4", "PyAutoGUI", "SpeechRecognition", "TTS"]
  },

  petsearch: {
    number: "MISSION 13",
    category: "AI / SEMANTIC SEARCH",
    eyebrow: "AI PROJECT",
    title: "PetSearchRAG",
    subtitle: "Semantic Search System",
    overview:
      "A retrieval-augmented semantic search system built using LangChain, Gemini embeddings and Pinecone.",
    features: [
      "RAG pipeline using LangChain",
      "Gemini embeddings",
      "Vector storage with Pinecone",
      "Semantic document retrieval",
      "Vector similarity for relevant results"
    ],
    stack: ["LangChain", "Gemini", "Pinecone", "RAG"]
  },

  vocamate: {
    number: "MISSION 14",
    category: "AI / VOICE",
    eyebrow: "AI PROJECT",
    title: "VocaMate",
    subtitle: "OpenAI-Integrated Personal Assistant",
    overview:
      "A voice assistant created with GPT-3.5 and Python for conversational interaction, reminders and real-time updates.",
    features: [
      "GPT-3.5 integration",
      "Voice-based interaction",
      "Speech-to-text",
      "Text-to-speech",
      "Reminder handling",
      "Real-time information handling"
    ],
    stack: ["Python", "GPT-3.5", "Speech-to-Text", "TTS"]
  },

  vending: {
    number: "MISSION 15",
    category: "DSA / C++",
    eyebrow: "SOFTWARE ENGINEERING",
    title: "Vending Machine",
    subtitle: "DSA Interactive System",
    overview:
      "An interactive vending-machine system developed as a DSA project, combining inventory and transaction functionality.",
    features: [
      "Array-based data structures",
      "DFS",
      "BFS",
      "Inventory management",
      "Transaction handling",
      "Interactive system design"
    ],
    stack: ["C++", "Arrays", "DFS", "BFS", "DSA"]
  },

  bank: {
    number: "MISSION 16",
    category: "OOP / JAVA",
    eyebrow: "SOFTWARE ENGINEERING",
    title: "Bank Management System",
    subtitle: "Object-Oriented Java System",
    overview:
      "A modular banking system created to apply fundamental object-oriented programming principles.",
    features: [
      "Encapsulation",
      "Inheritance",
      "Polymorphism",
      "Abstraction",
      "Account management",
      "Transaction handling"
    ],
    stack: ["Java", "OOP", "Encapsulation", "Inheritance"]
  }
};

// assets/telemetry.js reads each project's `gh` field to show live build status
window.__missionProjects = projects;

const EMAIL = "s.wardarehman22@gmail.com";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* =========================================================
   STARFIELD (canvas)
   White stars that twinkle and drift with the scroll, nearer
   stars faster, and now and then a shooting star. One still
   frame for anyone who asks for reduced motion.
========================================================= */

(function starfield() {
  const canvas = document.getElementById("starfield");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0, h = 0, stars = [], shooters = [], nextShooter = 0;

  function draw(now) {
    ctx.clearRect(0, 0, w, h);
    const scroll = reduceMotion ? 0 : window.scrollY;
    const t = reduceMotion ? 0 : now / 1000;
    ctx.fillStyle = "#e9edf3";
    for (const s of stars) {
      let y = (s.y - scroll * s.z * 0.06) % h;
      if (y < 0) y += h;
      ctx.globalAlpha = s.a * (0.7 + 0.3 * Math.sin(t * s.speed + s.phase));
      ctx.beginPath();
      ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reduceMotion) {
      if (now > nextShooter) {
        shooters.push({ x: w * (0.35 + Math.random() * 0.65), y: Math.random() * h * 0.35, vx: -(7 + Math.random() * 4), vy: 2.6 + Math.random() * 1.6, life: 0, max: 55 });
        nextShooter = now + 5000 + Math.random() * 7000;
      }
      shooters = shooters.filter((m) => m.life < m.max);
      ctx.lineWidth = 1.2;
      for (const m of shooters) {
        m.life++; m.x += m.vx; m.y += m.vy;
        const fade = Math.max(0, 1 - m.life / m.max);
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 14, m.y - m.vy * 14);
        grad.addColorStop(0, `rgba(233, 237, 243, ${fade * 0.9})`);
        grad.addColorStop(1, "rgba(233, 237, 243, 0)");
        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 14, m.y - m.vy * 14);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    if (!reduceMotion) requestAnimationFrame(draw);
  }

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(190, Math.floor((w * h) / 8000));
    stars = Array.from({ length: count }, () => {
      const z = Math.random();
      return { x: Math.random() * w, y: Math.random() * h, z, r: 0.35 + z * 0.75, a: 0.16 + z * 0.5, speed: 0.6 + Math.random() * 1.6, phase: Math.random() * 6.3 };
    });
    if (reduceMotion) draw(0);
  }

  resize();
  window.addEventListener("resize", resize);
  if (!reduceMotion) {
    nextShooter = performance.now() + 2500;
    requestAnimationFrame(draw);
  }
})();

/* =========================================================
   HEADER AND ACTIVE NAV
========================================================= */

const header = $("#siteHeader");
const navLinks = $$(".desktop-nav a");
const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);

function onScroll() {
  header.classList.toggle("scrolled", window.scrollY > 20);
  let current = "";
  for (const sec of sections) {
    if (sec.getBoundingClientRect().top < window.innerHeight * 0.4) current = sec.id;
  }
  navLinks.forEach((a) => a.classList.toggle("active", a.dataset.nav === current));
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* =========================================================
   MOBILE NAV
========================================================= */

const mobileBtn = $("#mobileMenuButton");
const mobileNav = $("#mobileNav");

function setMobileNav(open) {
  mobileNav.classList.toggle("open", open);
  mobileBtn.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("locked", open);
}
mobileBtn.addEventListener("click", () => setMobileNav(!mobileNav.classList.contains("open")));
$$("a", mobileNav).forEach((a) => a.addEventListener("click", () => setMobileNav(false)));

/* =========================================================
   ZEN TYPING DEMO (commands from the Zen README)
========================================================= */

const typeTarget = $("#typeTarget");
if (typeTarget && !reduceMotion) {
  const phrases = ["What's this error on my screen?", "Study mode", "Remind me to drink water in 20 minutes", "Is it a good day for a walk?"];
  let p = 0, i = phrases[0].length, deleting = true;

  setTimeout(function tick() {
    const word = phrases[p];
    typeTarget.textContent = word.slice(0, i);
    if (deleting) {
      i--;
      if (i < 0) { deleting = false; p = (p + 1) % phrases.length; i = 0; }
      setTimeout(tick, 40);
    } else {
      i++;
      if (i > phrases[p].length) { deleting = true; i = phrases[p].length; setTimeout(tick, 1800); return; }
      setTimeout(tick, 80);
    }
  }, 2200);
}

/* =========================================================
   PROJECT FILTERS
========================================================= */

const filters = $$(".filter");
const cards = $$(".project-card");
const emptyState = $("#emptyState");

filters.forEach((btn) => {
  btn.addEventListener("click", () => {
    filters.forEach((f) => f.classList.toggle("active", f === btn));
    const key = btn.dataset.filter;
    let shown = 0;
    cards.forEach((card) => {
      const match = key === "all" || card.dataset.category.split(" ").includes(key);
      card.classList.toggle("hidden", !match);
      if (match) { shown++; card.classList.add("visible"); }
    });
    // A tier with nothing left in it disappears, heading and all
    $$(".mission-group").forEach((group) => {
      group.hidden = !group.querySelector(".project-card:not(.hidden)");
    });
    emptyState.hidden = shown > 0;
  });
});

/* =========================================================
   PROJECT MODAL
========================================================= */

const modal = $("#projectModal");
let lastFocus = null;

function openProject(id) {
  const data = projects[id];
  if (!data) return;
  $("#modalNumber").textContent = data.number;
  $("#modalCategory").textContent = data.category;
  $("#modalEyebrow").textContent = data.eyebrow;
  $("#modalTitle").textContent = data.title;
  $("#modalSubtitle").textContent = data.subtitle;
  $("#modalOverview").textContent = data.overview;
  $("#modalFeatures").innerHTML = "";
  data.features.forEach((f) => {
    const li = document.createElement("li");
    li.textContent = f;
    $("#modalFeatures").appendChild(li);
  });
  $("#modalStack").innerHTML = "";
  data.stack.forEach((s) => {
    const span = document.createElement("span");
    span.textContent = s;
    $("#modalStack").appendChild(span);
  });

  const gallery = $("#modalGallery");
  gallery.innerHTML = "";
  gallery.hidden = !data.images;
  (data.images || []).forEach(([file, alt]) => {
    const a = document.createElement("a");
    a.href = `assets/projects/${file}`;
    a.target = "_blank";
    a.rel = "noopener";
    const img = document.createElement("img");
    img.src = `assets/projects/${file}`;
    img.alt = alt;
    img.loading = "lazy";
    a.appendChild(img);
    gallery.appendChild(a);
  });
  const live = $("#modalLive");
  live.hidden = !data.live;
  if (data.live) live.href = data.live;
  const repo = $("#modalRepo");
  repo.href = data.repo || "https://github.com/vrdarhmn";
  repo.textContent = data.repo ? "Source code ↗" : "GitHub profile ↗";

  lastFocus = document.activeElement;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("locked");
  $("#modalClose").focus();
}

function closeProject() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
  if (lastFocus) lastFocus.focus();
}

$$("[data-open-project]").forEach((btn) =>
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    openProject(btn.dataset.openProject);
  })
);
$$(".project-card").forEach((card) =>
  card.addEventListener("click", (e) => {
    if (e.target.closest("a, button")) return;
    openProject(card.dataset.project);
  })
);
$("#modalClose").addEventListener("click", closeProject);
$$("[data-close-modal]").forEach((el) => el.addEventListener("click", closeProject));

/* =========================================================
   COMMAND PALETTE
========================================================= */

const overlay = $("#commandOverlay");
const commandInput = $("#commandInput");
const commandButtons = $$(".command-options button");
let selected = 0;

function visibleCommands() {
  return commandButtons.filter((b) => b.style.display !== "none");
}

function highlight() {
  const list = visibleCommands();
  commandButtons.forEach((b) => b.classList.remove("selected"));
  if (list[selected]) list[selected].classList.add("selected");
}

function openCommand() {
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  commandInput.value = "";
  commandButtons.forEach((b) => (b.style.display = ""));
  selected = 0;
  highlight();
  setTimeout(() => commandInput.focus(), 50);
}

function closeCommand() {
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
}

function runCommand(btn) {
  const cmd = btn.dataset.command;
  closeCommand();
  if (cmd === "email") window.location.href = `mailto:${EMAIL}`;
  else if (cmd === "github") window.open("https://github.com/vrdarhmn", "_blank", "noopener");
  else if (cmd === "ask") window.openMissionChat?.();
  else $(cmd)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
}

$("#commandButton").addEventListener("click", openCommand);
$$("[data-close-command]").forEach((el) => el.addEventListener("click", closeCommand));
commandButtons.forEach((btn) => btn.addEventListener("click", () => runCommand(btn)));

commandInput.addEventListener("input", () => {
  const q = commandInput.value.trim().toLowerCase();
  commandButtons.forEach((b) => {
    b.style.display = b.textContent.toLowerCase().includes(q) ? "" : "none";
  });
  selected = 0;
  highlight();
});

commandInput.addEventListener("keydown", (e) => {
  const list = visibleCommands();
  if (e.key === "ArrowDown") { e.preventDefault(); selected = (selected + 1) % Math.max(list.length, 1); highlight(); }
  if (e.key === "ArrowUp") { e.preventDefault(); selected = (selected - 1 + list.length) % Math.max(list.length, 1); highlight(); }
  if (e.key === "Enter" && list[selected]) runCommand(list[selected]);
  // Typed something that isn't a command: ask mission control instead.
  else if (e.key === "Enter" && commandInput.value.trim() && window.openMissionChat) {
    const question = commandInput.value.trim();
    closeCommand();
    window.openMissionChat(question);
  }
});

document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    overlay.classList.contains("open") ? closeCommand() : openCommand();
  }
  if (e.key === "Escape") {
    closeCommand();
    if (modal.classList.contains("open")) closeProject();
    if (mobileNav.classList.contains("open")) setMobileNav(false);
  }
});

/* =========================================================
   COPY EMAIL + YEAR
========================================================= */

const copyBtn = $("#copyEmail");
const copyLabel = $("#copyLabel");

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(EMAIL);
    copyLabel.textContent = "Copied ✓";
  } catch {
    copyLabel.textContent = "Press Ctrl+C";
  }
  copyBtn.classList.add("copied");
  setTimeout(() => {
    copyLabel.textContent = "Copy";
    copyBtn.classList.remove("copied");
  }, 2000);
});

$("#currentYear").textContent = new Date().getFullYear();


/* =========================================================
   SHOWCASE SCREENSHOT CAROUSELS
========================================================= */

$$(".showcase").forEach((card) => {
  const shots = $$(".shot", card);
  const thumbs = $$(".thumb", card);
  const bar = $(".shot-progress span", card);
  const DURATION = 4200;
  let index = 0, timer = null, inView = false, hovering = false;

  function show(i) {
    index = (i + shots.length) % shots.length;
    shots.forEach((s, n) => s.classList.toggle("active", n === index));
    thumbs.forEach((t, n) => t.classList.toggle("active", n === index));
    if (bar) {
      bar.style.transition = "none";
      bar.style.width = "0%";
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (!timer) return;
        bar.style.transition = `width ${DURATION}ms linear`;
        bar.style.width = "100%";
      }));
    }
  }
  function stop() { clearInterval(timer); timer = null; if (bar) { bar.style.transition = "none"; bar.style.width = "0%"; } }
  function start() {
    stop();
    if (reduceMotion || !inView || hovering) return;
    timer = setInterval(() => show(index + 1), DURATION);
    show(index);
  }

  thumbs.forEach((t, n) => t.addEventListener("click", () => { show(n); start(); }));
  card.addEventListener("mouseenter", () => { hovering = true; stop(); });
  card.addEventListener("mouseleave", () => { hovering = false; start(); });
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; start(); }, { threshold: 0.35 }).observe(card);
});


/* =========================================================
   MOTION
   Hero entrance, scroll reveals, counters, the typing line,
   the tracking clock, the ticker and the timeline. The <head>
   sets html.motion, which hides what will animate in; for
   reduced motion it is never set and everything shows at once.
========================================================= */

window.__motion = true;

// Headings rise word by word: each word sits in a clipping span
$$(".split").forEach((el) => {
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = "";
  words.forEach((word, i) => {
    const outer = document.createElement("span");
    outer.className = "w";
    outer.style.setProperty("--wi", i);
    const inner = document.createElement("span");
    inner.textContent = word;
    outer.appendChild(inner);
    el.appendChild(outer);
    if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
  });
});

function countUp(els, delay = 0) {
  els.forEach((el) => {
    const end = Number(el.dataset.count);
    if (reduceMotion || !end) { el.textContent = String(end); return; }
    el.textContent = "0";
    setTimeout(() => {
      const t0 = performance.now(), duration = 1400;
      (function step(now) {
        const k = Math.min(1, (now - t0) / duration);
        el.textContent = String(Math.round(end * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }, delay);
  });
}

// Hero: each part enters in turn once the fonts are ready (or after 600 ms)
function enterHero() {
  $$("[data-enter]").forEach((el, i) => {
    el.style.setProperty("--d", `${100 + i * 110}ms`);
    el.classList.add("in");
  });
  countUp($$(".hero-stats [data-count]"), 800);
}
Promise.race([document.fonts ? document.fonts.ready : null, new Promise((r) => setTimeout(r, 600))]).then(enterHero);

// Everything below the hero enters as it scrolls into view. Parts that
// arrive together are staggered.
const revealSelectors = [
  ".section-tag", ".section-heading h2", ".section-intro", ".project-filters", ".group-head",
  ".showcase", ".featured-project", ".project-tile", ".archive-row",
  ".engineering-section h2", ".large-copy", ".stage",
  ".about-statement p", ".id-card", ".skill-panel", ".timeline-item", ".contact-card", ".contact-main h2",
];
const revealed = [...new Set($$(revealSelectors.join(",")))];
revealed.forEach((el) => { if (!el.classList.contains("split")) el.classList.add("rv"); });

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealed.forEach((el) => el.classList.add("in"));
} else {
  const revealer = new IntersectionObserver((entries) => {
    let n = 0;
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.style.setProperty("--d", `${n++ * 90}ms`);
      el.classList.add("in");
      revealer.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  revealed.forEach((el) => revealer.observe(el));
}

// The typing line cycles through what the projects do
const typed = $("#heroTyped");
if (typed && !reduceMotion) {
  const phrases = JSON.parse(typed.dataset.phrases);
  let p = 0, i = phrases[0].length, deleting = true;
  setTimeout(function tick() {
    if (deleting) {
      i--;
      typed.textContent = phrases[p].slice(0, i);
      if (i <= 0) { deleting = false; p = (p + 1) % phrases.length; }
      setTimeout(tick, 26);
    } else {
      i++;
      typed.textContent = phrases[p].slice(0, i);
      if (i >= phrases[p].length) { deleting = true; setTimeout(tick, 2400); return; }
      setTimeout(tick, 52);
    }
  }, 3600);
}

// Tracking display clock, in Karachi time
const hudClock = $("#hudClock");
if (hudClock) {
  const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const tickClock = () => { hudClock.textContent = fmt.format(new Date()); };
  tickClock();
  setInterval(tickClock, 1000);
}

// Ticker: a second copy of the list makes the loop seamless
const tickerTrack = $(".ticker-track");
if (tickerTrack) {
  [...tickerTrack.children].forEach((li) => {
    const copy = li.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    tickerTrack.appendChild(copy);
  });
}

// Scroll progress bar, and the timeline line filling as you pass it
const progressBar = $("#scrollProgress");
const timeline = $(".timeline");
const markers = $$(".timeline-marker");
let scrollQueued = false;
function updateScrollParts() {
  scrollQueued = false;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progressBar) progressBar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  if (!timeline) return;
  const line = window.innerHeight * 0.65;
  if (reduceMotion) {
    markers.forEach((m) => m.classList.add("lit"));
    return;
  }
  const r = timeline.getBoundingClientRect();
  timeline.style.setProperty("--p", Math.min(1, Math.max(0, (line - r.top) / r.height)).toFixed(3));
  markers.forEach((m) => m.classList.toggle("lit", m.getBoundingClientRect().top < line));
}
window.addEventListener("scroll", () => {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(updateScrollParts);
}, { passive: true });
window.addEventListener("resize", updateScrollParts);
updateScrollParts();
