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
    images: [
      ["zen-answer.webp", "A technical answer, spoken and written out"],
      ["zen-urdu.webp", "A conversation in Urdu"],
      ["zen-why.webp", "The card that explains why it answered that way"]
    ],
    gh: { repo: "zen-ai-assistant" }
  },

  "reflekt-ai": {
    number: "MISSION 04",
    category: "COMPUTER VISION / EMBEDDED",
    eyebrow: "FINAL-YEAR PROJECT · RASPBERRY PI 5",
    title: "Reflekt AI",
    subtitle: "A smart mirror you control with hand gestures",
    overview:
      "My final-year project, built in a team. A camera behind a two-way mirror watches your hand, face and body, and the screen behind the glass gives you a skin analysis, a workout coach that counts your reps and checks your form, a personal diet plan and a progress dashboard for each person who uses it. Everything runs on a Raspberry Pi 5, and no photos or personal data leave the mirror.",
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
    images: [
      ["reflekt-home.webp", "The mirror's home screen"],
      ["reflekt-gym.webp", "Summary after a workout"],
      ["reflekt-diet.webp", "A diet plan for the day"]
    ],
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
      "First run on logs it had not seen: 67% right on the cause, then 75% on a second set; the misses are now fixed"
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
    images: [
      ["bot-chat.webp", "The live demo checking an order in Roman Urdu"]
    ],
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
   PAUSE MOTION
   One switch for everything that moves on its own: stars,
   planets, moons, typing lines, screenshots, the flight deck
   and the game's title. Movement you start yourself stays.
========================================================= */

let motionOff = reduceMotion;
try { motionOff = motionOff || localStorage.getItem("motion") === "off"; } catch (e) { /* storage blocked */ }
const still = () => motionOff;
const waiting = [];
/** Run now, or as soon as motion is switched back on. */
const whenMoving = (fn) => (motionOff ? waiting.push(fn) : fn());

function showMotion() {
  document.documentElement.classList.toggle("still", motionOff);
  const text = motionOff ? "Resume motion" : "Pause motion";
  $$("[data-motion], [data-motion-label]").forEach((el) => { el.textContent = text; });
}
function toggleMotion() {
  motionOff = !motionOff;
  try { localStorage.setItem("motion", motionOff ? "off" : "on"); } catch (e) { /* storage blocked */ }
  showMotion();
  if (!motionOff) waiting.splice(0).forEach((fn) => fn());
  window.dispatchEvent(new Event("motionchange"));
}
showMotion();
$$("[data-motion]").forEach((b) => b.addEventListener("click", toggleMotion));
// the visitor's system already asked for no motion, so there is nothing to switch
if (reduceMotion) $$("[data-motion], [data-command='motion']").forEach((el) => el.remove());

// Animations that never end get a class, so CSS can hold them: all of them while motion
// is paused, and the ones in a section that is off screen
const markEndless = (list) => list.forEach((a) => {
  if (a.effect && a.effect.target && a.effect.getTiming().iterations === Infinity) a.effect.target.classList.add("endless");
});
if (document.getAnimations) {
  markEndless(document.getAnimations());
  document.addEventListener("animationstart", (e) => markEndless(e.target.getAnimations({ subtree: true }).filter((a) => a.effect.target === e.target)));
  if ("IntersectionObserver" in window) {
    const idle = new IntersectionObserver((list) => list.forEach((x) => x.target.classList.toggle("offscreen", !x.isIntersecting)), { rootMargin: "150px" });
    $$("main > section, .site-footer").forEach((s) => idle.observe(s));
  }
}

/* =========================================================
   STARFIELD (canvas)
   White stars that twinkle and drift with the scroll, nearer
   stars faster. They stay points however fast the page moves,
   so nothing draws lines across the text. One still frame for
   reduced motion.
========================================================= */

(function starfield() {
  const canvas = document.getElementById("starfield");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0, h = 0, stars = [], shooters = [], queued = false;

  // A burst of shooting stars, for finding everything on the flight deck
  window.__starBurst = (count = 7) => {
    if (reduceMotion) return;
    for (let i = 0; i < count; i++) {
      shooters.push({ x: w * (0.3 + Math.random() * 0.7), y: Math.random() * h * 0.5, vx: -(8 + Math.random() * 5), vy: 2.6 + Math.random() * 2, life: -i * 6, max: 60 });
    }
  };

  function draw(now) {
    // the mission film covers the page and has its own sky
    if (!still() && document.documentElement.classList.contains("filming")) { requestAnimationFrame(draw); return; }
    ctx.clearRect(0, 0, w, h);
    const scroll = reduceMotion ? 0 : window.scrollY;
    const t = reduceMotion ? 0 : now / 1000;
    ctx.lineCap = "round";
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
      shooters = shooters.filter((m) => m.life < m.max);
      ctx.lineWidth = 1.2;
      for (const m of shooters) {
        m.life++;
        if (m.life < 0) continue;
        m.x += m.vx; m.y += m.vy;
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
    if (!reduceMotion && !queued) {
      queued = true;
      whenMoving(() => requestAnimationFrame((t2) => { queued = false; draw(t2); }));
    }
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
    if (still()) draw(0);
  }

  resize();
  window.addEventListener("resize", resize);
  if (!reduceMotion) {
    if (!still()) requestAnimationFrame(draw);
  }
})();

/* =========================================================
   HEADER AND ACTIVE NAV
========================================================= */

const header = $("#siteHeader");
const navLinks = $$(".desktop-nav a");
// every section, not only the linked ones, so a section without a link highlights nothing
const sections = $$("main section[id]");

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
   LAYERS: the menu, a project and the palette sit on top of
   the page. Whatever is behind the top one can't be focused.
========================================================= */

function syncLayers() {
  const top = [$("#film:not([hidden])"), $("#commandOverlay"), $("#projectModal"), $("#mobileNav")].find((el) => el && (el.id === "film" || el.classList.contains("open")));
  for (const el of document.body.children) {
    if (el.tagName === "SCRIPT") continue;
    // the menu's own button lives in the header
    el.inert = !!top && el !== top && !el.contains(top) && !(top.id === "mobileNav" && el === header);
  }
  document.body.classList.toggle("locked", !!top);
}

/* =========================================================
   MOBILE NAV
========================================================= */

const mobileBtn = $("#mobileMenuButton");
const mobileNav = $("#mobileNav");

function setMobileNav(open) {
  mobileNav.classList.toggle("open", open);
  mobileBtn.setAttribute("aria-expanded", String(open));
  syncLayers();
}
matchMedia("(min-width: 1081px)").addEventListener("change", (e) => { if (e.matches && mobileNav.classList.contains("open")) setMobileNav(false); });
$$(".brand").forEach((a) => a.addEventListener("click", () => { if (mobileNav.classList.contains("open")) setMobileNav(false); }));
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
    if (still()) { typeTarget.textContent = phrases[p]; i = phrases[p].length; deleting = true; whenMoving(tick); return; }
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
   PROJECT REEL
   A row of projects moved by the visitor only: drag, swipe,
   arrow buttons, arrow keys, or a planet on the route below it.
   The route names every project, so nothing is hidden behind
   swiping. The browser does the scrolling and snapping.
========================================================= */

const cards = $$(".project-card");
const reel = (() => {
  const track = $("#reel");
  if (!track) return null;
  const route = $("#reelRoute"), count = $("#reelCount"), prev = $("#reelPrev"), next = $("#reelNext");
  const all = $$(".project-card", track);
  const stops = new Map(all.map((card) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "reel-stop";
    b.style.cssText = card.style.cssText; // the card's planet colours
    b.setAttribute("aria-label", `Go to ${$("h3", card).textContent}`);
    b.append(document.createElement("i"), Object.assign(document.createElement("span"), { textContent: card.dataset.short }));
    b.addEventListener("click", () => goTo(card));
    route.append(b);
    return [card, b];
  }));
  const shown = () => all.filter((card) => !card.classList.contains("hidden"));
  const inset = () => parseFloat(getComputedStyle(track).paddingLeft);
  const limit = () => track.scrollWidth - track.clientWidth;
  const placeOf = (card) => Math.min(limit(), Math.max(0, card.offsetLeft - inset()));

  let settle = 0;
  function goTo(card, smooth = true) {
    if (!card) return;
    // Snapping waits until the glide is over, or the browser would jump to the end of it
    track.classList.add("gliding");
    clearTimeout(settle);
    settle = setTimeout(() => track.classList.remove("gliding"), smooth && !reduceMotion ? 700 : 60);
    track.scrollTo({ left: placeOf(card), behavior: smooth && !reduceMotion ? "smooth" : "instant" });
  }
  function step(dir) {
    const list = shown(), at = track.scrollLeft;
    goTo(dir > 0 ? list.find((c) => placeOf(c) > at + 12) : list.filter((c) => placeOf(c) < at - 12).pop());
  }

  let queued = false;
  function update() {
    queued = false;
    const list = shown();
    const box = track.getBoundingClientRect();
    const on = list.filter((card) => {
      const r = card.getBoundingClientRect();
      return Math.min(r.right, box.right) - Math.max(r.left, box.left) > r.width * 0.9;
    });
    all.forEach((card) => {
      card.classList.toggle("on", on.includes(card));
      stops.get(card).classList.toggle("on", on.includes(card));
      stops.get(card).hidden = card.classList.contains("hidden");
    });
    const first = list.indexOf(on[0]) + 1, last = list.indexOf(on[on.length - 1]) + 1;
    const text = !on.length ? "" : first === last ? `${first} of ${list.length}` : `${first}–${last} of ${list.length}`;
    if (text && count.textContent !== text) count.textContent = text;
    // The gold part of the route runs under the projects on screen
    if (on.length) {
      const a = stops.get(on[0]), b = stops.get(on[on.length - 1]), w = route.clientWidth || 1;
      route.style.setProperty("--from", ((a.offsetLeft + a.offsetWidth / 2) / w).toFixed(4));
      route.style.setProperty("--to", ((b.offsetLeft + b.offsetWidth / 2) / w).toFixed(4));
    }
    prev.disabled = track.scrollLeft < 8;
    next.disabled = track.scrollLeft > limit() - 8;
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  track.addEventListener("scroll", queue, { passive: true });
  new ResizeObserver(queue).observe(track);
  prev.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  track.addEventListener("keydown", (e) => {
    if (e.target !== track) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); step(e.key === "ArrowRight" ? 1 : -1); }
    if (e.key === "Home") { e.preventDefault(); goTo(shown()[0]); }
    if (e.key === "End") { e.preventDefault(); goTo(shown().pop()); }
  });

  // Dragging with a mouse; touch already swipes on its own
  let from = null, moved = false, lastX = 0, lastT = 0, speed = 0;
  track.addEventListener("dragstart", (e) => e.preventDefault());
  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    from = { x: e.clientX, left: track.scrollLeft };
    moved = false; speed = 0; lastX = e.clientX; lastT = e.timeStamp;
  });
  window.addEventListener("pointermove", (e) => {
    if (!from) return;
    if (!moved && Math.abs(e.clientX - from.x) < 6) return;
    if (!moved) { moved = true; clearTimeout(settle); track.classList.add("gliding", "dragging"); }
    const dt = Math.max(1, e.timeStamp - lastT);
    speed = speed * 0.6 + ((lastX - e.clientX) / dt) * 0.4;
    lastX = e.clientX; lastT = e.timeStamp;
    track.scrollTo({ left: from.left - (e.clientX - from.x), behavior: "instant" });
  });
  const drop = (e) => {
    if (!from) return;
    const began = from.left;
    from = null;
    if (!moved) return;
    track.classList.remove("dragging");
    // It lands on the project nearest to where the throw was heading, and a short pull still moves one on
    const aim = track.scrollLeft + (e.timeStamp - lastT < 90 ? speed * 220 : 0);
    const list = shown();
    let to = list.reduce((a, b) => (Math.abs(placeOf(b) - aim) < Math.abs(placeOf(a) - aim) ? b : a));
    const pulled = track.scrollLeft - began;
    if (Math.abs(placeOf(to) - began) < 12 && Math.abs(pulled) > 50) {
      to = (pulled > 0 ? list.find((c) => placeOf(c) > began + 12) : list.filter((c) => placeOf(c) < began - 12).pop()) || to;
    }
    goTo(to);
    setTimeout(() => { moved = false; }, 0); // after the click that ends a drag
  };
  window.addEventListener("pointerup", drop);
  window.addEventListener("pointercancel", drop);
  track.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);

  update();
  return { track, shown, goTo, update };
})();

/* =========================================================
   PROJECT FILTERS
========================================================= */

const filters = $$(".filter");
const emptyState = $("#emptyState");
const earlier = $("#earlier");

filters.forEach((btn) => {
  btn.setAttribute("aria-pressed", String(btn.classList.contains("active")));
  btn.addEventListener("click", () => {
    filters.forEach((f) => { f.classList.toggle("active", f === btn); f.setAttribute("aria-pressed", String(f === btn)); });
    const key = btn.dataset.filter;
    let shown = 0;
    cards.forEach((card) => {
      const match = key === "all" || card.dataset.category.split(" ").includes(key);
      card.classList.toggle("hidden", !match);
      if (match) shown++;
    });
    // A tier with nothing left in it disappears, heading and all
    $$(".mission-group").forEach((group) => {
      group.hidden = !group.querySelector(".project-card:not(.hidden)");
    });
    emptyState.hidden = shown > 0;
    const inReel = reel.shown().length, total = $$(".archive-row").length, old = $$(".archive-row:not(.hidden)").length;
    $(".reel-nav").hidden = !inReel;
    $("#earlierCount").textContent = old === total ? `${total} projects` : `${old} of ${total}`;
    // The folded list opens by itself when the only matches are in it
    if (!inReel) { earlier.open = true; earlier.dataset.auto = ""; }
    else if ("auto" in earlier.dataset) { earlier.open = false; delete earlier.dataset.auto; }
    reel.goTo(reel.shown()[0], false);
    reel.update();
    if (!reduceMotion) {
      let n = 0;
      cards.forEach((card) => {
        if (card.classList.contains("hidden")) return;
        card.classList.remove("pop");
        void card.offsetWidth;
        card.style.setProperty("--pd", `${Math.min(n++, 10) * 45}ms`);
        card.classList.add("pop");
      });
    }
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
    img.src = `assets/projects/${file.replace(".webp", "-800.webp")}`; // the link opens the full size
    img.alt = alt;
    img.loading = "lazy";
    a.appendChild(img);
    gallery.appendChild(a);
  });
  const live = $("#modalLive");
  live.hidden = !data.live;
  if (data.live) live.href = data.live;
  else live.removeAttribute("href");
  const repo = $("#modalRepo");
  repo.href = data.repo || "https://github.com/vrdarhmn";
  repo.textContent = data.repo ? "Source code ↗" : "GitHub profile ↗";

  if (!modal.classList.contains("open")) lastFocus = document.activeElement;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  $(".modal-panel", modal).scrollTop = 0;
  syncLayers();
  $("#modalClose").focus();
}

function closeProject() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  syncLayers();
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
  if (list[selected]) { list[selected].classList.add("selected"); if (overlay.classList.contains("open")) list[selected].scrollIntoView({ block: "nearest" }); }
}

let commandFrom = null;
function openCommand() {
  commandFrom = document.activeElement;
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  commandInput.value = "";
  commandButtons.forEach((b) => (b.style.display = ""));
  selected = 0;
  highlight();
  syncLayers();
  commandInput.focus();
}

function closeCommand() {
  if (!overlay.classList.contains("open")) return;
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  syncLayers();
  if (commandFrom && document.contains(commandFrom)) commandFrom.focus({ preventScroll: true });
}

function runCommand(btn) {
  const cmd = btn.dataset.command;
  closeCommand();
  if (modal.classList.contains("open")) closeProject();
  if (mobileNav.classList.contains("open")) setMobileNav(false);
  if (cmd === "email") window.location.href = `mailto:${EMAIL}`;
  else if (cmd === "github") window.open("https://github.com/vrdarhmn", "_blank", "noopener");
  else if (cmd === "ask") window.openMissionChat?.();
  else if (cmd === "film") window.openMissionFilm?.($("[data-film]"));
  else if (cmd === "resume") $(".header-resume").click();
  else if (cmd === "motion") toggleMotion();
  else $(cmd)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
}

if (/Mac|iPhone|iPad/.test(navigator.platform)) $("#commandButton").textContent = "⌘K";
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
  // without this, the same key press also clicks whatever gets the focus back
  if (e.key === "Enter") e.preventDefault();
  if (e.key === "Enter" && list[selected]) runCommand(list[selected]);
  // Typed something that isn't a command: ask mission control instead.
  else if (e.key === "Enter" && commandInput.value.trim() && window.openMissionChat) {
    const question = commandInput.value.trim();
    closeCommand();
    if (modal.classList.contains("open")) closeProject();
    window.openMissionChat(question);
  }
});

document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === "k" || (e.code === "KeyK" && !/^[a-z]$/i.test(e.key)))) {
    e.preventDefault();
    overlay.classList.contains("open") ? closeCommand() : openCommand();
  }
  if (e.key === "Escape") {
    // one press closes one layer, the top one
    if (overlay.classList.contains("open")) closeCommand();
    else if (modal.classList.contains("open")) closeProject();
    else if (mobileNav.classList.contains("open")) { setMobileNav(false); mobileBtn.focus(); }
  }
});

/* =========================================================
   COPY EMAIL + YEAR
========================================================= */

const copyBtn = $("#copyEmail");
const copyLabel = $("#copyLabel");

copyBtn.addEventListener("click", async () => {
  let done = false;
  try { await navigator.clipboard.writeText(EMAIL); done = true; } catch {
    // no clipboard access: select the address, then try the older way
    const range = document.createRange();
    range.selectNodeContents($("span", copyBtn));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    try { done = document.execCommand("copy"); } catch { /* it stays selected, ready for the keyboard */ }
  }
  copyLabel.textContent = done ? "Copied ✓" : "Selected, now copy it";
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
    shots.forEach((s, n) => { s.classList.toggle("active", n === index); s.setAttribute("aria-hidden", String(n !== index)); });
    thumbs.forEach((t, n) => { t.classList.toggle("active", n === index); t.setAttribute("aria-pressed", String(n === index)); });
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
    if (still() || !inView || hovering) return;
    timer = setInterval(() => show(index + 1), DURATION);
    show(index);
  }

  show(0);
  window.addEventListener("motionchange", start);
  thumbs.forEach((t, n) => t.addEventListener("click", () => { show(n); start(); }));
  card.addEventListener("mouseenter", () => { hovering = true; stop(); });
  card.addEventListener("mouseleave", () => { hovering = false; start(); });
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; start(); }, { threshold: 0.35 }).observe(card);
});


/* =========================================================
   MOTION
   Launch countdown, hero entrance, scroll reveals, counters, the
   typing line, clocks, moons, sound, the greeting, the contact
   form and the timeline. The <head>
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

// Launch countdown: once a visit, skipped by a click or any key. The CSS
// hides it on its own if this never runs.
const launchDone = new Promise((resolve) => {
  const el = $("#launch");
  const root = document.documentElement;
  if (!el || !root.classList.contains("launching")) return resolve();
  try { sessionStorage.setItem("launched", "1"); } catch (e) { /* private mode */ }
  el.style.animation = "none";
  const status = $("#launchStatus");
  const steps = ["Countdown T-3", "Countdown T-2", "Countdown T-1", "Lift-off"];
  const timers = steps.map((text, i) => setTimeout(() => { status.textContent = text; }, i * 290));
  let finished = false;
  function finish() {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    clearTimeout(auto);
    window.removeEventListener("keydown", finish);
    el.classList.add("done");
    setTimeout(() => { root.classList.remove("launching"); resolve(); }, 450);
  }
  const auto = setTimeout(finish, 1250);
  el.addEventListener("click", finish);
  window.addEventListener("keydown", finish);
});

// Hero: each part enters in turn once the fonts are ready (or after 600 ms)
function enterHero() {
  $$("[data-enter]").forEach((el, i) => {
    el.style.setProperty("--d", `${100 + i * 110}ms`);
    el.classList.add("in");
  });
  countUp($$(".hero-stats [data-count]"), 800);
}
Promise.all([
  Promise.race([document.fonts ? document.fonts.ready : null, new Promise((r) => setTimeout(r, 600))]),
  launchDone,
]).then(enterHero);

// Everything below the hero enters as it scrolls into view. Parts that
// arrive together are staggered.
const revealSelectors = [
  ".section-tag", ".section-heading h2", ".section-intro", ".reel-bar", ".group-head", ".reel", ".reel-route", ".archive-row",
  ".engineering-section h2", ".large-copy", ".stage",
  ".id-card", ".words-panel", ".cta-bar", ".skill-panel", ".journey-summary", ".timeline-item",
  ".takeon-card", ".contact-card", ".contact-main h2",
  ".deck-frame", ".deck-tabs", ".xp-resume", ".footer-name",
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
    if (still()) { typed.textContent = phrases[p]; i = phrases[p].length; deleting = true; whenMoving(tick); return; }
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

// Karachi time, for the readout on the first screen and the footer
const clockEls = [$("#heroClock"), $("#footerClock")].filter(Boolean);
const liveStatus = $("#liveStatus");
const karachiTime = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
function guessActivity(hour) {
  if (hour < 7) return "probably asleep, while the planets keep spinning";
  if (hour < 9) return "probably starting the day";
  if (hour < 13) return "probably at the desk";
  if (hour < 14) return "probably on a lunch break";
  if (hour < 18) return "probably building something";
  if (hour < 22) return "probably on a side project";
  return "probably debugging something";
}
function tickClocks() {
  const time = karachiTime.format(new Date());
  clockEls.forEach((el) => { el.textContent = time; });
  if (liveStatus) liveStatus.textContent = guessActivity(Number(time.slice(0, 2))).replace(/^p/, "P");
}
tickClocks();
setInterval(tickClocks, 1000);

// Moons: click one, in the orbit or under it, to light up the missions that use it
const moonPatterns = { Python: /\bPython\b/, Claude: /Claude/, RAG: /\bRAG\b|retriev/i, MCP: /\bMCP\b/, FastAPI: /FastAPI/ };
let spotTimer = 0;
function spotlight(tech) {
  // The five moons match by pattern; any other tool matches a project's stack
  const pattern = moonPatterns[tech];
  const data = window.__missionProjects || {};
  const uses = pattern
    ? (p) => pattern.test([...(p.stack || []), p.title, p.subtitle, p.overview].join(" "))
    : (p) => (p.stack || []).includes(tech);
  const ids = Object.keys(data).filter((id) => uses(data[id]));
  if (!ids.length) return;
  const all = $('.filter[data-filter="all"]');
  if (all && !all.classList.contains("active")) all.click();
  clearTimeout(spotTimer);
  $$(".spot").forEach((el) => el.classList.remove("spot"));
  const cards = $$("[data-project]").filter((el) => ids.includes(el.dataset.project));
  cards.forEach((el) => el.classList.add("spot"));
  $$(".moon-picks button").forEach((b) => b.classList.toggle("on", b.dataset.moon === tech));
  const first = reel && reel.shown().find((el) => ids.includes(el.dataset.project));
  if (!first) { const old = $("#earlier"); old.open = true; }
  if (first) reel.goTo(first);
  (first ? $(".reel-bar") : cards[0])?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: first ? "start" : "center" });
  spotTimer = setTimeout(() => {
    cards.forEach((el) => el.classList.remove("spot"));
    $$(".moon-picks button.on").forEach((b) => b.classList.remove("on"));
  }, 4500);
}
$$(".moon-picks button").forEach((b) => b.addEventListener("click", () => spotlight(b.dataset.moon)));
$$(".moon-label").forEach((label) => {
  label.addEventListener("pointerdown", (event) => event.stopPropagation());
  label.addEventListener("click", (event) => {
    event.stopPropagation();
    spotlight(label.textContent.trim());
  });
});

// "In my words" types itself once it scrolls into view. Screen readers get
// the whole text at once; a hidden copy keeps the panel from changing height.
const words = $("#wordsText");
if (words) {
  const full = words.textContent.trim();
  words.textContent = "";
  const spoken = document.createElement("span");
  spoken.className = "sr-only";
  spoken.textContent = full;
  const ghost = document.createElement("span");
  ghost.className = "ghost";
  ghost.setAttribute("aria-hidden", "true");
  ghost.textContent = full;
  const shown = document.createElement("span");
  shown.className = "tw";
  shown.setAttribute("aria-hidden", "true");
  const text = document.createTextNode("");
  const cursor = document.createElement("i");
  cursor.className = "tw-cursor";
  shown.append(text, cursor);
  words.append(spoken, ghost, shown);
  const done = () => { text.data = full; words.classList.add("typed-done"); };
  if (reduceMotion || !("IntersectionObserver" in window)) done();
  else {
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      let i = 0;
      setTimeout(function type() {
        i = Math.min(full.length, i + 2);
        text.data = full.slice(0, i);
        if (i < full.length) setTimeout(type, 24);
        else done();
      }, 500);
    }, { threshold: 0.5 });
    watcher.observe(words);
  }
}

// Sound: off unless the visitor turns it on. Soft synthesized ticks on hover
// and click, made in the browser, so there are no audio files to load.
(function sound() {
  const toggle = $("#sfxToggle");
  if (!toggle) return;
  let on = false;
  try { on = localStorage.getItem("sfx") === "on"; } catch (e) { /* storage blocked */ }
  let audio = null;
  let armed = false;
  const arm = () => { armed = true; };
  window.addEventListener("pointerdown", arm, { once: true, capture: true });
  window.addEventListener("keydown", arm, { once: true, capture: true });

  function tone(freq, duration, volume, delay = 0, slideTo = 0) {
    if (!audio) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = new Ctx();
    }
    if (audio.state === "suspended") audio.resume();
    const t = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }
  const sounds = {
    click: () => tone(1250, 0.07, 0.035, 0, 880),
    hover: () => tone(2100, 0.04, 0.01),
    chime: () => { tone(660, 0.14, 0.05); tone(990, 0.2, 0.05, 0.09); },
    launch: () => { tone(220, 1.1, 0.05, 0, 55); tone(110, 1.3, 0.04, 0.05, 40); },
    found: () => { tone(880, 0.1, 0.035); tone(1320, 0.16, 0.035, 0.07); },
    win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 0.045, i * 0.1)); },
    shard: () => { tone(1320, 0.09, 0.04); tone(1760, 0.16, 0.035, 0.06); },
    warp: () => { tone(260, 0.4, 0.045, 0, 1300); },
    crash: () => { tone(150, 0.5, 0.06, 0, 40); tone(95, 0.65, 0.05, 0.03, 30); },
    boost: () => { tone(170, 0.35, 0.05, 0, 460); tone(85, 0.4, 0.035, 0.02, 220); },
    assist: () => { tone(540, 0.22, 0.03, 0, 980); },
    radio: () => { tone(1800, 0.04, 0.02); tone(1350, 0.06, 0.02, 0.07); },
    star1: () => tone(784, 0.16, 0.045),
    star2: () => tone(988, 0.16, 0.045),
    star3: () => { tone(1175, 0.2, 0.05); tone(1568, 0.34, 0.035, 0.09); },
  };
  const play = (name) => { if (on && armed && sounds[name]) sounds[name](); };
  window.__sfx = play;

  function render() {
    toggle.setAttribute("aria-pressed", String(on));
    toggle.querySelector(".sfx-label").textContent = toggle.title = on ? "Sound on" : "Sound off";
  }
  render();
  toggle.addEventListener("click", () => {
    on = !on;
    try { localStorage.setItem("sfx", on ? "on" : "off"); } catch (e) { /* storage blocked */ }
    render();
    if (on) sounds.chime();
  });

  document.addEventListener("click", (event) => {
    if (event.target.closest("#sfxToggle")) return;
    if (event.target.closest("a, button, .project-card, .moon-label")) play("click");
  }, true);

  const hoverables = ".button, .desktop-nav a, .project-card, .showcase, .takeon-card, .moon-picks button, .moon-label, .filter, .cta-bar, .chat-launcher";
  let current = null;
  let last = 0;
  document.addEventListener("pointerover", (event) => {
    if (event.pointerType !== "mouse") return;
    const el = event.target.closest(hoverables);
    if (!el || el === current) return;
    current = el;
    const now = performance.now();
    if (now - last < 70) return;
    last = now;
    play("hover");
  });
  document.addEventListener("pointerout", (event) => {
    if (current && !current.contains(event.relatedTarget)) current = null;
  });
})();

// Mission control says hello once a visit, a few seconds after landing
const greet = $("#chatGreet");
if (greet) {
  let greeted = false;
  try { greeted = sessionStorage.getItem("greeted") === "1"; } catch (e) { /* private mode */ }
  const dismiss = () => {
    greet.hidden = true;
    try { sessionStorage.setItem("greeted", "1"); } catch (e) { /* private mode */ }
  };
  if (!greeted) {
    // Only once the visitor has scrolled past the first screen, so it never covers the hero
    const onFirstScroll = () => {
      if (window.scrollY < window.innerHeight * 0.9) return;
      window.removeEventListener("scroll", onFirstScroll);
      setTimeout(() => {
        const launcher = $("#chatLauncher");
        if (!launcher || launcher.hidden || document.body.classList.contains("chat-open")) return;
        greet.hidden = false;
        setTimeout(dismiss, 12000);
      }, 1500);
    };
    launchDone.then(() => window.addEventListener("scroll", onFirstScroll, { passive: true }));
  }
  $("#chatGreetClose").addEventListener("click", dismiss);
  greet.querySelector(".chat-greet-text").addEventListener("click", dismiss);
  document.addEventListener("click", (event) => { if (event.target.closest("#chatLauncher")) dismiss(); });
}

// Contact form: builds an email in the visitor's own email app
const contactForm = $("#contactForm");
if (contactForm) {
  const message = $("#cfMessage");
  const note = $("#cfNote");
  const noteText = note.textContent;
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = $("#cfName").value.trim();
    const topic = $("#cfTopic").value;
    const body = message.value.trim();
    if (!body) {
      message.closest(".field").classList.add("invalid");
      note.textContent = "Write a message first, then send it.";
      note.classList.add("warn");
      message.focus();
      return;
    }
    const subject = name ? `${topic}, from ${name}` : topic;
    const signed = name ? `${body}\n\n${name}` : body;
    launchRocket(contactForm.querySelector('button[type="submit"]'));
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(signed)}`;
    note.textContent = "Your email app should open with this filled in.";
  });
  message.addEventListener("input", () => {
    message.closest(".field").classList.remove("invalid");
    note.classList.remove("warn");
    note.textContent = noteText;
  });
  // "Start a conversation" on a task card picks that topic in the form
  $$(".takeon-cta").forEach((button) => button.addEventListener("click", () => {
    $("#cfTopic").value = button.dataset.topic;
    $("#contact").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    setTimeout(() => message.focus({ preventScroll: true }), reduceMotion ? 0 : 700);
  }));
}

// Scroll progress bar, and the timeline line filling as you pass it
const progressBar = $("#scrollProgress");
const altRuler = $("#altRuler");
const altLabel = $("#altLabel");
const altSections = $$("main > section").map((sec) => ({ sec, num: sec.querySelector(".section-tag span")?.textContent.trim() || "" }));
const timeline = $(".timeline");
const markers = $$(".timeline-marker");
let scrollQueued = false;
function updateScrollParts() {
  scrollQueued = false;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progressBar) progressBar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  if (altRuler && altRuler.getClientRects().length) {
    altRuler.style.setProperty("--alt", (max > 0 ? window.scrollY / max : 0).toFixed(4));
    let num = "";
    for (const { sec, num: n } of altSections) if (sec.getBoundingClientRect().top < window.innerHeight * 0.4) num = n;
    if (altLabel.textContent !== num) altLabel.textContent = num;
  }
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


/* =========================================================
   TOAST AND ROCKET
========================================================= */

const toastEl = $("#toast");
let toastTimer = 0;
// Messages are the site's own text, never anything a visitor typed
function showToast(html, ms = 3400) {
  if (!toastEl) return;
  toastEl.innerHTML = html;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms);
}

const ROCKET_SVG = `<svg viewBox="0 0 44 88" aria-hidden="true">
  <path class="flame" d="M15 63 Q22 94 29 63 Z" fill="#e2b45c" />
  <path class="flame" d="M17.5 63 Q22 80 26.5 63 Z" fill="#efe6d2" />
  <path d="M22 4 C33 16 34 38 30 62 H14 C10 38 11 16 22 4 Z" fill="#efe6d2" stroke="#06090f" stroke-width="2" />
  <path d="M14 44 L5 62 L14 60 Z M30 44 L39 62 L30 60 Z" fill="#3d5f82" stroke="#06090f" stroke-width="2" stroke-linejoin="round" />
  <circle cx="22" cy="29" r="6" fill="#121925" stroke="#7cc7e8" stroke-width="2.5" />
  <path d="M15.5 13 H28.5" stroke="#e2b45c" stroke-width="3" stroke-linecap="round" />
</svg>`;

function launchRocket(fromEl) {
  if (reduceMotion) return;
  // Leaves from a button, or from a spot on screen given as { left, top, width }
  const box = fromEl?.getBoundingClientRect ? fromEl.getBoundingClientRect() : (fromEl || { left: window.innerWidth / 2 - 22, top: window.innerHeight - 40, width: 44 });
  const rocket = document.createElement("div");
  rocket.className = "rocket";
  rocket.innerHTML = ROCKET_SVG;
  rocket.style.left = `${box.left + box.width / 2 - 22}px`;
  rocket.style.top = `${box.top - 80}px`;
  rocket.style.setProperty("--drift", `${Math.round((Math.random() - 0.3) * 140)}px`);
  document.body.appendChild(rocket);
  if (window.__sfx) window.__sfx("launch");
  rocket.addEventListener("animationend", (event) => { if (event.target === rocket) rocket.remove(); });
}

// Easter egg: type "launch" anywhere outside a text box
let typedKeys = "";
window.addEventListener("keydown", (event) => {
  if (event.target.closest("input, textarea, select, [contenteditable]") || event.key.length !== 1) return;
  typedKeys = (typedKeys + event.key.toLowerCase()).slice(-6);
  if (typedKeys !== "launch") return;
  typedKeys = "";
  [0, 260, 520].forEach((delay, i) => setTimeout(() => launchRocket({
    left: window.innerWidth * (0.3 + i * 0.2) - 22, top: window.innerHeight + 60, width: 44,
  }), delay));
  if (window.__starBurst) window.__starBurst(8);
  showToast("<b>Lift-off.</b> You found the secret launch code.");
});


/* =========================================================
   FLIGHT DECK
   The Figma artwork drives a live readout: build status and
   pushes from GitHub, skills, missions, a question box for
   mission control and the crew record.
========================================================= */

(function flightDeck() {
  const stage = $("#deckStage");
  const readout = $("#deckReadout");
  if (!stage || !readout) return;
  const tabs = $$(".deck-tabs [data-view]");
  const spots = $$(".deck-spot", stage);
  const data = window.__missionProjects || {};
  const ids = Object.keys(data);
  const smooth = reduceMotion ? "auto" : "smooth";
  const telemetry = () => window.MissionTelemetry || null;
  const GITHUB = "https://github.com/vrdarhmn";
  let gh = telemetry()?.data || null; // { repos, runs } once GitHub answers
  let ghFailed = false;
  let view = "now";
  let missionIndex = 0;

  // Small element builder: el("p", { class, text, onclick, ...attributes }, children)
  function el(tag, attrs = {}, kids = []) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null || value === false) continue;
      if (key === "text") node.textContent = value;
      else if (key === "class") node.className = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value === true ? "" : value);
    }
    for (const kid of [].concat(kids)) if (kid != null && kid !== false) node.append(kid);
    return node;
  }
  const outLink = (href, text, cls) => el("a", { class: cls, href, target: "_blank", rel: "noopener noreferrer", text });
  const row = (label, value) => el("div", {}, [el("dt", { text: label }), el("dd", {}, value)]);
  const ago = (iso) => (telemetry() ? telemetry().ago(iso) : "");
  const go = (selector) => $(selector)?.scrollIntoView({ behavior: smooth });
  const soundOn = () => $("#sfxToggle")?.getAttribute("aria-pressed") === "true";
  const waiting = () => (ghFailed
    ? outLink(GITHUB, "GitHub didn't answer, see the profile ↗", "dk-link")
    : el("span", { class: "dk-dim", text: "Checking GitHub…" }));

  function repoList() {
    if (!gh) return [];
    return Object.values(gh.repos)
      .filter((r) => r.pushed && r.name && !r.fork)
      .sort((a, b) => b.pushed.localeCompare(a.pushed));
  }
  function buildCount() {
    if (!gh) return null;
    let passing = 0, total = 0;
    for (const p of Object.values(data)) {
      if (!p.gh || !p.gh.workflow) continue;
      const state = telemetry().runState(gh.runs[p.gh.repo.toLowerCase()]);
      if (state === "unknown") continue;
      total++;
      if (state === "passing") passing++;
    }
    return total ? `${passing} of ${total} passing` : null;
  }

  function copyEmail() {
    const done = () => showToast(`<b>Copied.</b> ${EMAIL}`);
    if (navigator.clipboard) navigator.clipboard.writeText(EMAIL).then(done, () => go("#contact"));
    else go("#contact");
  }

  const views = {
    now() {
      const time = karachiTime.format(new Date());
      const latest = repoList()[0];
      const builds = buildCount();
      const offline = ghFailed && !gh;
      return [
        el("div", { class: "dk-clock" }, [
          el("strong", { "data-deck-clock": true, text: time.slice(0, 5) }),
          el("span", { text: `in Karachi. I'm ${guessActivity(Number(time.slice(0, 2))).split(",")[0]}.` }),
        ]),
        el("dl", { class: "id-rows" }, [
          // without GitHub, show what is known instead of two empty rows
          offline ? row("Running live", [outLink("https://pearlsaqi.vercel.app", "PEARLSAQI", "dk-link"), ", ", outLink("https://flycompare-ai.vercel.app", "FlyCompare", "dk-link")]) : row("Last push", latest
            ? [outLink(latest.url, latest.name, "dk-link"), " ", el("span", { class: "dk-dim", text: ago(latest.pushed) })]
            : waiting()),
          offline ? row("Projects", el("button", { class: "dk-link", type: "button", text: `${ids.length} on this page`, onclick: () => show("missions") })) : row("Builds", builds
            ? el("button", { class: "dk-link", type: "button", text: builds, onclick: () => show("builds") })
            : gh ? el("span", { class: "dk-dim", text: "No recent runs" }) : waiting()),
          row("Status", el("span", { class: "go", text: "Open to AI, ML and Python roles" })),
        ]),
        el("div", { class: "dk-actions" }, [
          el("button", { class: "button button-primary", type: "button", text: "Copy my email", onclick: copyEmail }),
          el("button", { class: "button button-secondary", type: "button", text: "Write to me", onclick: () => go("#contact") }),
        ]),
      ];
    },

    builds() {
      const checked = Object.entries(data).filter(([, p]) => p.gh && p.gh.workflow);
      return [
        el("p", { class: "dk-lead", text: ghFailed && !gh ? "GitHub isn't answering right now, so here is where each project's checks run." : "The latest run of every automated check, read from GitHub Actions." }),
        el("ul", { class: "dk-list" }, checked.map(([id, p]) => {
          const key = p.gh.repo.toLowerCase();
          const info = gh ? telemetry().describe(p.gh, gh.repos[key], gh.runs[key]) : null;
          return el("li", { class: "dk-build", "data-state": info ? info.state : "waiting" }, [
            el("span", { class: "tm-dot", "aria-hidden": "true" }),
            el("button", { class: "dk-name", type: "button", text: p.title, onclick: () => window.openProject && window.openProject(id) }),
            info && info.href ? outLink(info.href, info.lead) : info ? el("span", { text: info.lead }) : ghFailed ? outLink(`${p.repo}/actions`, "See runs ↗") : waiting(),
          ]);
        })),
      ];
    },

    activity() {
      const repos = repoList();
      if (!repos.length) return [el("p", { class: "dk-lead" }, waiting())];
      const now = Date.now();
      const recent = repos.filter((r) => now - Date.parse(r.pushed) < 30 * 864e5).length;
      return [
        el("p", { class: "dk-lead", text: `${recent} of my ${repos.length} public repositories got a push in the last 30 days. The latest:` }),
        el("ol", { class: "dk-bars" }, repos.slice(0, 6).map((r) => {
          // Longer bar = more recent, on a log scale over 30 days so hours apart still show
          const hours = Math.max(0, (now - Date.parse(r.pushed)) / 36e5);
          const fill = Math.max(0.04, 1 - Math.log1p(hours) / Math.log1p(30 * 24));
          return el("li", {}, [
            outLink(r.url, r.name),
            el("span", { class: "dk-dim", text: ago(r.pushed) }),
            el("i", { "aria-hidden": "true", style: `--fill: ${fill.toFixed(3)}` }),
          ]);
        })),
        outLink(GITHUB, "All repositories on GitHub ↗", "dk-more"),
      ];
    },

    skills() {
      const counts = new Map();
      for (const p of Object.values(data)) for (const tool of p.stack || []) counts.set(tool, (counts.get(tool) || 0) + 1);
      const top = [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      return [
        el("p", { class: "dk-lead", text: `The tools I reach for most, with how many of my ${ids.length} missions use each. Pick one to light up those missions.` }),
        el("div", { class: "dk-chips" }, top.map(([tool, n]) => el("button", {
          class: "dk-chip", type: "button", "aria-label": `${tool}, used in ${n} missions`,
          onclick: () => { spotlight(tool); showToast(`<b>${n} ${n === 1 ? "mission uses" : "missions use"}</b> ${tool}.`); },
        }, [tool, el("b", { text: String(n) })]))),
      ];
    },

    missions() {
      const i = ((missionIndex % ids.length) + ids.length) % ids.length;
      const id = ids[i];
      const p = data[id];
      const step = (by) => () => { missionIndex += by; show("missions"); };
      return [
        el("p", { class: "dk-kicker", text: `Mission ${i + 1} of ${ids.length}` }),
        el("p", { class: "dk-mission", text: p.title }),
        el("p", { class: "dk-lead", text: p.subtitle }),
        el("div", { class: "dk-chips small" }, (p.stack || []).slice(0, 5).map((tool) => el("span", { class: "dk-chip", text: tool }))),
        el("div", { class: "dk-actions" }, [
          el("button", { class: "button button-primary", type: "button", text: "Open mission", onclick: () => window.openProject && window.openProject(id) }),
          el("button", { class: "button button-secondary dk-step", type: "button", "aria-label": "Previous mission", text: "‹", onclick: step(-1) }),
          el("button", { class: "button button-secondary dk-step", type: "button", "aria-label": "Next mission", text: "›", onclick: step(1) }),
        ]),
      ];
    },

    ask() {
      const input = el("input", { class: "dk-input", type: "text", placeholder: "Ask about any project", "aria-label": "Your question for mission control", autocomplete: "off", maxlength: "200" });
      const form = el("form", {
        class: "dk-ask",
        onsubmit: (event) => {
          event.preventDefault();
          const question = input.value.trim();
          if (!question) { input.focus(); return; }
          if (window.openMissionChat) window.openMissionChat(question);
          input.value = "";
        },
      }, [input, el("button", { class: "button button-primary", type: "submit", text: "Ask" })]);
      const examples = ["Which projects use MCP?", "How does grounded-qa cite its sources?", "What does ci-doctor-mcp do?"];
      return [
        el("p", { class: "dk-lead", text: "Mission control answers from my projects' docs and links the source. It runs in your browser." }),
        form,
        el("div", { class: "dk-suggest" }, examples.map((q) => el("button", { class: "dk-chip", type: "button", "data-ask": q, text: q }))),
      ];
    },

    crew() {
      const summary = $(".journey-summary");
      const rows = summary ? summary.cloneNode(true) : null;
      if (rows) rows.className = "id-rows";
      return [
        el("p", { class: "dk-lead", text: "The short version. Experience and About have the full story." }),
        rows,
        el("div", { class: "dk-actions" }, [
          el("button", { class: "button button-primary", type: "button", text: "See my experience", onclick: () => go("#experience") }),
          el("button", { class: "button button-secondary", type: "button", text: "Read about me", onclick: () => go("#about") }),
        ]),
      ];
    },
  };

  function show(name, quiet) {
    view = name;
    tabs.forEach((tab) => {
      const on = tab.dataset.view === name;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    spots.forEach((spot) => spot.classList.toggle("on", spot.dataset.view === name));
    readout.setAttribute("aria-labelledby", `deckTab-${name}`);
    readout.replaceChildren(...views[name]().filter(Boolean));
    if (!quiet && !reduceMotion) {
      readout.classList.remove("swap");
      void readout.offsetWidth;
      readout.classList.add("swap");
    }
  }

  function soundLabel() {
    const spot = spots.find((s) => s.dataset.action === "sound");
    if (!spot) return;
    const text = soundOn() ? "Turn sound off" : "Turn sound on";
    spot.querySelector("span").textContent = text;
    spot.setAttribute("aria-label", `Headset: ${text.toLowerCase()}`);
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => show(tab.dataset.view));
    tab.addEventListener("keydown", (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      show(next.dataset.view);
    });
  });

  spots.forEach((spot) => spot.addEventListener("click", () => {
    const action = spot.dataset.action;
    if (action === "sound") {
      $("#sfxToggle")?.click();
      soundLabel();
      showToast(soundOn() ? "<b>Sound on.</b> Soft clicks as you move around." : "<b>Sound off.</b>");
      return;
    }
    if (action === "contact") { go("#contact"); return; }
    show(spot.dataset.view);
    // When the readout sits under the art, bring it into view
    if (window.matchMedia("(max-width: 900px)").matches) readout.scrollIntoView({ behavior: smooth, block: "nearest" });
  }));
  $("#sfxToggle")?.addEventListener("click", () => setTimeout(soundLabel, 0));

  // GitHub data arrives after the page loads; redraw the views that use it
  window.addEventListener("telemetry:data", (event) => {
    // The hero's "last pushed" note shows once telemetry.js has filled it in
    setTimeout(() => {
      const push = $("[data-last-push]");
      const note = $(".push-note");
      if (push && note && push.textContent.trim()) note.hidden = false;
    }, 60);
    gh = event.detail || gh;
    ghFailed = !gh;
    if (["now", "builds", "activity"].includes(view)) show(view, true);
  });
  setInterval(() => {
    const clock = readout.querySelector("[data-deck-clock]");
    if (clock) clock.textContent = karachiTime.format(new Date()).slice(0, 5);
  }, 15000);

  show("now", true);
  soundLabel();

  // The artwork only moves while it's on screen
  if (!reduceMotion && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => stage.classList.toggle("live", entry.isIntersecting), { threshold: 0.1 }).observe(stage);
  }
})();
