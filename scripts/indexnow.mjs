#!/usr/bin/env node
// Tells IndexNow (Bing, Yandex, …) which appropos.ai URLs a production deploy added or
// changed. Run by .github/workflows/indexnow.yml on every push to master; runnable
// locally too: `node scripts/indexnow.mjs --dry-run`.
//
// 1. Snapshot the live sitemap and check whether the key file is live yet.
// 2. Wait for this commit's "Cloudflare Pages" check run to finish (needs GITHUB_TOKEN,
//    GITHUB_REPOSITORY, GITHUB_SHA; skipped when they are missing, e.g. locally).
// 3. Re-fetch the sitemap and diff <loc>/<lastmod> against the snapshot (removed URLs count).
// 4. POST the new, changed or removed URLs to IndexNow.
//
// Every sitemap URL is submitted instead when the key file was not live before the deploy
// (the first deploy under a key), on a manual workflow_dispatch, or with --all.
// Best effort: problems are logged as warnings and the script always exits 0. Nothing
// depends on it, and a red X on a master commit would read like a failed deploy.
//
// Flags: --dry-run (print what would be sent, POST nothing), --all (submit every URL),
//        --no-wait (don't wait for the deploy check run).

import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SITE = "https://appropos.ai";
const HOST = new URL(SITE).host;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const CHECK_NAME = "Cloudflare Pages";
const WAIT_CAP_MS = 15 * 60_000;
// Pages reports its check run within seconds of a push; none after this long means it
// won't come (build skipped, app disconnected, check renamed).
const NOT_REPORTED_CAP_MS = 5 * 60_000;
const POLL_MS = 20_000;

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const noWait = args.has("--no-wait");
const { GITHUB_TOKEN, GITHUB_REPOSITORY, GITHUB_SHA, GITHUB_EVENT_NAME, BEFORE_SHA } = process.env;
const forceAll = args.has("--all") || GITHUB_EVENT_NAME === "workflow_dispatch";

const log = (msg) => console.log(`indexnow: ${msg}`);
// A workflow command is one line: escape %, CR and LF so a multi-line message (a stack)
// stays in the annotation.
const escapeCommand = (msg) =>
  String(msg).replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
const warn = (msg) => console.log(`::warning title=IndexNow::${escapeCommand(msg)}`);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The key is the name of the one 32-hex .txt file in public/ (its contents are the key too).
function readKey() {
  const publicDir = fileURLToPath(new URL("../public/", import.meta.url));
  const keys = readdirSync(publicDir)
    .map((name) => /^([0-9a-f]{32})\.txt$/.exec(name)?.[1])
    .filter(Boolean);
  if (keys.length !== 1) throw new Error(`expected one public/<32-hex key>.txt, found ${keys.length}`);
  return keys[0];
}

async function get(url) {
  const busted = `${url}${url.includes("?") ? "&" : "?"}indexnow=${Date.now()}`;
  return fetch(busted, { headers: { "cache-control": "no-cache" }, redirect: "follow" });
}

// Map of <loc> → <lastmod> ("" when a URL has none).
async function fetchSitemap() {
  const res = await get(`${SITE}/sitemap.xml`);
  if (!res.ok) throw new Error(`sitemap.xml answered ${res.status}`);
  const xml = await res.text();
  const urls = new Map();
  for (const [, block] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = /<loc>\s*([^<]+?)\s*<\/loc>/.exec(block)?.[1];
    if (!loc) continue;
    urls.set(decodeXml(loc), /<lastmod>\s*([^<]+?)\s*<\/lastmod>/.exec(block)?.[1] ?? "");
  }
  return urls;
}

function decodeXml(s) {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

async function keyIsLive(key) {
  try {
    const res = await get(`${SITE}/${key}.txt`);
    return res.ok && (await res.text()).trim() === key;
  } catch {
    return false;
  }
}

async function github(path) {
  const res = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}${path}`, {
    headers: {
      authorization: `Bearer ${GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
    },
  });
  if (!res.ok) throw new Error(`GitHub ${path} answered ${res.status}`);
  return res.json();
}

async function deployCheck() {
  const q = `/commits/${GITHUB_SHA}/check-runs?check_name=${encodeURIComponent(CHECK_NAME)}`;
  const runs = (await github(q)).check_runs ?? [];
  // Newest first: a re-run of the deploy adds a new check run.
  runs.sort((a, b) => String(b.started_at).localeCompare(String(a.started_at)));
  return runs[0];
}

// Resolves to "success", another check conclusion, "not reported" or "timeout".
async function waitForDeploy() {
  const start = Date.now();
  let seen = false;
  while (Date.now() < start + WAIT_CAP_MS) {
    try {
      const run = await deployCheck();
      seen ||= Boolean(run);
      if (run?.status === "completed") return run.conclusion ?? "unknown";
      if (!seen && Date.now() >= start + NOT_REPORTED_CAP_MS) return "not reported";
      log(`"${CHECK_NAME}" is ${run ? run.status : "not reported yet"}; waiting`);
    } catch (err) {
      log(`could not read the deploy check run (${err.message}); waiting`);
    }
    await sleep(POLL_MS);
  }
  return "timeout";
}

// The previous master commit's date, for the race where the deploy finished before the
// snapshot was taken (the snapshot is then already the new sitemap).
async function beforeDate() {
  if (!BEFORE_SHA || /^0+$/.test(BEFORE_SHA)) return undefined;
  try {
    return new Date((await github(`/commits/${BEFORE_SHA}`)).commit.committer.date);
  } catch (err) {
    log(`could not read the previous commit's date (${err.message})`);
    return undefined;
  }
}

async function submit(key, urlList) {
  const body = { host: HOST, key, keyLocation: `${SITE}/${key}.txt`, urlList };
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });
  const text = (await res.text()).trim();
  if (res.status === 200 || res.status === 202) {
    log(`IndexNow answered ${res.status} for ${urlList.length} URL(s)`);
  } else {
    warn(`IndexNow answered ${res.status}${text ? `: ${text.slice(0, 300)}` : ""}`);
  }
}

async function main() {
  const key = readKey();
  const canWait = !noWait && GITHUB_TOKEN && GITHUB_REPOSITORY && GITHUB_SHA;

  // 1. Snapshot before the deploy goes live.
  const keyWasLive = await keyIsLive(key);
  let before;
  try {
    before = await fetchSitemap();
  } catch (err) {
    log(`no sitemap snapshot (${err.message}); every URL will be submitted`);
  }
  let snapshotIsStale = false;
  if (canWait) {
    try {
      snapshotIsStale = (await deployCheck())?.status === "completed";
    } catch {
      // The wait below reports API problems.
    }
  }
  log(`key file ${keyWasLive ? "is" : "is not yet"} live; snapshot has ${before?.size ?? 0} URL(s)`);

  // 2. Wait for the deploy.
  if (canWait) {
    const conclusion = await waitForDeploy();
    if (conclusion === "not reported") {
      warn(
        `no "${CHECK_NAME}" check run was reported for ${GITHUB_SHA} within 5 minutes ` +
          "(build skipped, Cloudflare app disconnected or check renamed?); diffing the sitemap anyway",
      );
    } else if (conclusion === "timeout") {
      warn(`"${CHECK_NAME}" did not finish within 15 minutes; diffing the sitemap anyway`);
    } else if (conclusion !== "success") {
      log(`"${CHECK_NAME}" concluded "${conclusion}": nothing was deployed, nothing to submit`);
      return;
    } else {
      log(`"${CHECK_NAME}" succeeded`);
    }
  } else {
    log("not waiting for a deploy (no GitHub context or --no-wait)");
  }

  // 3. Diff.
  const after = await fetchSitemap();
  let urls;
  let reason;
  if (forceAll) {
    [urls, reason] = [[...after.keys()], "manual run: every sitemap URL"];
  } else if (!keyWasLive) {
    [urls, reason] = [[...after.keys()], "first deploy under this key: every sitemap URL"];
  } else if (!before) {
    [urls, reason] = [[...after.keys()], "no snapshot: every sitemap URL"];
  } else {
    urls = [...after].filter(([loc, lastmod]) => before.get(loc) !== lastmod).map(([loc]) => loc);
    // IndexNow wants removed URLs too (a post back to draft, an emptied hub): the engine
    // recrawls them and drops the 404 or noindex page.
    urls.push(...[...before.keys()].filter((loc) => !after.has(loc)));
    reason = "new, changed or removed in the sitemap";
    const since = snapshotIsStale ? await beforeDate() : undefined;
    if (since) {
      // The snapshot was taken after the deploy, so the diff can miss this push's
      // changes. Add every URL whose lastmod is newer than the previous commit.
      const recent = [...after]
        .filter(([, lastmod]) => lastmod && new Date(lastmod) > since)
        .map(([loc]) => loc);
      urls = [...new Set([...urls, ...recent])];
      reason += ` (deploy finished before the snapshot; plus lastmod after ${since.toISOString()})`;
    }
  }
  log(`${urls.length} URL(s) to submit — ${reason}`);
  for (const url of urls) log(`  ${url}`);
  if (urls.length === 0) return;

  // 4. Submit. IndexNow fetches the key file to verify, so it must be live now.
  const keyIsLiveNow = await keyIsLive(key);
  if (dryRun) {
    log(`--dry-run: nothing sent (key file ${keyIsLiveNow ? "is" : "is not"} live)`);
    return;
  }
  if (!keyIsLiveNow) {
    warn(`${SITE}/${key}.txt is not live; IndexNow would reject the ping, so nothing was sent`);
    return;
  }
  // IndexNow takes up to 10,000 URLs per request.
  for (let i = 0; i < urls.length; i += 10_000) await submit(key, urls.slice(i, i + 10_000));
}

main().catch((err) => warn(err?.stack || String(err)));
