#!/usr/bin/env node
// Renders the share image and icons into public/ (and src/app/favicon.ico) with
// chrome-headless-shell. One-off: run it by hand after a brand change and commit the
// PNGs. Adds no dependency.
//
//   node scripts/render-brand-assets.mjs
//   CHROME=/path/to/chrome-headless-shell node scripts/render-brand-assets.mjs
//
// Use chrome-headless-shell (`npx playwright install chromium-headless-shell` puts one
// in ~/.cache/ms-playwright), not regular Chrome: new-headless Chrome's viewport is
// shorter than --window-size, which leaves a blank band at the bottom of every image.
// The Geist font comes from the `next` package, so run `npm ci` first.

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "..");

function findHeadlessShell() {
  const cache = join(homedir(), ".cache/ms-playwright");
  if (!existsSync(cache)) return null;
  const dirs = readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-")).sort().reverse();
  for (const dir of dirs) {
    for (const sub of readdirSync(join(cache, dir))) {
      const bin = join(cache, dir, sub, "chrome-headless-shell");
      if (existsSync(bin)) return bin;
    }
  }
  return null;
}

const CHROME = process.env.CHROME || findHeadlessShell() || "chrome-headless-shell";
// A private path inside `next`; it can move on a `next` upgrade. A missing font would
// fail silently in Chrome and render every asset in a fallback sans-serif, so stop here.
const FONT_PATH = join(ROOT, "node_modules/next/dist/next-devtools/server/font/geist-latin.woff2");
if (!existsSync(FONT_PATH)) {
  console.error(`Geist font not found at ${FONT_PATH}.\nRun \`npm ci\` first; if it still fails, find geist-latin.woff2 under node_modules/next and update FONT_PATH.`);
  process.exit(1);
}
const FONT = pathToFileURL(FONT_PATH).href;

// Brand colours from src/app/globals.css.
const BG = "#0a0a0f";
const GRADIENT = "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 55%, #ec4899 100%)";

const base = `
  @font-face { font-family: Geist; src: url("${FONT}") format("woff2"); font-weight: 100 900; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 100%; height: 100%; background: transparent; overflow: hidden; }
  body { font-family: Geist, sans-serif; }
`;

// Square icon: an "A" monogram on the brand gradient. `radius` is a fraction of size.
function iconHtml(size, radius) {
  return `<!doctype html><html><head><style>${base}
    .mark { width: ${size}px; height: ${size}px; border-radius: ${size * radius}px; background: ${GRADIENT};
            display: flex; align-items: center; justify-content: center; }
    .mark span { color: #fff; font-weight: 800; font-size: ${size * 0.68}px; line-height: 1;
                 letter-spacing: -0.04em; transform: translateY(${size * 0.02}px); }
  </style></head><body><div class="mark"><span>A</span></div></body></html>`;
}

// 1200x630 share card: wordmark plus one line of category text. No claims.
function ogHtml() {
  return `<!doctype html><html><head><style>${base}
    body { background: ${BG}; color: #fff; position: relative; }
    .glow { position: absolute; border-radius: 50%; filter: blur(90px); opacity: 0.45; }
    .g1 { width: 520px; height: 520px; left: -140px; top: -120px; background: #3b82f6; }
    .g2 { width: 480px; height: 480px; right: -120px; top: 120px; background: #8b5cf6; }
    .g3 { width: 380px; height: 380px; left: 420px; bottom: -260px; background: #ec4899; opacity: 0.3; }
    .content { position: absolute; inset: 0; padding: 88px 96px; display: flex; flex-direction: column; justify-content: center; }
    .brand { display: flex; align-items: center; gap: 28px; margin-bottom: 56px; }
    .mark { width: 104px; height: 104px; border-radius: 24px; background: ${GRADIENT};
            display: flex; align-items: center; justify-content: center; }
    .mark span { font-weight: 800; font-size: 72px; line-height: 1; transform: translateY(2px); }
    .word { font-size: 84px; font-weight: 800; letter-spacing: -0.03em;
            background: ${GRADIENT}; -webkit-background-clip: text; color: transparent; }
    h1 { font-size: 62px; font-weight: 700; line-height: 1.12; letter-spacing: -0.02em; max-width: 960px; }
    .url { position: absolute; left: 96px; bottom: 64px; font-size: 30px; color: #a1a1aa; font-weight: 500; }
  </style></head><body>
    <div class="glow g1"></div><div class="glow g2"></div><div class="glow g3"></div>
    <div class="content">
      <div class="brand"><div class="mark"><span>A</span></div><div class="word">Appropos</div></div>
      <h1>AI agents and custom software, built in Coeur d&rsquo;Alene, Idaho</h1>
    </div>
    <div class="url">appropos.ai</div>
  </body></html>`;
}

const tmp = mkdtempSync(join(tmpdir(), "appropos-assets-"));

function render(html, width, height, out) {
  const page = join(tmp, "page.html");
  writeFileSync(page, html);
  const started = Date.now();
  execFileSync(CHROME, [
    "--headless",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--default-background-color=00000000",
    `--user-data-dir=${join(tmp, "profile")}`,
    "--virtual-time-budget=2000",
    `--window-size=${width},${height}`,
    `--screenshot=${out}`,
    pathToFileURL(page).href,
  ], { stdio: ["ignore", "ignore", "inherit"] });
  // Chrome can exit 0 without writing the screenshot; don't report a stale file as new.
  if (!existsSync(out) || statSync(out).mtimeMs < started - 1000) {
    throw new Error(`${CHROME} exited without writing ${out}`);
  }
  console.log(`wrote ${out.replace(ROOT + "/", "")} (${width}x${height})`);
}

// Packs PNGs into an .ico (PNG-compressed entries, supported by every current browser).
function writeIco(pngPaths, sizes, out) {
  const pngs = pngPaths.map((p) => readFileSync(p));
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = 6 + 16 * pngs.length;
  const entries = pngs.map((png, i) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(sizes[i] >= 256 ? 0 : sizes[i], 0);
    e.writeUInt8(sizes[i] >= 256 ? 0 : sizes[i], 1);
    e.writeUInt16LE(1, 4); // colour planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(png.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += png.length;
    return e;
  });
  writeFileSync(out, Buffer.concat([header, ...entries, ...pngs]));
  console.log(`wrote ${out.replace(ROOT + "/", "")} (${sizes.join(", ")})`);
}

try {
  const pub = (name) => join(ROOT, "public", name);
  render(ogHtml(), 1200, 630, pub("og-image.png"));
  // iOS masks the touch icon itself, so it is a full-bleed square.
  render(iconHtml(180, 0), 180, 180, pub("apple-touch-icon.png"));
  render(iconHtml(192, 0.22), 192, 192, pub("android-chrome-192x192.png"));
  render(iconHtml(512, 0.22), 512, 512, pub("android-chrome-512x512.png"));
  render(iconHtml(32, 0.22), 32, 32, pub("favicon-32x32.png"));
  render(iconHtml(16, 0.2), 16, 16, pub("favicon-16x16.png"));
  const ico48 = join(tmp, "48.png");
  render(iconHtml(48, 0.22), 48, 48, ico48);
  writeIco([pub("favicon-16x16.png"), pub("favicon-32x32.png"), ico48], [16, 32, 48], join(ROOT, "src/app/favicon.ico"));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
