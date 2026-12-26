/* =========================================================
   MISSION TELEMETRY
   Live status for each project card, read from the public
   GitHub API: the latest run of the workflow named in the
   project's `gh` field (script.js), and when the repository
   was last pushed. One list request plus one per workflow,
   cached for 15 minutes, so a visitor stays far below
   GitHub's limit of 60 unauthenticated requests an hour.
   When GitHub can't be reached the cards keep their static
   text. Pure helpers are exported for the Node tests.
========================================================= */

(function (root) {
  "use strict";

  const OWNER = "vrdarhmn";
  const API = "https://api.github.com";
  const CACHE_KEY = "wr-telemetry-v2";
  const TTL = 15 * 60 * 1000;

  const rtf = typeof Intl !== "undefined" && Intl.RelativeTimeFormat
    ? new Intl.RelativeTimeFormat("en", { numeric: "auto" })
    : null;

  // "3 hours ago", "yesterday", "just now"
  function ago(iso, now = Date.now()) {
    const t = Date.parse(iso);
    if (Number.isNaN(t) || !rtf) return "";
    const s = (t - now) / 1000;
    const a = Math.abs(s);
    if (a < 45) return "just now";
    if (a < 3600) return rtf.format(Math.round(s / 60), "minute");
    if (a < 86400) return rtf.format(Math.round(s / 3600), "hour");
    if (a < 86400 * 30) return rtf.format(Math.round(s / 86400), "day");
    if (a < 86400 * 365) return rtf.format(Math.round(s / (86400 * 30)), "month");
    return rtf.format(Math.round(s / (86400 * 365)), "year");
  }

  // A workflow run from the API, reduced to one word
  function runState(run) {
    if (!run) return "unknown";
    if (run.status !== "completed") return "running";
    if (run.conclusion === "success") return "passing";
    if (["failure", "timed_out", "startup_failure"].includes(run.conclusion)) return "failing";
    return "unknown"; // cancelled, skipped, neutral: says nothing about the code
  }

  // What one card shows: { state, lead, href, rest }, or null when there is nothing to say
  function describe(gh, repo, run, now = Date.now()) {
    if (!gh) return null;
    const pushed = repo && repo.pushed ? ago(repo.pushed, now) : "";
    const state = runState(run);
    if (gh.workflow && state !== "unknown") {
      const when = ago(run.at, now);
      if (gh.label === "CI") {
        const word = { passing: "CI passing", failing: "CI failing", running: "CI running" }[state];
        return { state, lead: word, href: run.url, rest: pushed ? `pushed ${pushed}` : "" };
      }
      const verb = { passing: `ran ${when}`, failing: `failed ${when}`, running: "running now" }[state];
      return { state, lead: `${gh.label} ${verb}`, href: run.url, rest: "" };
    }
    if (pushed) return { state: "idle", lead: `Pushed ${pushed}`, href: "", rest: "" };
    return null;
  }

  // The most recent push across the given repositories
  function latestPush(repos) {
    let best = "";
    for (const r of Object.values(repos || {})) if (r.pushed && r.pushed > best) best = r.pushed;
    return best;
  }

  /* ---------- browser only below ---------- */

  function readCache() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY)); } catch { return null; }
  }
  function writeCache(value) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(value)); } catch { /* private mode, full storage */ }
  }

  // only ever link to GitHub itself, whatever the answer says
  const onGitHub = (url) => (/^https:\/\/github\.com\//.test(url) ? url : "");

  async function getJSON(url) {
    const res = await fetch(url, { headers: { Accept: "application/vnd.github+json" }, signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined });
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    return res.json();
  }

  async function load(projects) {
    const cached = readCache();
    if (cached && Date.now() - cached.t < TTL) return cached.data;
    try {
      const list = await getJSON(`${API}/users/${OWNER}/repos?per_page=100&sort=pushed`);
      const repos = {};
      for (const r of list) repos[r.name.toLowerCase()] = { pushed: r.pushed_at, name: r.name, url: onGitHub(r.html_url), fork: r.fork };
      // start from the last known runs, so one refused call doesn't wipe a good status
      const runs = { ...(cached && cached.data && cached.data.runs) };
      const withWorkflow = Object.values(projects).filter((p) => p.gh && p.gh.workflow);
      await Promise.all(withWorkflow.map(async ({ gh }) => {
        try {
          const d = await getJSON(`${API}/repos/${OWNER}/${gh.repo}/actions/workflows/${gh.workflow}/runs?branch=main&per_page=1&exclude_pull_requests=true`);
          const run = d.workflow_runs && d.workflow_runs[0];
          if (run) runs[gh.repo.toLowerCase()] = { status: run.status, conclusion: run.conclusion, at: run.updated_at, url: onGitHub(run.html_url) };
        } catch { /* one workflow failing to load leaves that card on its push time */ }
      }));
      const data = { repos, runs };
      writeCache({ t: Date.now(), data });
      return data;
    } catch {
      return cached ? cached.data : null; // stale beats nothing
    }
  }

  function render(projects, data) {
    const now = Date.now();
    document.querySelectorAll("[data-telemetry]").forEach((el) => {
      const p = projects[el.dataset.telemetry];
      if (!p || !p.gh) return;
      const key = p.gh.repo.toLowerCase();
      const info = describe(p.gh, data.repos[key], data.runs[key], now);
      if (!info) return;
      el.dataset.state = info.state;
      el.replaceChildren();
      const dot = document.createElement("span");
      dot.className = "tm-dot";
      dot.setAttribute("aria-hidden", "true");
      el.append(dot);
      if (info.href) {
        const a = document.createElement("a");
        a.href = info.href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = info.lead;
        a.title = "Open this run on GitHub";
        el.append(a);
      } else {
        el.append(info.lead);
      }
      if (info.rest) {
        const rest = document.createElement("span");
        rest.className = "tm-rest";
        rest.textContent = info.rest;
        el.append(rest);
      }
    });

    const last = latestPush(data.repos);
    const value = document.querySelector("[data-last-push]");
    const label = document.querySelector("[data-last-push-label]");
    if (last && value && label) {
      label.textContent = "Last push";
      value.textContent = ago(last, now);
    }
  }

  function start() {
    const projects = typeof root.__missionProjects === "object" ? root.__missionProjects : null;
    if (!projects || typeof fetch !== "function") return;
    let data = null;
    const run = () => load(projects).then((d) => {
      // Share the data (or the failure) with the rest of the page, such as the flight deck
      api.data = d || api.data || null;
      if (typeof CustomEvent === "function") root.dispatchEvent(new CustomEvent("telemetry:data", { detail: api.data }));
      if (!d) return;
      data = d;
      render(projects, data);
    });
    // Keep "3 minutes ago" honest while the page stays open; refetch once the cache expires
    setInterval(() => { if (data) render(projects, data); }, 60 * 1000);
    setInterval(run, TTL + 5000);
    if ("requestIdleCallback" in root) root.requestIdleCallback(run, { timeout: 2500 });
    else setTimeout(run, 400);
  }

  const api = { ago, runState, describe, latestPush };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else {
    root.MissionTelemetry = api;
    if (typeof document !== "undefined") start();
  }
})(typeof window !== "undefined" ? window : globalThis);
