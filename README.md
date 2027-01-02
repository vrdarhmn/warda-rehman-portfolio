# Syeda Warda Rehman — Portfolio

The portfolio of Syeda Warda Rehman, an AI and machine learning engineer looking for AI, machine learning and Python roles. It is space-themed and lively: a twinkling starfield, a planet hero in a tracking frame, projects presented as missions and skills as constellations, with an Experience section, a one-page resume for recruiters and a space flight game. Each project card shows its **live build status** from GitHub, and **mission control**, a chat in the corner, answers questions about the projects by quoting their docs.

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
- Sections in the order a recruiter reads: Work, Experience, Skills, About, Method, the flight deck, Play, Services and Contact, numbered 01 to 09, with a downloadable resume (`Syeda-Warda-Rehman-Resume.pdf`) in the header, the hero, Experience, Contact, the footer and the mobile menu
- The hero names the role it is aimed at, types a few more ways of saying it, links GitHub and LinkedIn, and says when I last pushed to GitHub (read live, shown only once GitHub answers)
- Dark Relay (`assets/game.js`, `assets/game-view.js`): an original flight game you steer by hand. A solar storm knocked eight stations off the network, and each one runs one of the projects. You fly WREN-1 to each station, and what stands in the way comes from what the project does: smog for the air-quality forecaster, fare gates for FlyCompare, questions to match with the page that answers them for grounded-qa (or "Not in the docs" when none does), build logs to read for ci-doctor (each wall shows one line from a failed build, and only shooting the step that caused it opens the way), drones carrying requests for pr-triage (stop the ones that are a trick, let the honest ones through), a sector with no light for the voice assistant, a black hole for the support bot, and a rival that mirrors every move for the smart mirror. Reaching a station brings back the first line of its log, and the two data cores on the way bring back the rest, all facts from the project's own page. Mouse, keyboard or touch; pause, full screen and optional sound; progress saved in the browser; extra shields after two losses in the same sector; calmer effects with reduced motion
- "Pause motion", in the hero, the footer, the phone menu and the command palette, stops everything that moves on its own and is remembered; the system's reduced-motion setting does the same without asking. Endless animations also pause in sections that are off screen
- Screenshots in three sizes (`name.webp`, `-1200`, `-800`), loaded only when needed. When you replace one, make the smaller copies again
- A skip link for keyboard users, and a `404.html` that sends lost visitors back home
- Experience: the 10Pearls internship, the current role and the final-year project as a timeline, next to the degree and certification
- Projects in one row that the visitor moves: drag, swipe, arrow buttons, arrow keys, or a planet on the route under it, one for each project, without names so that more can be added. It never moves by itself. PEARLSAQI, FlyCompare AI and Zen get wide slides with their screenshots, the other eight are posters led by their 3D planet, and five earlier projects fold away below. Filterable by area, each with a detail pop-up
- Live status on each card from the public GitHub API: the latest run of its CI or pipeline, and when it was last pushed
- 3D planets drawn on the GPU (`assets/planets.js`): each project has its own invented world (gas giants, an ocean world, ice, lava, desert, crystal) with lighting, atmosphere and shadowed rings; drag the hero planet to spin it. Without WebGL2, or where the browser has no GPU to draw with, the CSS planets stay; on a slow machine they drop to fewer pixels instead of stuttering
- Mission control: ask about any project and get a quote from its docs, with a link to the source, buttons to open the project, and what to ask next. Or paste a job post: it lists the skills the post names, which projects show each one, and which aren't shown here (`assets/chat/match.js`)
- A short launch countdown (about a second) on the first page load of a visit (click or any key skips it), a live Karachi status line under the hero planet, and moons you can click to light up the missions that use that tool
- Mission control says hello once a visit, only after the visitor has scrolled past the first screen
- "What I can take on": four kinds of work, each linked to the projects that already do it
- A live flight deck: an illustration drawn with Figma, where the robot blinks, the chart draws itself, code types and steam rises, next to a readout that changes as you click the deck: the time in Karachi, build status and recent pushes read from GitHub, the most used tools (pick one to light up its missions), a mission browser, a question box for mission control and the crew record
- A contact form that opens the visitor's own email app with the message filled in; nothing is sent from the page. A small rocket lifts off when it opens, and typing "launch" anywhere on the page sends up three more
- Optional sound: soft ticks on hover and click, synthesized in the browser and off until the visitor turns them on
- An engineering section that names where each practice is enforced, linking to those projects
- Command palette (`Ctrl/⌘ + K`); type a question in the palette to ask mission control
- Two typefaces: Chakra Petch, an angular face from aerospace lettering, for the name, titles, tags and buttons, and Archivo for reading; one gold accent on flat panels. The hero name arrives with two gold outlines trailing behind it, and on wide screens a ruler on the left edge shows which numbered section you are in
- Motion: headings rise word by word, sections slide in as you scroll, the timeline fills as you pass it, and constellations draw themselves. Stars stay points however fast the page moves, so nothing draws lines across the text, and project cards settle back in when you change the filter. All of it is off for visitors who ask for reduced motion
- Link previews (Open Graph image and tags) and structured data for search engines. `assets/og.png` shows the logo and the hero lettering next to the ringed planet. The logo (`assets/logo.svg`) is a folded W whose middle is a craft on its way up; on the page an orbit runs round it, and hovering sends its moon round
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

## Dark Relay
Two files. `assets/game.js` holds the rules: the sectors, their radio lines and logs (`SECTORS`), what is placed where, and `step()`, which moves everything forward by a sixtieth of a second. It has no drawing, no clock and no unseeded randomness, so the same flight always goes the same way, in Node and in the browser. When a project's facts change, update its log there too.

`assets/game-view.js` draws it on a 2D canvas with its own perspective, and runs the title, the radio, the result screens and the sound. The turning asteroids, the planets, the skies and the black hole are computed pixel by pixel when they are first needed, so there are no image files. Between two steps it draws everything a fraction further along, so flight stays smooth on 120 and 144 Hz screens. On a slow machine it draws fewer pixels instead of dropping frames, and it pauses itself when it is off screen or the window loses focus.

`tests/game.test.mjs` flies every sector with an autopilot (`pilot()`, which also flies behind the title screen) and fails if one can no longer be finished with both data cores. It also checks that doing nothing never recovers a full log, that no rock blocks the safe line, that exactly one opening in each source wall answers its question and only that one is safe, that stopping an honest request or letting a trick through costs a shield, that shooting everything or nothing loses, that holding fire never wins a sector, that build walls open only at the step their log line points to, and that the Echo can only be hit from near the middle.

## Resume
`Syeda-Warda-Rehman-Resume.pdf` is printed from `resume/resume.html` (US Letter, one page). After editing the HTML, print it again from Chrome or Edge with headers and footers turned off, or headless:

```bash
msedge --headless=new --no-pdf-header-footer --print-to-pdf="$PWD/Syeda-Warda-Rehman-Resume.pdf" "file://$PWD/resume/resume.html"
```

## Run
Open `index.html` in a browser. No build step required — plain HTML, CSS and JavaScript. Mission control and the live status work from the file too.

## Deploy
Works as-is on GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.
