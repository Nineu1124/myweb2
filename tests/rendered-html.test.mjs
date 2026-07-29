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

test("public routes carry complete canonical and social metadata", async () => {
  const canonicalByRoute = {
    "index.html": "https://nineuu.xyz/",
    "about/index.html": "https://nineuu.xyz/about/",
    "projects/index.html": "https://nineuu.xyz/projects/",
    "notes/index.html": "https://nineuu.xyz/notes/",
    "notes/how-this-ship-was-built/index.html":
      "https://nineuu.xyz/notes/how-this-ship-was-built/",
    "contact/index.html": "https://nineuu.xyz/contact/",
    "archive/index.html": "https://nineuu.xyz/archive/",
  };

  for (const [relativePath, canonical] of Object.entries(canonicalByRoute)) {
    const html = await readFile(outputUrl(relativePath), "utf8");

    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /<meta name="description" content="[^"]+"/);
    assert.ok(
      html.includes(`<link rel="canonical" href="${canonical}"/>`),
      `${relativePath} has the wrong canonical URL`,
    );
    assert.match(html, /<meta property="og:title" content="[^"]+"/);
    assert.match(html, /<meta property="og:description" content="[^"]+"/);
    assert.match(html, /<meta property="og:url" content="https:\/\/nineuu\.xyz\//);
    assert.match(html, /<meta property="og:site_name" content="nineu"/);
    assert.match(html, /<meta property="og:locale" content="zh_CN"/);
    assert.match(html, /<meta property="og:image" content="https:\/\/nineuu\.xyz\/og\.png"/);
    const expectedOgType =
      relativePath === "notes/how-this-ship-was-built/index.html" ? "article" : "website";
    assert.ok(
      html.includes(`<meta property="og:type" content="${expectedOgType}"/>`),
      `${relativePath} has the wrong Open Graph type`,
    );
    assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);
    assert.match(html, /<meta name="twitter:title" content="[^"]+"/);
    assert.match(html, /<meta name="twitter:description" content="[^"]+"/);
    assert.match(html, /<meta name="twitter:image" content="https:\/\/nineuu\.xyz\/og\.png"/);
  }
});

test("every rendered raster image reserves its layout box", async () => {
  for (const [relativePath] of routes) {
    const html = await readFile(outputUrl(relativePath), "utf8");
    const images = html.match(/<img\b[^>]*>/g) ?? [];

    for (const image of images) {
      assert.match(image, /\bwidth="\d+"/, `${relativePath} image is missing width`);
      assert.match(image, /\bheight="\d+"/, `${relativePath} image is missing height`);
    }
  }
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
  // Build-derived values are tested as durable budgets rather than copied into
  // prose as exact byte counts that become false after the next article.
  const { statSync } = await import("node:fs");
  const subsetBytes = statSync(new URL("out/fonts/zpix.woff2", root)).size;
  const planetBytes = [
    "planet-about-pixel.webp",
    "planet-projects-pixel.webp",
    "planet-notes-pixel.webp",
    "planet-contact-pixel.webp",
  ].reduce((total, file) => total + statSync(new URL(`out/${file}`, root)).size, 0);
  const socialImageBytes = statSync(new URL("out/og.png", root)).size;
  assert.ok(subsetBytes < 64 * 1024, `font subset is no longer tens of KB: ${subsetBytes}`);
  assert.ok(planetBytes < 300 * 1024, `planet image set exceeds 300 KiB: ${planetBytes}`);
  assert.ok(socialImageBytes < 50 * 1024, `social image exceeds 50 KiB: ${socialImageBytes}`);
  assert.match(text, /几十 KB/);
  assert.match(text, /1\.6MB 门禁以内/);
  assert.match(article, /<time dateTime="2026-07-27"|<time datetime="2026-07-27"/);
  assert.match(article, /"@type":"Article"/);
  assert.match(article, /<meta property="article:published_time" content="2026-07-27"/);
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
  assert.match(html, /"@type":"WebSite"/);
  assert.match(html, /"@type":"Person"/);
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
  assert.match(html, /archive-deep-status/);
  assert.match(html, /深层档案已切换到/);
  assert.equal((html.match(/loading="lazy"/g) ?? []).length, 3);
  assert.equal((html.match(/decoding="async"/g) ?? []).length, 4);
});

test("archive mobile controls keep usable targets without a persistent blur layer", async () => {
  const [archiveCss, routeCss] = await Promise.all([
    readFile(new URL("app/styles/archive-experience.css", root), "utf8"),
    readFile(new URL("app/styles/route-scroll.css", root), "utf8"),
  ]);

  assert.match(archiveCss, /\.archive-progress button\s*\{[^}]*min-height:\s*44px/s);
  assert.match(archiveCss, /\.archive-menu-button\s*\{[^}]*min-height:\s*44px/s);
  assert.match(archiveCss, /\.archive-statusbar > a\s*\{[^}]*min-height:\s*44px/s);
  assert.match(archiveCss, /\.dataset-links a\s*\{[^}]*min-height:\s*44px/s);
  assert.doesNotMatch(archiveCss, /\.archive-progress\s*\{[^}]*backdrop-filter/s);
  assert.match(routeCss, /scroll-padding-bottom:\s*calc\(116px \+ env\(safe-area-inset-bottom\)\)/);
});

test("mobile navigation controls retain 44px touch targets", async () => {
  const [experienceCss, sectionCss, shipLogCss, responsiveCss, effectsCss, homePlanetCss] = await Promise.all([
    readFile(new URL("app/styles/experience.css", root), "utf8"),
    readFile(new URL("app/styles/section-experience.css", root), "utf8"),
    readFile(new URL("app/styles/ship-log.css", root), "utf8"),
    readFile(new URL("app/styles/responsive.css", root), "utf8"),
    readFile(new URL("app/styles/effects.css", root), "utf8"),
    readFile(new URL("app/styles/home-planet-flow.css", root), "utf8"),
  ]);

  assert.match(experienceCss, /\.mobile-console-trigger\s*\{[^}]*min-height:\s*44px/s);
  assert.match(experienceCss, /\.mobile-instruction-trigger/);
  assert.match(experienceCss, /\.mobile-dock > a\s*\{[^}]*min-width:\s*44px[^}]*min-height:\s*44px/s);
  assert.match(sectionCss, /\.section-hero-copy \.back-link\s*\{[^}]*min-height:\s*44px/s);
  assert.match(sectionCss, /\.section-topbar nav a\s*\{[^}]*min-width:\s*44px[^}]*min-height:\s*44px/s);
  assert.match(shipLogCss, /\.ship-log-line\s*\{[^}]*min-height:\s*44px/s);
  assert.match(shipLogCss, /\.ship-log-clear\s*\{[^}]*min-height:\s*44px/s);
  assert.match(responsiveCss, /--dock-h:\s*calc\(127px \+ env\(safe-area-inset-bottom\)\)/);
  assert.match(effectsCss, /\.instruction-close\s*\{[^}]*min-height:\s*44px/s);
  assert.match(homePlanetCss, /\.briefing-shell header button\s*\{[^}]*width:\s*44px[^}]*height:\s*44px/s);
  assert.match(homePlanetCss, /\.briefing-explore\s*\{[^}]*min-height:\s*44px/s);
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
  assert.match(archive, /getClientRects\(\)\.length > 0/);
});
