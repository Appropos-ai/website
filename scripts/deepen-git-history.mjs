#!/usr/bin/env node
// Runs before `next build` (npm "prebuild"). Cloudflare Pages builds from a shallow
// clone, and src/app/sitemap.ts leaves out every <lastmod> in a shallow clone because
// the dates would be wrong. Fetch the full history so the dates can be computed.
// Best effort: it never fails the build. sitemap.ts warns if history is still missing.

import { execFileSync } from "node:child_process";

function git(args, timeout) {
  return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout }).trim();
}

try {
  if (git(["rev-parse", "--is-shallow-repository"]) === "true") {
    console.log("deepen-git-history: shallow clone, fetching full history for sitemap <lastmod>");
    git(["fetch", "--unshallow", "--quiet"], 120_000);
  }
} catch (err) {
  const detail = err?.stderr?.toString().trim() || err?.message || String(err);
  console.warn(`deepen-git-history: could not fetch full git history (${detail})`);
}
