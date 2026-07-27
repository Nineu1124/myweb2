import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const routes = [
  ["index.html", "nineu"],
  ["about/index.html", "ABOUT"],
  ["projects/index.html", "PROJECTS"],
  ["notes/index.html", "NOTES"],
  ["notes/how-this-ship-was-built/index.html", "这艘船是怎么造出来的"],
  ["contact/index.html", "CONTACT"],
  ["archive/index.html", "WORLD DIRECTORY"],
];

function outputUrl(relativePath) {
  return new URL("out/" + relativePath, root);
}

test("exports every public route as standalone HTML", async () => {
  for (const [relativePath, expectedText] of routes) {
    const html = await readFile(outputUrl(relativePath), "utf8");
    assert.match(html, /<html lang="zh-CN">/);
    assert.match(html, new RegExp(expectedText, "i"));
    assert.doesNotMatch(html, /codex-preview|sites-skeleton|react-loading-skeleton/i);
  }

  await access(outputUrl("og.png"));
  await access(outputUrl("favicon.svg"));
  await access(outputUrl("robots.txt"));
  await access(outputUrl("sitemap.xml"));
  await access(outputUrl("fonts/zpix.woff2"));
  await access(outputUrl("hero-nineu-pixel.webp"));
  await access(outputUrl("nineu-archive-operator.webp"));
  await access(outputUrl("planet-about-pixel.webp"));
  await access(outputUrl("planet-projects-pixel.webp"));
  await access(outputUrl("planet-notes-pixel.webp"));
  await access(outputUrl("planet-contact-pixel.webp"));
  await access(outputUrl("archive-soup-v2.webp"));
  await access(outputUrl("archive-horizon-v2.webp"));
  await access(outputUrl("archive-fog-v2.webp"));
  await access(outputUrl("archive-chess-v2.webp"));
  await access(outputUrl("404.html"));
});

test("each page preloads its own LCP image and nobody else's", async () => {
  const heroOf = {
    "index.html": "/hero-nineu-pixel.webp",
    "about/index.html": "/nineu-archive-operator.webp",
    "projects/index.html": "/archive-fog-v2.webp",
    "notes/index.html": "/archive-soup-v2.webp",
    "contact/index.html": "/archive-chess-v2.webp",
  };
  for (const [page, hero] of Object.entries(heroOf)) {
    const html = await readFile(outputUrl(page), "utf8");
    assert.ok(
      html.includes(`<link rel="preload" href="${hero}" as="image"`) ||
        html.includes(`<link rel="preload" as="image" href="${hero}"`),
      `${page} does not preload its LCP image ${hero}`,
    );
    // The font every route renders must be preloaded everywhere.
    assert.match(html, /<link rel="preload" href="\/fonts\/zpix\.woff2" as="font"/);
    // The home hero used to ride along in the layout — 242KB fetched by inner
    // pages that never render it. Keep it home-only.
    if (page !== "index.html") {
      assert.ok(!html.includes("hero-nineu-pixel"), `${page} still references the home hero`);
    }
  }
});

test("W-00 stays hidden: locked static HTML, noindex, unlisted, gated entry", async () => {
  const w00 = await readFile(outputUrl("archive/w00/index.html"), "utf8");
  // The static export (what a URL-guesser and every crawler receives) must be
  // the LOCKED state — the archive resolves only client-side from the egg.
  assert.match(w00, /SIGNAL LOCKED/);
  assert.match(w00, /本机日志没有 W-00 的记录/);
  assert.doesNotMatch(w00, /仍在记录中的信号/);
  assert.match(w00, /name="robots" content="noindex/);

  const sitemap = await readFile(outputUrl("sitemap.xml"), "utf8");
  assert.doesNotMatch(sitemap, /w00/);

  // The console renders the fifth entry only from a live ship's log with the
  // egg — never in the prerendered home HTML.
  const home = await readFile(outputUrl("index.html"), "utf8");
  assert.doesNotMatch(home, /未命名世界 · 信标在册/);
  const consoleSource = await readFile(
    new URL("app/_components/WorldConsole.tsx", root),
    "utf8",
  );
  assert.match(consoleSource, /eggFound \? \(/);
  assert.match(consoleSource, /\/archive\/w00\//);
});

test("no-JS fallback: boot overlay is neutralised and content is prerendered", async () => {
  for (const [relativePath] of routes) {
    const html = await readFile(outputUrl(relativePath), "utf8");
    // Without JS the boot sequence never dissolves; the noscript style must
    // remove it so the fully prerendered page underneath stays readable.
    assert.match(html, /<noscript><style>\.boot-sequence\{display:none\}<\/style><\/noscript>/);
  }
  // The archive page must carry all four worlds in static HTML (not only the
  // JS-selected one), so a no-JS visitor still reads real content.
  const archive = await readFile(outputUrl("archive/index.html"), "utf8");
  for (const world of ["宇宙汤", "地平世界", "迷雾中古", "棋盘室"]) {
    assert.match(archive, new RegExp(world));
  }
});

test("notes index links its published entry, and the entry is a real article", async () => {
  const index = await readFile(outputUrl("notes/index.html"), "utf8");
  // The published row must be a real link, not an arrow that goes nowhere.
  assert.match(index, /href="\/notes\/how-this-ship-was-built\/?"/);
  assert.match(index, /2026\.07\.27/);

  const article = await readFile(outputUrl("notes/how-this-ship-was-built/index.html"), "utf8");
  const text = article.replace(/<[^>]+>/g, " ");
  // Figures quoted in the piece have to match what the build actually produces.
  // The subset size is self-referential — ANY copy edit anywhere in app/ moves
  // it — so the article states it at KB precision ("约 NKB", the site's
  // honesty-through-reduced-precision rule) and this assertion re-derives N
  // from the real artefact. Drift beyond a kilobyte fails the build until the
  // copy is brought back in line with reality.
  const { statSync } = await import("node:fs");
  const subsetKb = Math.round(statSync(new URL("out/fonts/zpix.woff2", root)).size / 1024);
  assert.match(text, new RegExp(`约 ${subsetKb}KB`));
  assert.match(text, /838,668/);
  assert.match(text, /245,960/);
  assert.match(text, /39,738/);
  assert.ok(text.length > 3000, `article body looks too short: ${text.length}`);

  // Back-link points at the section, not the orbital index.
  assert.match(article, /href="\/notes\/?"/);

  const sitemap = await readFile(outputUrl("sitemap.xml"), "utf8");
  assert.match(sitemap, /notes\/how-this-ship-was-built\//);
});

test("home export contains the brand, navigation and public links", async () => {
  const html = await readFile(outputUrl("index.html"), "utf8");

  assert.match(html, /想把想法变成现实/);
  assert.match(html, /href="\/about\/?"/);
  assert.match(html, /href="\/projects\/?"/);
  assert.match(html, /href="\/notes\/?"/);
  assert.match(html, /href="\/contact\/?"/);
  assert.match(html, /github\.com\/Nineu1124/);
  assert.match(html, /beian\.miit\.gov\.cn/);
  assert.match(html, /og\.png/);
  assert.match(html, /hero-nineu-pixel\.webp/);
  assert.match(html, /cockpit-hud/);
  assert.match(html, /mobile-mission-grid/);
  assert.match(html, /fonts\/zpix\.woff2/);
  assert.match(html, /nineu 世界控制台/);
  assert.match(html, /boot-sequence/);
  assert.match(html, /ACCESS SYSTEM/);
  assert.match(html, /planet-about-pixel\.webp/);
  assert.match(html, /planet-projects-pixel\.webp/);
  assert.match(html, /planet-notes-pixel\.webp/);
  assert.match(html, /planet-contact-pixel\.webp/);
});

test("archive export contains all four worlds and the database directory", async () => {
  const html = await readFile(outputUrl("archive/index.html"), "utf8");

  assert.match(html, /COSMIC BROTH/);
  assert.match(html, /HORIZON WORLD/);
  assert.match(html, /FOGBOUND LAB/);
  assert.match(html, /CHESS CHAMBER/);
  assert.match(html, /OPEN DATABASE/);
  assert.match(html, /WORLD DIRECTORY/);
  assert.match(html, /archive-soup-v2\.webp/);
  assert.match(html, /archive-horizon-v2\.webp/);
  assert.match(html, /archive-fog-v2\.webp/);
  assert.match(html, /archive-chess-v2\.webp/);
});

test("each world owns a distinct console and archive visual", async () => {
  const worldSource = await readFile(new URL("app/_components/worlds.ts", root), "utf8");
  const consoleImages = [...worldSource.matchAll(/consoleImage:\s*"([^"]+)"/g)].map((match) => match[1]);
  const archiveImages = [...worldSource.matchAll(/archiveImage:\s*"([^"]+)"/g)].map((match) => match[1]);

  assert.equal(consoleImages.length, 4);
  assert.equal(archiveImages.length, 4);
  assert.equal(new Set(consoleImages).size, 4);
  assert.equal(new Set(archiveImages).size, 4);
});

test("source no longer references the disposable starter preview", async () => {
  const [page, layout, packageJson] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("app/layout.tsx", root), "utf8"),
    readFile(new URL("package.json", root), "utf8"),
  ]);

  const combined = page + layout + packageJson;
  assert.doesNotMatch(combined, /SkeletonPreview|codex-preview|react-loading-skeleton/);
  assert.match(page, /SpacePortfolio/);
  assert.match(layout, /nineu/);
});

test("interactive source includes the console, world switch and cross-route archive access flow", async () => {
  const [home, consoleSource, archive, accessProvider, approach, layout] = await Promise.all([
    readFile(new URL("app/_components/SpacePortfolio.tsx", root), "utf8"),
    readFile(new URL("app/_components/WorldConsole.tsx", root), "utf8"),
    readFile(new URL("app/_components/ArchiveExperience.tsx", root), "utf8"),
    readFile(new URL("app/_components/AccessTransitionProvider.tsx", root), "utf8"),
    readFile(new URL("app/_components/ApproachTransition.tsx", root), "utf8"),
    readFile(new URL("app/layout.tsx", root), "utf8"),
  ]);

  assert.match(home, /beginAccess/);
  assert.match(home, /onConsoleOpen/);
  assert.doesNotMatch(home, /CLICK TO INITIALIZE/);
  assert.match(consoleSource, /role="tablist"/);
  assert.match(consoleSource, /aria-selected/);
  assert.match(consoleSource, /activeWorld\.consoleImage/);
  assert.match(consoleSource, />ACCESS</);
  assert.match(approach, /data-phase/);
  // The jump must carry the clicked element, not just cover the screen.
  assert.match(approach, /origin\?\.sprite/);
  assert.match(approach, /approach-porthole/);
  assert.match(accessProvider, /ApproachTransition/);
  assert.match(accessProvider, /"seal"/);
  assert.match(accessProvider, /"loading"/);
  assert.match(accessProvider, /"routing"/);
  assert.match(accessProvider, /"release"/);
  assert.match(accessProvider, /router\.push/);
  assert.match(layout, /AccessTransitionProvider/);
  assert.match(archive, /WORLD DIRECTORY/);
  assert.match(archive, /archive-scene-track/);
  assert.match(archive, /history\.replaceState/);
  assert.match(archive, /role="dialog"/);
});
