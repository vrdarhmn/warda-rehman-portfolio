/* =========================================================
   MISSION CONTROL: matching a job post
   ---------------------------------------------------------
   Finds the skills a job post names and says, for each one,
   which project or job on this site shows it, or that nothing
   here does. It only knows the skills listed below and only
   looks for their names: no model, no score for the person,
   no network calls. tests/match.test.mjs checks every proof
   against the knowledge base, so a skill can't claim a project
   that never mentions it.

   A plain script: window.JobMatch in the browser, a CommonJS
   module in Node.
========================================================= */

(function (root) {
  "use strict";

  // [name, pattern in a job post, where it is shown, pattern in the docs when it isn't the same]
  // "job" stands for the experience section, "skills" for the skills section.
  const SHOWN = [
    ["Python", /\bpython\b/i, ["pearlsaqi", "grounded-qa", "pr-triage-agent", "zen-ai-assistant"]],
    ["TypeScript", /\btypescript\b/i, ["flycompare", "ci-doctor-mcp"]],
    ["Java", /\bjava\b/i, ["shiptrack", "bank"]],
    ["C++", /\bc\+\+/i, ["vending"]],
    ["SQL", /\bsql\b/i, ["flycompare", "shiptrack"], /sql/i],
    ["React", /\breact(\.?js)?\b(?! native)/i, ["flycompare", "pearlsaqi"]],
    ["Node.js", /\bnode(\.?js)?\b/i, ["ci-doctor-mcp"]],
    ["FastAPI", /\bfast ?api\b/i, ["flycompare", "grounded-qa", "bilingual-support-bot"]],
    ["Flask", /\bflask\b/i, ["pearlsaqi"]],
    ["Spring Boot", /\bspring( ?boot)?\b/i, ["shiptrack"]],
    ["Microservices", /\bmicro-?services?\b/i, ["shiptrack"]],
    ["REST APIs", /\b(rest(ful)?|apis?|back-?end)\b/i, ["flycompare", "shiptrack", "pearlsaqi"], /\bAPI\b/],
    ["PostgreSQL", /\bpostgres(ql)?\b/i, ["flycompare", "grounded-qa"]],
    ["MySQL", /\bmysql\b/i, ["shiptrack"]],
    ["DuckDB", /\bduck ?db\b/i, ["pearlsaqi"]],
    ["Docker", /\b(docker|containers?|containeri[sz]\w+)\b/i, ["shiptrack", "grounded-qa", "pearlsaqi"]],
    ["AWS", /\b(aws|amazon web services)\b/i, ["shiptrack"]],
    ["Git", /\bgit(hub)?\b(?! actions)/i, ["skills"]],
    ["CI/CD", /\b(ci ?\/ ?cd|ci-cd|continuous (integration|delivery|deployment)|github actions)\b/i, ["ci-doctor-mcp", "grounded-qa", "pearlsaqi"], /\bCI\b|GitHub Actions/],
    ["Automated testing", /\b(unit|integration|automated|software)[ -]test(s|ing)?\b|\bpytest\b|\btest automation\b/i, ["grounded-qa", "flycompare", "ci-doctor-mcp"], /\btests?\b/i],
    ["Observability", /\b(observability|open ?telemetry|tracing)\b/i, ["pr-triage-agent"], /OpenTelemetry/],
    ["Machine learning", /\b(machine[ -]learning|ml)\b/i, ["pearlsaqi", "flycompare"], /XGBoost|fare model|machine learning|\bmodel\b/i],
    ["scikit-learn", /\b(scikit-?learn|sklearn)\b/i, ["pearlsaqi"], /scikit/i],
    ["XGBoost", /\b(xgboost|gradient boost\w*)\b/i, ["pearlsaqi"]],
    ["TensorFlow", /\btensor ?flow\b/i, ["pearlsaqi"]],
    ["pandas", /\bpandas\b/i, ["pearlsaqi", "sheet-skills"]],
    ["NumPy", /\bnum ?py\b/i, ["grounded-qa", "pearlsaqi"]],
    ["Forecasting and time series", /\b(forecast\w*|time[ -]series)\b/i, ["pearlsaqi"], /forecast/i],
    ["Explainable models", /\b(shap|explainab\w+|explainable|interpretab\w+)\b/i, ["pearlsaqi"], /SHAP/],
    ["Data pipelines", /\b(data (pipelines?|engineering)|etl|elt)\b/i, ["pearlsaqi"], /pipeline/i],
    ["Model deployment and MLOps", /\b(ml ?ops|model (deployment|serving|monitoring)|deploy\w* (ml |machine learning |ai )?models?)\b/i, ["pearlsaqi"], /registry|retrain/i],
    ["LLMs", /\b(llms?|large language models?|language models?|generative ai|gen ?ai)\b/i, ["grounded-qa", "pr-triage-agent", "eval-toolkit"], /\bLLM|Claude|model\b/],
    ["RAG", /\b(rag|retrieval[ -]augmented( generation)?)\b/i, ["grounded-qa", "petsearch"], /\bRAG\b|retriev/i],
    ["Embeddings and vector search", /\b(embeddings?|vector (search|stores?|databases?|dbs?)|semantic search|pgvector|pinecone)\b/i, ["grounded-qa", "petsearch"], /embedding|vector|Pinecone/i],
    ["AI agents", /\b(ai |llm |autonomous )?agents?\b|\bagentic\b/i, ["pr-triage-agent", "sheet-skills"], /agent/i],
    ["MCP", /\b(mcp|model context protocol)\b/i, ["ci-doctor-mcp"]],
    ["LLM evaluation", /\b(evals?|(llm|model) evaluation|evaluation (frameworks?|pipelines?|sets?))\b/i, ["eval-toolkit", "grounded-qa"], /eval|golden/i],
    ["Prompt engineering", /\bprompt(ing| engineering| design|s)?\b/i, ["skills"], /prompt engineering/i],
    ["Claude", /\b(claude|anthropic)\b/i, ["pr-triage-agent", "grounded-qa", "bilingual-support-bot"]],
    ["OpenAI GPT", /\b(open ?ai|gpt(-?\d[\w.]*)?|chatgpt)\b/i, ["novadesk", "vocamate"], /GPT|OpenAI/],
    ["Gemini", /\bgemini\b/i, ["zen-ai-assistant", "petsearch"]],
    ["LangChain", /\blang ?chain\b/i, ["petsearch"]],
    ["Hugging Face", /\b(hugging ?face|transformers)\b/i, ["bilingual-support-bot", "skills"], /Hugging Face|Transformers/],
    ["NLP", /\b(nlp|natural language( processing)?)\b/i, ["bilingual-support-bot", "skills"], /\bNLP\b|Roman Urdu/],
    ["Chatbots", /\b(chat ?bots?|conversational( ai)?|virtual assistants?)\b/i, ["bilingual-support-bot", "zen-ai-assistant"], /chat|assistant/i],
    ["Speech and voice", /\b(speech|voice|tts|stt|asr)\b/i, ["zen-ai-assistant", "vocamate"], /voice|speech/i],
    ["Computer vision", /\b(computer vision|image (processing|recognition)|object detection|pose estimation)\b/i, ["reflekt-ai"], /MediaPipe|OpenCV/],
    ["OpenCV", /\bopen ?cv\b/i, ["reflekt-ai"]],
    ["MediaPipe", /\bmedia ?pipe\b/i, ["reflekt-ai"]],
    ["Edge devices", /\b(edge (ai|devices?|computing|inference|deployment)|raspberry pi|embedded)\b/i, ["reflekt-ai"], /Raspberry Pi/],
    ["Excel and spreadsheets", /\b(excel|spreadsheets?)\b/i, ["sheet-skills"]],
    ["Dashboards", /\bdashboards?\b/i, ["pearlsaqi"]],
    ["Operations and team coordination", /\b(operations|stakeholder management|process improvement)\b/i, ["job"], /operations/i],
  ];

  // Common asks that nothing on this site shows. Saying so is the point.
  const NOT_SHOWN = [
    ["PyTorch", /\bpy ?torch\b/i], ["Keras", /\bkeras\b/i], ["Fine-tuning", /\bfine[ -]?tun\w+\b/i], ["LlamaIndex", /\bllama ?index\b/i], ["Reinforcement learning", /\breinforcement learning\b/i],
    ["Kubernetes", /\b(kubernetes|k8s)\b/i], ["Azure", /\bazure\b/i], ["Google Cloud", /\b(gcp|google cloud|vertex ai)\b/i], ["Terraform", /\bterraform\b/i], ["Jenkins", /\bjenkins\b/i],
    ["Spark", /\b(apache )?(py)?spark\b/i], ["Hadoop", /\bhadoop\b/i], ["Airflow", /\bairflow\b/i], ["Kafka", /\bkafka\b/i], ["MLflow", /\bml ?flow\b/i], ["SageMaker", /\bsage ?maker\b/i],
    ["Snowflake", /\bsnowflake\b/i], ["Databricks", /\bdatabricks\b/i], ["BigQuery", /\bbig ?query\b/i], ["MongoDB", /\bmongo ?db\b/i], ["Elasticsearch", /\belastic ?search\b/i],
    ["Tableau", /\btableau\b/i], ["Power BI", /\bpower ?bi\b/i], ["GraphQL", /\bgraphql\b/i], ["Django", /\bdjango\b/i], ["Angular", /\bangular\b/i], ["Vue", /\bvue(\.?js)?\b/i],
    ["C#", /\bc#|\.net\b/i], ["Go", /\bgolang\b|(^|[,/(]\s*)Go(?=\s*[,/)])/], ["Rust", /\brust\b/i], ["Scala", /\bscala\b/i], ["Ruby", /\bruby\b/i], ["Kotlin", /\bkotlin\b/i], ["Swift", /\bswift\b/],
    ["R", /(^|[,/(]\s*|\bor |\band )R(?=\s*[,/).]|\s+(or|and)\b|\s+programming)/], ["MATLAB", /\bmatlab\b/i], ["Flutter", /\bflutter\b/i], ["React Native", /\breact native\b/i],
  ];

  const EXAMPLE = "AI Engineer. You will build LLM applications in Python: RAG over company documents, AI agents, and evaluation pipelines that run in CI/CD. You have shipped REST APIs with FastAPI and PostgreSQL, work with Docker, and care about automated testing. Experience with LangChain or MCP is a plus. Kubernetes and Azure are nice to have.";

  function match(post) {
    const text = String(post ?? "").slice(0, 12000);
    return {
      shown: SHOWN.filter(([, asks]) => asks.test(text)).map(([name, , where]) => ({ name, where })),
      missing: NOT_SHOWN.filter(([, asks]) => asks.test(text)).map(([name]) => name),
    };
  }

  const api = { match, SHOWN, NOT_SHOWN, EXAMPLE };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.JobMatch = api;
})(typeof window !== "undefined" ? window : globalThis);
