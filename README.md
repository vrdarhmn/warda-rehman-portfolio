# Syeda Warda Rehman — Portfolio

A space-themed personal portfolio: animated starfield with parallax and shooting stars, an orbiting "planet" hero, projects presented as missions, skills as constellations and a flight-path timeline. **Mission control**, a chat in the corner, answers questions about the projects by quoting their docs.

Live: https://vrdarhmn.github.io/warda-rehman-portfolio/

## Featured projects
- **[PEARLSAQI](https://github.com/vrdarhmn/PEARLSAQI)**: AQI forecasting for 12 Pakistani cities ([live](https://pearlsaqi.vercel.app))
- **[FlyCompare AI](https://github.com/vrdarhmn/flycompare-ai)**: flight fare comparison and price alerts ([live](https://flycompare-ai.vercel.app))
- **[pr-triage-agent](https://github.com/vrdarhmn/pr-triage-agent)**: a pull request reviewer built on the Claude Agent SDK
- **[ci-doctor-mcp](https://github.com/vrdarhmn/ci-doctor-mcp)**: an MCP server that explains failed GitHub Actions builds
- **[grounded-qa](https://github.com/vrdarhmn/grounded-qa)**: question answering that cites its sources or refuses
- **[Bilingual Support Bot](https://github.com/vrdarhmn/bilingual-support-bot)**: a stylist and support chatbot in English, Urdu and Roman Urdu ([live](https://vrda01-bilingual-support-bot.static.hf.space))
- eval-toolkit and sheet-skills (private repositories)

Project screenshots in `assets/projects/` come from each project's repository.

## Features
- Canvas starfield (depth parallax on scroll and mouse) and drifting nebulae
- Filterable project "mission log" with detail modal
- Mission control: ask about any project and get a quote from its docs, with a link to the source
- Command palette (`Ctrl/⌘ + K`), custom cursor, magnetic buttons, card tilt; type a question in the palette to ask mission control
- Fully responsive, keyboard accessible, respects `prefers-reduced-motion`

## Mission control

A search engine, not an AI model: it runs in the visitor's browser, sends nothing anywhere and costs nothing to host. It searches three things, all public:

- the mission files in `script.js` (the same data the project pop-ups show),
- the README of each public project, fetched from GitHub,
- a few notes in `content/notes.json`: bio, education, skills, contact, and the two private projects (their code is never read).

It ranks passages with BM25, quotes the best one with its best-matching sentence highlighted, and links the source. When nothing matches well enough, it says so instead of guessing. The knowledge base (`assets/chat/kb.js`) loads the first time someone opens the chat, not with the page.

**How well it works.** 40 development questions are all answered from the right project, and 10 off-topic questions are all declined. A held-out set of 20 questions, written before any tuning and run once, scored 16 of 20, with 4 of 4 off-topic questions declined; the four misses were fixed afterwards, so that set is no longer blind.

**Updating it.** After changing a mission file in `script.js`, a note in `content/notes.json` or a project README, rebuild the knowledge base and run the tests (Node 22.12 or newer):

```bash
npm run kb     # fetches the public READMEs and writes assets/chat/kb.js
npm test       # accuracy, refusals, links, and private projects staying private
```

A new project needs three things: its entry in `projects` in `script.js`, its card in `index.html`, and its aliases (and README, if public) in `content/sources.json`. The tests fail if one is missing.

## Run
Open `index.html` in a browser. No build step required — plain HTML, CSS and JavaScript. Mission control works from the file too.

## Deploy
Works as-is on GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.
