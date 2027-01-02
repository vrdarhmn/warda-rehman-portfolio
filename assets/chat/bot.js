/* =========================================================
   MISSION CONTROL: the search engine behind the chat
   ---------------------------------------------------------
   BM25 search over the passages in assets/chat/kb.js (project
   READMEs, the mission files in script.js and a few notes),
   then the best sentence of the best passage, quoted with its
   source. No model and no network calls. It never writes an
   answer of its own: every answer is a quote from the docs or
   a plain "not found".

   A plain script, so the page works from file:// too. In the
   browser it defines window.MissionBot; in Node (the tests)
   it is a CommonJS module.
========================================================= */

(function (root) {
  "use strict";

  const STOP = new Set(
    `a about above after again all also am an and any are as at be because been before being below between both
    but by can could did do does doing done each few for from further had has have having he her here hers herself him
    himself his how i if in into is it its itself just me more most my myself no nor not now of off on once only or
    other our ours out over own same she should so some such than that the their theirs them themselves then there
    these they this those through to too under until up very was we were what when where which while who whom why
    will with would you your yours yourself tell show explain please much many get got use used using one way thing
    things kind does doesn did didn don isn aren wasn there's what's it's i'm let lets let's
    today tonight tomorrow now currently right warda warda's syeda rehman project projects mission missions method methods approach go goes going
    s t d ll m re ve`.split(/\s+/),
  );

  // Question words that should also find the words the docs use.
  const EXPAND = {
    rag: ["retrieval", "grounded", "citation", "rag"],
    injection: ["hostile", "steer", "injection"],
    inject: ["hostile", "steer", "injection"],
    secret: ["redact", "token", "secret"],
    redact: ["token", "secret", "password"],
    password: ["redact", "secret"],
    credential: ["redact", "secret", "credential"],
    language: ["english", "urdu", "roman"],
    speak: ["english", "urdu", "roman"],
    urdu: ["urdu", "roman"],
    cost: ["cost", "spend", "cap", "money"],
    expensive: ["cost", "spend"],
    money: ["cost", "spend", "money"],
    hallucinate: ["refuse", "guess", "cover"],
    hallucination: ["refuse", "guess", "cover"],
    guess: ["refuse", "guess", "cover"],
    evaluate: ["eval", "evaluation", "golden"],
    evaluation: ["eval", "golden", "gate"],
    eval: ["eval", "golden", "gate"],
    measure: ["eval", "measured", "accuracy"],
    accurate: ["accuracy", "error", "rmse", "mae", "eval"],
    mcp: ["mcp", "protocol"],
    sandbox: ["sandbox", "network"],
    refund: ["return"],
    demo: ["demo", "live", "try"],
    flaky: ["flaky", "flakiness", "rerun"],
    ci: ["ci", "build", "workflow"],
    review: ["review", "reviewer"],
    cite: ["citation", "cite", "source"],
    spreadsheet: ["spreadsheet", "sheet", "excel"],
    pollution: ["aqi", "pollutant", "air"],
    smog: ["aqi", "pollutant", "smog"],
    forecast: ["forecast", "predict", "prediction"],
    predict: ["forecast", "prediction"],
    explain: ["shap", "explainability"],
    flight: ["flight", "fare"],
    ticket: ["fare", "flight"],
    cheap: ["fare", "price", "alert", "cheaper"],
    alert: ["alert", "email"],
    voice: ["voice", "speech"],
    speech: ["speech", "voice", "tts"],
    study: ["education", "university", "degree"],
    university: ["education", "university"],
    degree: ["education", "university", "degree"],
    certificate: ["certification", "piaic"],
    skill: ["skill", "toolkit"],
    internship: ["internship", "10pearls"],
    intern: ["internship", "10pearls"],
    ahead: ["day", "horizon", "hourly"],
    talk: ["chat", "person", "human"],
    person: ["person", "human", "agent", "team"],
    human: ["human", "person", "agent", "team"],
  };

  /** Light suffix stripping, applied the same way to questions and documents. */
  function stem(word) {
    if (word.length <= 3) return word;
    if (word.endsWith("ies") && word.length > 4) return `${word.slice(0, -3)}y`;
    // "accuracy" and "accurate", "privacy" and "private".
    if (word.endsWith("acy") && word.length > 5) return `${word.slice(0, -3)}at`;
    if (word.endsWith("sses")) return word.slice(0, -2);
    if (/(ches|shes|xes|zes)$/.test(word)) return word.slice(0, -2);
    if (word.endsWith("s") && !word.endsWith("ss") && !word.endsWith("us")) word = word.slice(0, -1);
    if (word.endsWith("ing") && word.length > 5) word = word.slice(0, -3);
    else if (word.endsWith("ed") && word.length > 4) word = word.slice(0, -2);
    // "evaluate", "evaluated" and "evaluating" all become "evaluat".
    if (word.endsWith("e") && word.length >= 4) word = word.slice(0, -1);
    return word;
  }

  const EXPANSIONS = new Map();

  function words(text) {
    return text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .split(/[^\p{L}\p{N}]+/u)
      .filter(Boolean);
  }

  function tokens(text) {
    return words(text)
      .filter((w) => !STOP.has(w))
      .map(stem);
  }

  function normalise(text) {
    return ` ${words(text).join(" ")} `;
  }

  function sentences(text) {
    // Each line is a paragraph, list item or table row. Within a line, a full
    // stop after "Rs", "e.g." and the like doesn't end a sentence.
    return text
      .split("\n")
      .flatMap((line) => line.split(/(?<=[.!?])(?<!\b(?:Rs|e\.g|i\.e|vs|etc|No|Dr|Mr|Mrs|Ms|St)\.)\s+(?=["“(\p{Lu}\p{N}])/u))
      .filter((s) => s.trim());
  }

  const INTENTS = [
    { kind: "greeting", test: /^\s*(hi|hello|hey|hiya|salam|salaam|assalam(u| o)? ?alaikum|aoa|good (morning|afternoon|evening))\b[\s!.,?]*\w{0,12}[\s!.?]*$/i },
    { kind: "thanks", test: /^\s*(thanks|thank you|thx|shukriya|jazakallah)\b/i },
    { kind: "list", test: /\b(what|which|list|show)\b.*\b(projects?|repos|repositories|missions?)\b(?!.*\b(use|uses|using|with|for)\b)|\bwhat (have|has|did) (you|she|warda) (built|made|build|make|worked on|work on)\s*\??\s*$|^\s*(projects?|missions?|portfolio)\s*\??\s*$/i },
    { kind: "note", id: "note:experience", test: /\b((your|warda'?s|her) (work |job |professional )?(experience|jobs?|career|work history)|(what|how much) (work |professional )?experience|where (does|did|has) (warda|she|you) work(ed)?|current(ly)? (job|role|work)|doublespeed|10 ?pearls)\b(?!.*\b(with|in) \w)/i },
    { kind: "note", id: "note:about", test: /\bwhere (is|are|does|do) (warda|she|you) (live|located|based|from)\b|\bwhere (is|are) (warda|she|you)\s*\??\s*$/i },
    { kind: "note", id: "note:contact", test: /\b(r[eé]sum[eé]|cv)\b/i },
    { kind: "note", id: "note:contact", test: /\b(contact|(your|warda'?s|her) e-?mail|e-?mail (address|you|warda|her)|hire|hiring|reach (you|her|warda)|get in touch|linkedin|available for|open to (work|opportunities|jobs?|offers?|roles?|internships?)|job offers?|looking for (a )?(job|work|role|internship))\b|\bwhere\b.*\b(code|github|repos?|repositories)\b/i },
    { kind: "note", id: "note:site", test: /\b(how (does|do|did) (this|you|the) ?(bot|assistant|chat|chatbot|site|search|page|mission control)? (work|answer)|are you (an? )?(ai|bot|llm|gpt|chatgpt|claude|human|real|model)|what are you|is this (an? )?(ai|llm|chatgpt|gpt|model))\b/i },
    { kind: "note", id: "note:skills", test: /\b(what|which) (skills|technologies|tools|tech stack|stack)\b(?!.*\bsheet).*\b(you|warda|she)\b|\b(your|warda'?s|her) (skills|skill set|skillset|tech stack|stack|technologies|tools)\b/i },
    { kind: "note", id: "note:about", test: /\b(who (are|is) (you|warda|syeda|she)|about (yourself|warda|her)|tell me about (you|warda|her)|(your|her|warda'?s) (background|bio))\b|^\s*(syeda )?warda( rehman)?\s*\??\s*$/i },
  ];

  // Personal things the notes deliberately don't answer: better a plain no than a quote about something else.
  const PRIVATE = /\b(salary|pay|ctc|compensation|how old|age|birthday|phone|whats ?app|mobile number|notice period|c?gpa|convocation|start date|when can (you|she|warda) (start|join)|married|religion|visa|relocat\w*|years of experience|(languages?|urdu|english) (does|do|can) (warda|she|you) speak|(does|do|can) (warda|she|you) speak)\b/i;
  // "When was the 10Pearls internship?" asks for dates, even though 10Pearls also names a project.
  const JOB_DATES = /\b(when|how long|what (dates?|year|month)|which (year|month))\b.*\b(intern(ship|ed)?|10 ?pearls|double ?speed)\b/i;
  // "Does Warda know Kubernetes?", "Did you work at Google?": only the notes about Warda can say.
  const SUBJECT = "(?:warda|she|you)";
  const KNOWS = new RegExp(`\\b(?:does|do|can|has|have|is|are) ${SUBJECT} (?:know|use|code in|program in|write|familiar with|good at|experienced? (?:with|in)|worked with|used|any experience (?:with|in)|have (?:any )?experience (?:with|in))\\s+(.+)`, "i");
  const WORKED = new RegExp(`\\b(?:did|does|has|have|do) ${SUBJECT} (?:ever )?(?:work|worked|intern|interned) (?:at|for|with)\\s+(.+)`, "i");
  const USING = /\b(?:which|what) (?:projects?|missions?|repos?) (?:use|uses|using|are built with|is built with|run on)\s+(.+)/i;
  // Urdu script, or Roman Urdu words that aren't English ones
  const URDU = /[\u0600-\u06ff]|\b(kya|kaise|kaisay|kaun|kahan|kyun|hai|hain|mujhe|batao|bataen|karun|karna|karti|karta|raabta|rabta|aap|apka|apki)\b/i;

  function createBot(kb, { minScore = 2.2, minCoverage = 0.4 } = {}) {
    if (EXPANSIONS.size === 0) for (const [word, extras] of Object.entries(EXPAND)) EXPANSIONS.set(stem(word), extras);

    const docs = kb.docs.map((doc) => {
      const counts = new Map();
      const add = (list, weight) => {
        for (const t of list) counts.set(t, (counts.get(t) ?? 0) + weight);
      };
      add(tokens(doc.text), 1);
      add(tokens(doc.title), 2);
      add(tokens((doc.keywords ?? []).join(" ")), 2);
      let length = 0;
      for (const n of counts.values()) length += n;
      return { ...doc, counts, length };
    });
    const N = docs.length;
    const avgLength = docs.reduce((sum, d) => sum + d.length, 0) / N;
    const df = new Map();
    for (const d of docs) for (const t of d.counts.keys()) df.set(t, (df.get(t) ?? 0) + 1);
    const idf = (t) => Math.log(1 + (N - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5));
    const byId = new Map(docs.map((d) => [d.id, d]));

    const aliases = [];
    for (const [name, project] of Object.entries(kb.projects)) {
      for (const alias of project.aliases ?? []) aliases.push([normalise(alias), name]);
    }
    aliases.sort((a, b) => b[0].length - a[0].length);

    function detectProject(question) {
      const q = normalise(question);
      for (const [alias, name] of aliases) if (q.includes(alias)) return { name, alias };
      return null;
    }

    // Each word of the question, plus the doc words it stands for at half
    // weight. `related` remembers which extra words came from which question word.
    function queryTerms(question) {
      const terms = new Map();
      const related = new Map();
      for (const t of tokens(question)) terms.set(t, 1);
      for (const w of words(question)) {
        if (STOP.has(w)) continue;
        const extras = (EXPANSIONS.get(stem(w)) ?? []).map(stem);
        related.set(stem(w), extras);
        for (const t of extras) if (!terms.has(t)) terms.set(t, 0.5);
      }
      terms.related = related;
      return terms;
    }

    // How much of the question a passage covers, weighting rare words higher.
    // A question word counts as covered if the passage has it or one of its extras.
    function coverage(doc, terms, asked) {
      let total = 0;
      let matched = 0;
      for (const t of asked) {
        const extras = (terms.related?.get(t) ?? []).filter((x) => df.has(x));
        const weight = df.has(t) ? idf(t) : extras.length ? Math.max(...extras.map(idf)) : Math.log(1 + N);
        total += weight;
        if (doc.counts.has(t) || extras.some((x) => doc.counts.has(x))) matched += weight;
      }
      return total ? matched / total : 0;
    }

    function bm25(doc, terms) {
      const k1 = 1.2;
      const b = 0.75;
      let score = 0;
      for (const [t, weight] of terms) {
        const tf = doc.counts.get(t);
        if (!tf) continue;
        score += weight * idf(t) * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * doc.length) / avgLength)));
      }
      return score;
    }

    function quote(doc, terms) {
      const parts = sentences(doc.text);
      const scores = parts.map((s) => {
        const seen = new Set(tokens(s));
        let score = 0;
        for (const [t, weight] of terms) if (seen.has(t)) score += weight * idf(t);
        return score;
      });
      let best = 0;
      for (let i = 1; i < parts.length; i++) if (scores[i] > scores[best]) best = i;
      let from = best;
      let to = best;
      const size = () => parts.slice(from, to + 1).join(" ").length;
      // A sentence ending in ":" introduces what follows, so keep the next one.
      while (to + 1 < parts.length && (parts[to].endsWith(":") || size() + parts[to + 1].length < 320)) to++;
      while (from > 0 && size() + parts[from - 1].length < 260) from--;
      return parts.slice(from, to + 1).map((text, i) => ({ text, mark: from + i === best }));
    }

    function describe(doc) {
      const project = kb.projects[doc.project] ?? {};
      return { id: doc.id, project: doc.project, label: project.label ?? doc.project, title: doc.title, url: doc.url, kind: doc.kind ?? "readme" };
    }

    function answer(doc, terms, related = []) {
      return { kind: "answer", source: describe(doc), quote: quote(doc, terms), related: related.map(describe) };
    }

    function listProjects() {
      return {
        kind: "list",
        projects: Object.entries(kb.projects)
          .filter(([, p]) => p.mission)
          .map(([name, p]) => ({ name, label: p.label, public: p.public, live: p.live ?? null })),
      };
    }

    function ask(question) {
      const q = String(question ?? "").slice(0, 300).trim();
      if (!q) return { kind: "empty" };

      const named = detectProject(q);
      if (URDU.test(q)) return { kind: "urdu" };
      const worked = q.match(WORKED);
      if (!named || worked) {
        if (PRIVATE.test(q)) return { kind: "personal" };
        const about = (id, what) => {
          const doc = byId.get(id), want = tokens(what);
          return doc && want.length && want.every((t) => doc.counts.has(t)) ? answer(doc, queryTerms(what)) : { kind: "personal" };
        };
        const knows = q.match(KNOWS), using = q.match(USING);
        if (knows) return about("note:skills", knows[1]);
        if (worked) return about("note:experience", worked[1]);
        if (using) {
          const want = tokens(using[1]);
          const hits = want.length ? docs.filter((d) => d.kind === "mission" && want.every((t) => d.counts.has(t))).map((d) => d.project) : [];
          if (hits.length === 1) return answer(docs.find((d) => d.kind === "mission" && d.project === hits[0]), queryTerms(using[1]));
          if (hits.length > 1) return { ...listProjects(), projects: listProjects().projects.filter((p) => hits.includes(p.name)), about: using[1].replace(/[?.!\s]+$/, "") };
        }
      }
      if (JOB_DATES.test(q) && byId.has("note:experience")) return answer(byId.get("note:experience"), queryTerms(q));
      for (const intent of INTENTS) {
        if (!intent.test.test(q)) continue;
        // "What was your final-year project?" names one project: answer about it, don't list all of them
        if (intent.kind === "list") { if (named) continue; return listProjects(); }
        if (intent.kind !== "note") return { kind: intent.kind };
        // "Will FlyCompare email me?" is about FlyCompare, not about contacting Warda.
        if (named) continue;
        const doc = byId.get(intent.id);
        if (doc) return answer(doc, queryTerms(q));
      }

      const terms = queryTerms(q);
      const detected = detectProject(q);
      const project = detected?.name ?? null;
      // The project's own name picks the project; it shouldn't also pull every
      // passage that repeats the name ahead of the one that answers the question.
      if (detected) for (const t of tokens(detected.alias)) terms.delete(t);
      const asked = [...terms].filter(([, w]) => w === 1).map(([t]) => t);
      if (asked.length === 0) {
        const overview = project && (docs.find((d) => d.project === project && d.kind === "mission") ?? docs.find((d) => d.project === project));
        return overview ? answer(overview, terms) : { kind: "none", project };
      }

      let ranked = docs
        .map((doc) => ({ doc, score: bm25(doc, terms) }))
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score);
      // A question that names a project is answered from that project or not at
      // all: a quote about a different project would read as a wrong answer.
      if (project) ranked = ranked.filter((r) => r.doc.project === project);

      // Among the ten best, prefer a passage that covers more of the question:
      // synonyms can lift a passage that matches only one side of it.
      const head = ranked.slice(0, 10).map((r) => {
        const covers = coverage(r.doc, terms, asked);
        return { ...r, covers, rank: r.score * (0.4 + 0.6 * covers) };
      });
      head.sort((a, b) => b.rank - a.rank);
      ranked = [...head, ...ranked.slice(10)];

      const top = ranked[0];
      const covered = top ? top.covers : 0;
      // Naming a project already narrows the search, so a weaker match is enough.
      const floor = project && top?.doc.project === project ? minScore / 2 : minScore;
      if (!top || top.score < floor || covered < minCoverage) return { kind: "none", project };

      const seen = new Set([`${top.doc.project}|${top.doc.title}`]);
      const related = [];
      for (const r of ranked.slice(1)) {
        if (related.length === 2 || r.score < top.score * 0.45) break;
        const key = `${r.doc.project}|${r.doc.title}`;
        if (seen.has(key)) continue;
        seen.add(key);
        related.push(r.doc);
      }
      return { ...answer(top.doc, terms, related), score: top.score, coverage: covered };
    }

    return { ask, size: N };
  }

  // Questions worth asking after an answer, by project. tests/bot.test.mjs asks every one of them.
  const FOLLOW_UPS = {
    pearlsaqi: ["How accurate is the AQI forecast?", "Which cities does PEARLSAQI cover?", "How often is the AQI model retrained?"],
    flycompare: ["How was the FlyCompare fare model trained?", "Where do FlyCompare fares come from?", "How do price alerts work in FlyCompare?"],
    "zen-ai-assistant": ["Which AI model does Zen use?", "Can Zen read my screen?", "Does Zen work offline?"],
    "reflekt-ai": ["How does Reflekt AI analyse skin?", "Does Reflekt AI work with gestures?", "How does Reflekt AI count reps?"],
    "pr-triage-agent": ["How does pr-triage-agent handle prompt injection?", "How does pr-triage-agent sandbox tests?", "How does pr-triage-agent score risk?"],
    "ci-doctor-mcp": ["How does ci-doctor-mcp find flaky tests?", "Is ci-doctor-mcp safe with untrusted logs?"],
    "grounded-qa": ["When does grounded-qa refuse to answer?", "How does grounded-qa search documents?"],
    "bilingual-support-bot": ["Does the support bot understand Roman Urdu?", "What languages does the support bot speak?"],
    "eval-toolkit": ["When is an LLM judge trusted?", "When does eval-toolkit fail a pull request?"],
    "sheet-skills": ["How did sheet-skills do on its benchmark?", "How does sheet-skills match a bank statement?"],
    shiptrack: ["How does ShipTrack track drivers?", "What happens in ShipTrack when billing is down?"],
    about: ["What is Warda's work experience?", "What skills does Warda have?", "Can I see the resume?"],
  };

  const api = { createBot, stem, words, tokens, sentences, FOLLOW_UPS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.MissionBot = api;
})(typeof window !== "undefined" ? window : globalThis);
