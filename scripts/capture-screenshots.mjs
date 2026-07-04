// scripts/capture-screenshots.mjs
//
// Captures a full-page screenshot of each live portfolio site into
// public/projects/<id>.jpg, for use in the Work carousel (auto-panned in the
// browser frame).
//
// Uses the system Chrome/Edge via puppeteer-core (no Chromium download).
// Run manually whenever you want fresh shots — e.g. after a site redesigns or
// when a new project goes live:
//   node scripts/capture-screenshots.mjs
//
// Unreachable sites are skipped (logged) so one bad URL doesn't abort the run.

import { launch } from "puppeteer-core";
import { existsSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Keep this in sync with lib/content.ts `projects`.
const projects = [
  { id: "concept-wraps", url: "https://conceptwraps.ca" },
  { id: "3d-vector", url: "https://3dvector.com" },
  { id: "adrian-bradley", url: "https://adrianbradley.ca" },
];

// System browser candidates (Windows + Linux). CI can override with
// PUPPETEER_EXECUTABLE_PATH (e.g. from browser-actions/setup-chrome).
const browsers = [
  process.env.PUPPETEER_EXECUTABLE_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);

const executablePath = browsers.find((p) => existsSync(p));
if (!executablePath) {
  console.error("No system Chrome/Edge found. Install one of:", browsers.join(", "));
  process.exit(1);
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(__dirname, "../public/projects");
mkdirSync(outDir, { recursive: true });

const WIDTH = 1280;
const HEIGHT = 800;
const NAV_TIMEOUT = 30000;

const browser = await launch({
  executablePath,
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage", `--window-size=${WIDTH},${HEIGHT}`],
});

let ok = 0;
let failed = 0;

for (const { id, url } of projects) {
  const dest = resolve(outDir, `${id}.jpg`);
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
    await page.goto(url, { waitUntil: "networkidle2", timeout: NAV_TIMEOUT });
    // Give late-loading assets (fonts, images, hero animations) a beat to settle.
    await new Promise((r) => setTimeout(r, 2500));
    // Scroll through the whole page so lazy-loaded images/sections load.
    await page.evaluate(async () => {
      await new Promise((resolve) => {
        let y = 0;
        const step = () => {
          y += window.innerHeight;
          window.scrollTo(0, y);
          if (y < document.body.scrollHeight) setTimeout(step, 150);
          else resolve();
        };
        step();
      });
    });
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 800));
    // Full-page capture so the carousel can pan through the entire site.
    await page.screenshot({ path: dest, type: "jpeg", quality: 80, fullPage: true });
    console.log(`✓ ${id}  ←  ${url}`);
    ok++;
  } catch (err) {
    console.warn(`✗ ${id}  ←  ${url}  (${err.message})`);
    failed++;
  } finally {
    await page.close();
  }
}

await browser.close();
console.log(`\nDone: ${ok} captured, ${failed} skipped.`);
