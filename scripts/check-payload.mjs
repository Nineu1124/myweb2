/**
 * Payload gate — run after `next build`, wired into `npm test`.
 *
 * Budgets it enforces (AUTOPILOT.md hard constraint #3):
 *   1. Home first load (out/index.html + every asset it references) <= 1.6 MB.
 *   2. Zero audio assets anywhere in out/.
 *   3. No single image over 400 KB.
 *
 * Exits non-zero with a named offender, so a regression fails CI/`npm test`
 * instead of surfacing as a slow first paint months later.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const OUT = new URL("../out/", import.meta.url);
const FIRST_LOAD_BUDGET = 1.6 * 1024 * 1024;
const IMAGE_BUDGET = 400 * 1024;
const AUDIO_EXTENSIONS = /\.(mp3|wav|ogg|oga|m4a|aac|flac|opus|mid|midi)$/i;
const IMAGE_EXTENSIONS = /\.(png|jpe?g|webp|gif|avif|svg|ico)$/i;

const failures = [];
const mb = (bytes) => (bytes / 1048576).toFixed(3) + " MB";
const kb = (bytes) => (bytes / 1024).toFixed(1) + " KB";

/* 1 — home first load. Same measurement the manual's command card uses:
   index.html plus every root-relative src/href it names. */
const html = readFileSync(new URL("index.html", OUT), "utf8");
const refs = new Set();
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const url = match[1];
  if (url.startsWith("/") && !url.startsWith("//")) refs.add(url.split("?")[0]);
}
let firstLoad = statSync(new URL("index.html", OUT)).size;
for (const ref of refs) {
  try {
    firstLoad += statSync(new URL(ref.slice(1), OUT)).size;
  } catch {
    // A referenced asset that does not exist is its own class of bug, and the
    // rendered-html tests assert existence; the gate only sums what is there.
  }
}
if (firstLoad > FIRST_LOAD_BUDGET) {
  failures.push(`home first load ${mb(firstLoad)} exceeds the ${mb(FIRST_LOAD_BUDGET)} budget`);
}

/* 2 + 3 — walk out/ once for audio and oversized images. */
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(path);
      continue;
    }
    if (AUDIO_EXTENSIONS.test(entry.name)) {
      failures.push(`audio asset in the export: ${path}`);
    }
    if (IMAGE_EXTENSIONS.test(entry.name)) {
      const size = statSync(path).size;
      if (size > IMAGE_BUDGET) {
        failures.push(`image over ${kb(IMAGE_BUDGET)}: ${path} (${kb(size)})`);
      }
    }
  }
};
walk(new URL(OUT).pathname.replace(/^\/([A-Za-z]:)/, "$1"));

if (failures.length > 0) {
  console.error("payload gate FAILED:");
  for (const failure of failures) console.error("  - " + failure);
  process.exit(1);
}
console.log(`payload gate ok // first load ${mb(firstLoad)} of ${mb(FIRST_LOAD_BUDGET)}`);
