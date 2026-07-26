// Regenerates public/fonts/zpix.woff2 as a subset of assets/zpix.woff2
// containing only the characters the site actually renders. Runs before
// `dev` and `build:static` (npm pre-scripts), so newly written copy is
// picked up automatically on the next build.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";

const root = fileURLToPath(new URL("..", import.meta.url));
const MASTER = join(root, "assets", "zpix.woff2");
const TARGET_DIR = join(root, "public", "fonts");
const TARGET = join(TARGET_DIR, "zpix.woff2");

// Every character that can reach the screen lives in app/ source files
// (JSX copy, CSS content, metadata strings).
const SCAN_DIR = join(root, "app");
const SCAN_EXT = new Set([".tsx", ".ts", ".css"]);

// Safety floor: always keep these even if a scan misses them — ASCII,
// digits/punctuation the HUD composes at runtime (clock, dates), CJK
// punctuation, and the pictographic glyphs used across the UI.
const SAFETY =
  " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~" +
  "，。、：；！？（）「」『』《》〈〉【】〔〕·—…～％℃" +
  "→←↑↓↳↗▶◀▌◷◉◇✦⌬◎⌖°•■□▲△▽○●◆★☆";

function collectFiles(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) collectFiles(full, files);
    else if (SCAN_EXT.has(extname(entry))) files.push(full);
  }
  return files;
}

const chars = new Set(SAFETY);
for (const file of collectFiles(SCAN_DIR)) {
  for (const ch of readFileSync(file, "utf8")) {
    if (ch >= " ") chars.add(ch);
  }
}

const text = [...chars].join("");
const master = readFileSync(MASTER);
const subset = await subsetFont(master, text, { targetFormat: "woff2" });

mkdirSync(TARGET_DIR, { recursive: true });
writeFileSync(TARGET, subset);
console.log(
  `zpix subset: ${chars.size} chars, ${(master.length / 1024).toFixed(0)}KB -> ${(subset.length / 1024).toFixed(0)}KB`,
);
