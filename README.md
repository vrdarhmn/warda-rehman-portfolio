# Syeda Warda Rehman — Portfolio

A space-themed personal portfolio with a clean, lively design: a twinkling starfield, a planet hero in a tracking frame, projects presented as missions, skills as constellations and a flight-path timeline. Each project card shows its **live build status** from GitHub, and **mission control**, a chat in the corner, answers questions about the projects by quoting their docs.

Live: https://vrdarhmn.github.io/warda-rehman-portfolio/

## Projects
**In service** (deployed)
- **[PEARLSAQI](https://github.com/vrdarhmn/PEARLSAQI)**: AQI forecasting for 12 Pakistani cities ([live](https://pearlsaqi.vercel.app))
- **[FlyCompare AI](https://github.com/vrdarhmn/flycompare-ai)**: flight fare comparison and price alerts ([live](https://flycompare-ai.vercel.app))

**Recent builds**
- **[Zen](https://github.com/vrdarhmn/zen-ai-assistant)**: a hands-free AI assistant for Windows with 104 skills and a Unity interface
- **[Reflekt AI](https://github.com/vrdarhmn/reflekt-ai)**: a gesture-controlled smart mirror on a Raspberry Pi 5 (final-year project)
- **[pr-triage-agent](https://github.com/vrdarhmn/pr-triage-agent)**: a pull request reviewer built on the Claude Agent SDK
- **[ci-doctor-mcp](https://github.com/vrdarhmn/ci-doctor-mcp)**: an MCP server that explains failed GitHub Actions builds
- **[grounded-qa](https://github.com/vrdarhmn/grounded-qa)**: question answering that cites its sources or refuses
- **[Bilingual Support Bot](https://github.com/vrdarhmn/bilingual-support-bot)**: a stylist and support chatbot in English, Urdu and Roman Urdu ([live](https://vrda01-bilingual-support-bot.static.hf.space))
- **[ShipTrack](https://github.com/vrdarhmn/ShipTrack)**: a logistics backend built as Java microservices
- eval-toolkit and sheet-skills (private repositories)

**Earlier missions**: NovaDesk, PetSearchRAG, VocaMate, a C++ vending machine and a Java bank management system.

Project screenshots in `assets/projects/` come from each project's repository.

## Features
- Projects in three tiers (in service, recent builds, earlier missions), filterable by area, each with a detail pop-up
- Live status on each card from the public GitHub API: the latest run of its CI or pipeline, and when it was last pushed
- 3D planets drawn on the GPU (`assets/planets.js`): each project has its own invented world (gas giants, an ocean world, ice, lava, desert, crystal) with lighting, atmosphere and shadowed rings; drag the hero planet to spin it. Without WebGL2, or where the browser has no GPU to draw with, the CSS planets stay; on a slow machine they drop to fewer pixels instead of stuttering
- Mission control: ask about any project and get a quote from its docs, with a link to the source
- A launch countdown on the first page load of a visit (click or any key skips it), a live Karachi status line under the hero planet, and moons you can click to light up the missions that use that tool
- "What I can take on": four kinds of work, each linked to the projects that already do it
- A live flight deck: an illustration drawn with Figma, where the robot blinks, the chart draws itself, code types and steam rises, next to a readout that changes as you click the deck: the time in Karachi, build status and recent pushes read from GitHub, the most used tools (pick one to light up its missions), a mission browser, a question box for mission control and the crew record
- A contact form that opens the visitor's own email app with the message filled in; nothing is sent from the page. A small rocket lifts off when it opens, and typing "launch" anywhere on the page sends up three more
- Optional sound: soft ticks on hover and click, synthesized in the browser and off until the visitor turns them on
- An engineering section that names where each practice is enforced, linking to those projects
- Command palette (`Ctrl/⌘ + K`); type a question in the palette to ask mission control
- One typeface (Archivo, wide cut for headings) and one gold accent on flat panels
- Motion: headings rise word by word, sections slide in as you scroll, the timeline fills as you pass it, and constellations draw themselves. Stars stretch into streaks when you scroll fast, and project cards settle back in when you change the filter. All of it is off for visitors who ask for reduced motion
- Link previews (Open Graph image and tags) and structured data for search engines
- Fully responsive, keyboard accessible, respects `prefers-reduced-motion`

## Live status
`assets/telemetry.js` reads each project's `gh` field in `script.js`: the repository, and optionally a workflow file and its label. A label of `CI` shows "CI passing" or "CI failing"; any other label (such as "Hourly data pipeline") shows when that job last ran. Projects without a workflow show when they were last pushed, and private projects show no live data.

A visit makes one request for the repository list and one per workflow, cached in the browser for 15 minutes, well within GitHub's limit of 60 unauthenticated requests an hour. When GitHub can't be reached, the cards keep their static text. Failures are shown as failures.

## Mission control

A search engine, not an AI model: it runs in the visitor's browser, sends nothing anywhere and costs nothing to host. It searches three things, all public:

- the mission files in `script.js` (the same data the project pop-ups show),
- the README of each public project, fetched from GitHub,
- a few notes in `content/notes.json`: bio, education, skills, contact, and the two private projects (their code is never read).

It ranks passages with BM25, quotes the best one with its best-matching sentence highlighted, and links the source. When nothing matches well enough, it says so instead of guessing. The knowledge base (`assets/chat/kb.js`) loads the first time someone opens the chat, not with the page.

**How well it works.** 47 development questions are all answered from the right project, and 10 off-topic questions are all declined. A held-out set of 20 questions, written before any tuning and run once, scored 16 of 20, with 4 of 4 off-topic questions declined; the four misses were fixed afterwards, so that set is no longer blind.

**Updating it.** After changing a mission file in `script.js`, a note in `content/notes.json` or a project README, rebuild the knowledge base and run the tests (Node 22.12 or newer):

```bash
npm run kb     # fetches the public READMEs and writes assets/chat/kb.js
npm test       # accuracy, refusals, links, live status, and private projects staying private
```

A new project needs three things: its entry in `projects` in `script.js` (with a `gh` field if its repository is public), its card in `index.html`, and its aliases (and README, if public) in `content/sources.json`. The tests fail if one is missing.

## Run
Open `index.html` in a browser. No build step required — plain HTML, CSS and JavaScript. Mission control and the live status work from the file too.

## Deploy
Works as-is on GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.
