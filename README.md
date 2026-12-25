# Syeda Warda Rehman — Portfolio

The portfolio of Syeda Warda Rehman, an AI and machine learning engineer looking for graduate and junior roles. It is space-themed and lively: a twinkling starfield, a planet hero in a tracking frame, projects presented as missions and skills as constellations, with an Experience section, a one-page CV for recruiters and a small gravity game. Each project card shows its **live build status** from GitHub, and **mission control**, a chat in the corner, answers questions about the projects by quoting their docs.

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

**Earlier projects and coursework**: NovaDesk, PetSearchRAG, VocaMate, and two course projects: a C++ vending machine and a Java bank management system.

Project screenshots in `assets/projects/` come from each project's repository.

## Features
- Sections in the order a recruiter reads: Work, Experience, Skills, About, Method, the flight deck, Play, Services and Contact, numbered 01 to 09, with a downloadable CV (`Syeda-Warda-Rehman-CV.pdf`) in the header, the hero, Experience, Contact, the footer and the mobile menu
- The hero names the role it is aimed at, types a few more ways of saying it, links GitHub and LinkedIn, and says when I last pushed to GitHub (read live, shown only once GitHub answers)
- Slingshot (`assets/game.js`): an original gravity game with a story. A solar storm knocked eight stations off the network, and each one runs one of the projects. You fly WREN-1, a probe with one burst of fuel, so it rides gravity: pull it back in its launch cradle, let go, and every planet bends its path. Control briefs each mission, says what the station does and why the obstacle is there, and speaks through the status line. Stations are dark ("Signal lost") until the probe docks; then they light up, and the station's log comes back: one line for the landing and one for each data core collected on that flight, all facts from the project's own page. A network map on the title screen fills in as stations return, and restoring all eight plays an ending that leads to the contact form. Along the way: debris fields, a wormhole, moons that circle while you fly, and the black hole the storm came from. The game sits in a console with briefing, restart, skip, 2× speed and full screen buttons, live readouts and a mission bar. Progress is saved in the browser. Keyboard controls, and with reduced motion no typing, particles, shaking or comets
- A skip link for keyboard users, and a `404.html` that sends lost visitors back home
- Experience: the 10Pearls internship, the current role and the final-year project as a timeline, next to the degree, CGPA and convocation date
- Projects in three tiers (in service, recent builds, earlier projects and coursework), filterable by area, each with a detail pop-up
- Live status on each card from the public GitHub API: the latest run of its CI or pipeline, and when it was last pushed
- 3D planets drawn on the GPU (`assets/planets.js`): each project has its own invented world (gas giants, an ocean world, ice, lava, desert, crystal) with lighting, atmosphere and shadowed rings; drag the hero planet to spin it. Without WebGL2, or where the browser has no GPU to draw with, the CSS planets stay; on a slow machine they drop to fewer pixels instead of stuttering
- Mission control: ask about any project and get a quote from its docs, with a link to the source
- A short launch countdown (about a second) on the first page load of a visit (click or any key skips it), a live Karachi status line under the hero planet, and moons you can click to light up the missions that use that tool
- Mission control says hello once a visit, only after the visitor has scrolled past the first screen
- "What I can take on": four kinds of work, each linked to the projects that already do it
- A live flight deck: an illustration drawn with Figma, where the robot blinks, the chart draws itself, code types and steam rises, next to a readout that changes as you click the deck: the time in Karachi, build status and recent pushes read from GitHub, the most used tools (pick one to light up its missions), a mission browser, a question box for mission control and the crew record
- A contact form that opens the visitor's own email app with the message filled in; nothing is sent from the page. A small rocket lifts off when it opens, and typing "launch" anywhere on the page sends up three more
- Optional sound: soft ticks on hover and click, synthesized in the browser and off until the visitor turns them on
- An engineering section that names where each practice is enforced, linking to those projects
- Command palette (`Ctrl/⌘ + K`); type a question in the palette to ask mission control
- Two typefaces: Chakra Petch, an angular face from aerospace lettering, for the name, titles, tags and buttons, and Archivo for reading; one gold accent on flat panels. The hero name arrives with two gold outlines trailing behind it, and on wide screens a ruler on the left edge shows which numbered section you are in
- Motion: headings rise word by word, sections slide in as you scroll, the timeline fills as you pass it, and constellations draw themselves. Stars stretch into streaks when you scroll fast, a few faint constellations drift in the right-hand margin, and project cards settle back in when you change the filter. All of it is off for visitors who ask for reduced motion
- Link previews (Open Graph image and tags) and structured data for search engines. `assets/og.png` shows the hero lettering next to the ringed planet
- Fully responsive, keyboard accessible, respects `prefers-reduced-motion`

## Live status
`assets/telemetry.js` reads each project's `gh` field in `script.js`: the repository, and optionally a workflow file and its label. A label of `CI` shows "CI passing" or "CI failing"; any other label (such as "Hourly data pipeline") shows when that job last ran. Projects without a workflow show when they were last pushed, and private projects show no live data.

A visit makes one request for the repository list and one per workflow, cached in the browser for 15 minutes, well within GitHub's limit of 60 unauthenticated requests an hour. When GitHub can't be reached, the cards keep their static text. Failures are shown as failures.

## Mission control

A search engine, not an AI model: it runs in the visitor's browser, sends nothing anywhere and costs nothing to host. It searches three things, all public:

- the mission files in `script.js` (the same data the project pop-ups show),
- the README of each public project, fetched from GitHub,
- a few notes in `content/notes.json`: bio, education, skills, contact and availability, and the two private projects (their code is never read).

It ranks passages with BM25, quotes the best one with its best-matching sentence highlighted, and links the source. When nothing matches well enough, it says so instead of guessing. The knowledge base (`assets/chat/kb.js`) loads the first time someone opens the chat, not with the page.

**How well it works.** 47 development questions are all answered from the right project, and 10 off-topic questions are all declined. A held-out set of 20 questions, written before any tuning and run once, scored 16 of 20, with 4 of 4 off-topic questions declined; the four misses were fixed afterwards, so that set is no longer blind.

**Updating it.** After changing a mission file in `script.js`, a note in `content/notes.json` or a project README, rebuild the knowledge base and run the tests (Node 22.12 or newer):

```bash
npm run kb     # fetches the public READMEs and writes assets/chat/kb.js
npm test       # accuracy, refusals, links, live status, private projects staying private, and the game
```

A new project needs three things: its entry in `projects` in `script.js` (with a `gh` field if its repository is public), its card in `index.html`, and its aliases (and README, if public) in `content/sources.json`. The tests fail if one is missing.

## Slingshot
The story lives next to the levels in `assets/game.js` (`STORY`): each station's name on the map, Control's briefing and its three log lines. When a project's facts change, update its log there too; a test checks that every station has all three parts.

The physics is a small, deterministic simulation in `assets/game.js` that runs the same in Node and the browser, at a fixed 180 steps a second whatever the screen's refresh rate. Moons move with flight time, not the clock, so the same launch always meets them in the same place. That lets `tests/game.test.mjs` check every mission: each points at a different real project; nothing starts inside a planet, the beacon or a shard; a search over angles and powers finds several winning shots; a straight shot never wins from mission 2 on; wormholes keep the probe's heading; the thruster adds speed without turning the probe; the black hole pulls a straight shot in; and each mission has a known three-star shot that still collects both shards half a degree to either side. The shard spots were chosen by searching winning paths for a three-star window between about 1.5° and 3.5° wide: hard enough to take a few tries, wide enough to be fair. Every tested shot is flown without the thruster, so the thruster only makes a mission easier. After moving a planet or a shard, run `npm test`: a mission that can no longer be won, or whose three-star shot breaks, fails the build.

## CV
`Syeda-Warda-Rehman-CV.pdf` is printed from `cv/cv.html` (US Letter, one page). After editing the HTML, print it again from Chrome or Edge with headers and footers turned off, or headless:

```bash
msedge --headless=new --no-pdf-header-footer --print-to-pdf="$PWD/Syeda-Warda-Rehman-CV.pdf" "file://$PWD/cv/cv.html"
```

## Run
Open `index.html` in a browser. No build step required — plain HTML, CSS and JavaScript. Mission control and the live status work from the file too.

## Deploy
Works as-is on GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.
