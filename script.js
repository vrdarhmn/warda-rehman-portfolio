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
    ]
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
    ]
  },

  novadesk: {
    number: "MISSION 03",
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

  "pr-triage-agent": {
    number: "MISSION 04",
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
    repo: "https://github.com/vrdarhmn/pr-triage-agent"
  },

  "ci-doctor-mcp": {
    number: "MISSION 05",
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
    repo: "https://github.com/vrdarhmn/ci-doctor-mcp"
  },

  "grounded-qa": {
    number: "MISSION 06",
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
    repo: "https://github.com/vrdarhmn/grounded-qa"
  },

  "bilingual-support-bot": {
    number: "MISSION 07",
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
    repo: "https://github.com/vrdarhmn/bilingual-support-bot"
  },

  "eval-toolkit": {
    number: "MISSION 08",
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
    number: "MISSION 09",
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

  petsearch: {
    number: "MISSION 10",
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
    number: "MISSION 11",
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
    number: "MISSION 12",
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
    number: "MISSION 13",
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

const EMAIL = "s.wardarehman22@gmail.com";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* =========================================================
   STARFIELD (canvas)
========================================================= */

(function starfield() {
  const canvas = document.getElementById("starfield");
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const palette = ["#ffffff", "#cfd8ff", "#b69cff", "#62e6ff", "#ffe6c4"];
  let w, h, stars = [], shooters = [], sparks = [];
  const fine = window.matchMedia("(pointer: fine)").matches;
  let mouseX = 0, mouseY = 0, scrollY = window.scrollY;

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(420, Math.floor((w * h) / 4200));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      z: Math.random() * 0.9 + 0.1,             // depth: 0.1 far → 1 near
      r: Math.random() * 1.3 + 0.2,
      c: palette[Math.floor(Math.random() * palette.length)],
      t: Math.random() * Math.PI * 2,
      s: Math.random() * 0.02 + 0.005
    }));
  }

  function spawnShooter() {
    shooters.push({
      x: Math.random() * w * 0.8 + w * 0.2,
      y: Math.random() * h * 0.4,
      vx: -(Math.random() * 6 + 6),
      vy: Math.random() * 3 + 2.5,
      life: 0,
      max: 60 + Math.random() * 30
    });
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const px = (mouseX / w - 0.5) * 20;
    const py = (mouseY / h - 0.5) * 20;

    for (const s of stars) {
      s.t += s.s;
      const alpha = 0.45 + Math.sin(s.t) * 0.4;
      let x = s.x - px * s.z;
      let y = (s.y - scrollY * s.z * 0.15 - py * s.z) % h;
      if (y < 0) y += h;
      ctx.globalAlpha = Math.max(0.05, alpha) * (0.4 + s.z * 0.6);
      ctx.fillStyle = s.c;
      ctx.beginPath();
      ctx.arc(x, y, s.r * (0.6 + s.z), 0, Math.PI * 2);
      ctx.fill();
      if (s.r > 1.25 && s.z > 0.7) {
        ctx.globalAlpha *= 0.25;
        ctx.beginPath();
        ctx.arc(x, y, s.r * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    shooters = shooters.filter((m) => m.life < m.max);
    for (const m of shooters) {
      m.life++;
      m.x += m.vx;
      m.y += m.vy;
      const fade = 1 - m.life / m.max;
      const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 12, m.y - m.vy * 12);
      grad.addColorStop(0, `rgba(255,255,255,${fade})`);
      grad.addColorStop(1, "rgba(98,230,255,0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 12, m.y - m.vy * 12);
      ctx.stroke();
    }

    sparks = sparks.filter((p) => p.life < p.max);
    for (const p of sparks) {
      p.life++; p.x += p.vx; p.y += p.vy;
      const f = 1 - p.life / p.max;
      ctx.globalAlpha = f;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * f + 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = f * 0.25;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 3 * f, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (Math.random() < 0.004) spawnShooter();
    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    const dx = e.clientX - mouseX, dy = e.clientY - mouseY;
    mouseX = e.clientX; mouseY = e.clientY;
    if (fine && dx * dx + dy * dy > 40 && sparks.length < 80) {
      sparks.push({
        x: mouseX, y: mouseY,
        vx: (Math.random() - 0.5) * 0.8, vy: Math.random() * 0.6 + 0.2,
        life: 0, max: 40 + Math.random() * 25,
        r: Math.random() * 1.6 + 0.6,
        c: palette[2 + Math.floor(Math.random() * 3)]
      });
    }
  });
  window.addEventListener("scroll", () => { scrollY = window.scrollY; }, { passive: true });

  if (reduceMotion) {
    // Single static frame
    const raf = window.requestAnimationFrame;
    window.requestAnimationFrame = () => 0;
    draw();
    window.requestAnimationFrame = raf;
  } else {
    draw();
  }
})();

/* =========================================================
   HEADER, PROGRESS, ACTIVE NAV
========================================================= */

const header = $("#siteHeader");
const progress = $("#scrollProgress");
const navLinks = $$(".desktop-nav a");
const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);

function onScroll() {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > 30);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;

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
   REVEAL ON SCROLL
========================================================= */

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
$$(".reveal").forEach((el) => revealObserver.observe(el));

/* =========================================================
   CUSTOM CURSOR + MAGNETIC BUTTONS
========================================================= */

if (window.matchMedia("(pointer: fine)").matches && !reduceMotion) {
  const dot = $(".cursor-dot");
  const ring = $(".cursor-ring");
  let rx = 0, ry = 0, tx = 0, ty = 0;

  window.addEventListener("mousemove", (e) => {
    tx = e.clientX;
    ty = e.clientY;
    dot.style.transform = `translate(${tx}px, ${ty}px) translate(-50%, -50%)`;
    document.body.classList.add("has-cursor");
  });
  document.addEventListener("mouseleave", () => document.body.classList.remove("has-cursor"));

  (function follow() {
    rx += (tx - rx) * 0.18;
    ry += (ty - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(follow);
  })();

  $$("a, button, .project-card").forEach((el) => {
    el.addEventListener("mouseenter", () => ring.classList.add("hover"));
    el.addEventListener("mouseleave", () => ring.classList.remove("hover"));
  });

  $$(".magnetic").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.2}px, ${y * 0.3}px)`;
    });
    el.addEventListener("mouseleave", () => { el.style.transform = ""; });
  });

  // Spotlight on featured card
  const featured = $(".featured-project");
  featured.addEventListener("mousemove", (e) => {
    const r = featured.getBoundingClientRect();
    featured.style.setProperty("--mx", `${e.clientX - r.left}px`);
    featured.style.setProperty("--my", `${e.clientY - r.top}px`);
  });

  // Subtle 3D tilt on tiles
  $$(".project-tile").forEach((tile) => {
    tile.addEventListener("mousemove", (e) => {
      const r = tile.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tile.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 6}deg) translateY(-4px)`;
    });
    tile.addEventListener("mouseleave", () => { tile.style.transform = ""; });
  });
}

/* =========================================================
   HERO ORBIT PARALLAX
========================================================= */

const orbit = $(".hero-orbit");
if (orbit && !reduceMotion) {
  window.addEventListener("mousemove", (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 18;
    const y = (e.clientY / window.innerHeight - 0.5) * 18;
    orbit.style.transform = `translate(${x}px, ${y}px)`;
  });
}

/* =========================================================
   NOVADESK TYPING DEMO
========================================================= */

const typeTarget = $("#typeTarget");
if (typeTarget && !reduceMotion) {
  const phrases = ["Open workspace", "Read my reminders", "Launch the browser", "Summarise this document"];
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
   LAUNCH INTRO (first visit per session)
========================================================= */

(function launchIntro() {
  const el = document.getElementById("launch");
  if (!el) return;
  const hide = () => { el.style.display = "none"; };
  if (reduceMotion || sessionStorage.getItem("launched")) {
    hide();
    return;
  }
  document.body.classList.add("locked");
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    el.classList.add("done");
    document.body.classList.remove("locked");
    sessionStorage.setItem("launched", "1");
    setTimeout(hide, 900);
  };
  const start = performance.now();
  window.addEventListener("load", () => setTimeout(finish, Math.max(0, 1300 - (performance.now() - start))));
  setTimeout(finish, 3500); // safety net if load is slow
})();

/* =========================================================
   CURSOR-FOLLOWING CARD GLOW
========================================================= */

$$(".glow-card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--gx", `${e.clientX - r.left}px`);
    card.style.setProperty("--gy", `${e.clientY - r.top}px`);
  });
});

/* =========================================================
   CREW ID CARD: 3D tilt + holographic sheen
========================================================= */

const idCard = $(".id-card");
if (idCard && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
  idCard.addEventListener("pointermove", (e) => {
    const r = idCard.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    idCard.style.transform = `rotateX(${-y * 12}deg) rotateY(${x * 14}deg)`;
    idCard.style.setProperty("--holo", `${(x + 0.5) * 100}%`);
  });
  idCard.addEventListener("pointerleave", () => {
    idCard.style.transform = "";
    idCard.style.setProperty("--holo", "100%");
  });
}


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
