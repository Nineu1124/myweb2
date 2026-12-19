import assert from "node:assert/strict";
import { access, readdir, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const routes = [
  ["index.html", "nineu"],
  ["about/index.html", "ABOUT"],
  ["projects/index.html", "PROJECTS"],
  ["projects/tsukiori/index.html", "Tsukiori"],
  ["projects/white-sail-bay/index.html", "白帆湾"],
  ["projects/lodestar/index.html", "Lodestar"],
  ["projects/abyss/index.html", "深渊远征"],
  ["projects/ninth-pixel/index.html", "第九格放映室"],
  ["projects/echoes/index.html", "MONUMENTS OF ECHOES"],
  ["projects/talking-bot/index.html", "Talking Bot"],
  ["notes/index.html", "NOTES"],
  ["notes/delete-the-universe/index.html", "我删掉了自己的宇宙"],
  ["notes/a-cat-on-a-wire/index.html", "为了让一只猫好好坐着"],
  ["notes/one-free-slot/index.html", "最后一个空位，留给谁？"],
  ["notes/two-agents/index.html", "两个 AI 同时改我的代码"],
  ["notes/1440-cards/index.html", "做了 1440 张卡牌之后"],
  ["notes/the-ninth-pixel/index.html", "第九颗像素逃到哪里去了"],
  ["contact/index.html", "CONTACT"],
  ["archive/index.html", "剪辑台"],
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
  await access(outputUrl("404.html"));
});

test("client navigation can prefetch flat page files on a static host", async () => {
  for (const [path] of [...routes, ["archive/after-hours/index.html"]]) {
    const files = await readdir(new URL(".", outputUrl(path)));
    assert.ok(files.includes("__next._tree.txt"), path);
    assert.ok(
      files.some((file) => /^__next\.(?:.+\.)?__PAGE__\.txt$/.test(file)),
      path,
    );
  }
});

test("the tab and touch icons use the cat and only the header lists all sections", async () => {
  for (const file of ["favicon.svg", "cat-32.png", "apple-touch-icon.png"]) {
    await access(outputUrl(file));
  }
  for (const [path] of routes) {
    const html = await readFile(outputUrl(path), "utf8");
    assert.match(html, /rel="icon"[^>]+href="\/favicon\.svg\?v=cat"/);
    assert.match(html, /rel="icon"[^>]+href="\/cat-32\.png"/);
    assert.match(html, /rel="apple-touch-icon"[^>]+href="\/apple-touch-icon\.png\?v=cat"/);
    if (path === "index.html") continue;
    const footer = html.match(/<footer class="reel-foot">.*?<\/footer>/s)?.[0];
    assert.ok(footer, path);
    assert.doesNotMatch(footer, /href="\/(projects|about|notes|contact)\//);
    assert.match(footer, /href="#top"/);
    assert.match(footer, /蜀ICP备2026041380号/);
    assert.equal((html.match(/class="section-nav"/g) ?? []).length, 1);
  }
});

test("public routes carry complete canonical and social metadata", async () => {
  const canonicalByRoute = {
    "index.html": "https://nineuu.xyz/",
    "about/index.html": "https://nineuu.xyz/about/",
    "projects/index.html": "https://nineuu.xyz/projects/",
    "projects/tsukiori/index.html": "https://nineuu.xyz/projects/tsukiori/",
    "projects/white-sail-bay/index.html": "https://nineuu.xyz/projects/white-sail-bay/",
    "projects/lodestar/index.html": "https://nineuu.xyz/projects/lodestar/",
    "projects/abyss/index.html": "https://nineuu.xyz/projects/abyss/",
    "projects/ninth-pixel/index.html": "https://nineuu.xyz/projects/ninth-pixel/",
    "projects/echoes/index.html": "https://nineuu.xyz/projects/echoes/",
    "projects/talking-bot/index.html": "https://nineuu.xyz/projects/talking-bot/",
    "notes/index.html": "https://nineuu.xyz/notes/",
    "notes/delete-the-universe/index.html": "https://nineuu.xyz/notes/delete-the-universe/",
    "notes/a-cat-on-a-wire/index.html": "https://nineuu.xyz/notes/a-cat-on-a-wire/",
    "notes/one-free-slot/index.html": "https://nineuu.xyz/notes/one-free-slot/",
    "notes/two-agents/index.html": "https://nineuu.xyz/notes/two-agents/",
    "notes/1440-cards/index.html": "https://nineuu.xyz/notes/1440-cards/",
    "notes/the-ninth-pixel/index.html": "https://nineuu.xyz/notes/the-ninth-pixel/",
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
    const expectedOgType = /^notes\/[^/]+\/index\.html$/.test(relativePath) ? "article" : "website";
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

test("all screens preload the single original pixel webfont and no retired hero", async () => {
  const master = await readFile(new URL("assets/zpix.woff2", root));
  assert.ok(master.equals(await readFile(outputUrl("fonts/zpix.woff2"))));
  for (const [page] of [...routes, ["404.html"], ["archive/after-hours/index.html"]]) {
    const html = await readFile(outputUrl(page), "utf8");
    assert.match(html, /<link rel="preload" href="\/fonts\/zpix\.woff2" as="font"/);
    assert.doesNotMatch(html, /hero-nineu-pixel|orbit-lens|boot-sequence|approach-porthole/);
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
  }
});

test("midnight stays hidden: locked static HTML, noindex, unlisted, gated entry", async () => {
  const secret = await readFile(outputUrl("archive/after-hours/index.html"), "utf8");
  assert.match(secret, /座位还空着/);
  assert.doesNotMatch(secret, /我一直坐在你旁边/);
  assert.match(secret, /name="robots" content="noindex, nofollow/);
  assert.doesNotMatch(await readFile(outputUrl("sitemap.xml"), "utf8"), /after-hours|w00|ship/);
  for (const [page] of routes) {
    const body = await readFile(outputUrl(page), "utf8");
    assert.ok(!body.includes('href="/archive/after-hours/'));
  }
});
test("no-JS export contains the full public routes and accessible notes", async () => {
  for (const [page] of routes) {
    const html = await readFile(outputUrl(page), "utf8");
    assert.match(html, /<main[^>]+id="main"/);
    if (page !== "index.html") assert.match(html, /<noscript><details><summary>显示作者批注/);
  }
  assert.match(await readFile(outputUrl("archive/index.html"), "utf8"), /开启 JavaScript/);
});

test("notes index links its published entry, and the entry is a real article", async () => {
  const index = await readFile(outputUrl("notes/index.html"), "utf8");
  // The published row must be a real link, not an arrow that goes nowhere.
  assert.match(index, /href="\/notes\/the-ninth-pixel\/?"/);
  assert.match(index, /2026\.12\.13/);

  const article = await readFile(outputUrl("notes/the-ninth-pixel/index.html"), "utf8");
  const text = article.replace(/<[^>]+>/g, " ");
  // Build-derived values are tested as durable budgets rather than copied into
  // prose as exact byte counts that become false after the next article.
  const { statSync } = await import("node:fs");
  const socialImageBytes = statSync(new URL("out/og.png", root)).size;
  assert.ok(socialImageBytes < 50 * 1024, `social image exceeds 50 KiB: ${socialImageBytes}`);
  assert.match(text, /校样/);
  assert.match(text, /复选框/);
  assert.match(article, /<time dateTime="2026-12-13"|<time datetime="2026-12-13"/);
  assert.match(article, /"@type":"Article"/);
  assert.match(article, /<meta property="article:published_time" content="2026-12-13"/);
  assert.ok(text.length > 3000, `article body looks too short: ${text.length}`);

  // The back link points at the section.
  assert.match(article, /href="\/notes\/?"/);

  const sitemap = await readFile(outputUrl("sitemap.xml"), "utf8");
  assert.match(sitemap, /notes\/the-ninth-pixel\//);
});

test("home export contains the brand, navigation and public links", async () => {
  const html = await readFile(outputUrl("index.html"), "utf8");

  assert.match(html, /IDEAS IN MOTION/);
  assert.match(html, /href="\/about\/?"/);
  assert.match(html, /href="\/projects\/?"/);
  assert.match(html, /href="\/notes\/?"/);
  assert.match(html, /href="\/contact\/?"/);
  assert.match(html, /github\.com\/Nineu1124/);
  assert.match(
    html,
    /href="https:\/\/beian\.miit\.gov\.cn\/"[^>]*>ICP 备案信息<strong>蜀ICP备2026041380号<\/strong>/,
  );
  assert.match(html, /og\.png/);
  assert.match(html, /"@type":"WebSite"/);
  assert.match(html, /"@type":"Person"/);
  assert.match(html, /TAPE 1124/);
  assert.match(html, /拼胶片/);
  assert.match(html, /怎么玩/);
  assert.match(html, /显示作者批注/);
  assert.deepEqual(
    [...html.matchAll(/<a id="(\w+)" class="choice[^"]*" href="([^"]+)"/g)].map((m) => [
      m[1],
      m[2],
    ]),
    ["projects", "about", "notes", "contact"].map((id) => [id, "/" + id + "/"]),
  );
  assert.equal((html.match(/class="section-icon"/g) ?? []).length, 4);
  assert.match(html, /href="\/archive\/"/);
  assert.doesNotMatch(html, /role="menu"|<audio|<video|onclick=/i);
});

test("the retired pictures and world/ship copy are absent from the release", async () => {
  const { readdir } = await import("node:fs/promises");
  const names = await readdir(outputUrl(""));
  assert.deepEqual(
    names.filter((n) => n.endsWith(".webp") || n.startsWith("logo-")),
    [],
  );
  for (const [page] of routes) {
    const body = await readFile(outputUrl(page), "utf8");
    assert.doesNotMatch(
      body,
      /宇宙汤|宇宙糖|地平世界|迷雾中古|迷雾中谷|棋盘室|飞船|航行日志|驾驶舱|星图版|行星简报|这艘船|\.webp/,
    );
  }
  const studio = await readFile(outputUrl("archive/index.html"), "utf8");
  assert.match(studio, /票根夹/);
  assert.match(studio, /剪辑台/);
  assert.equal((studio.match(/class="stub"/g) ?? []).length, 3);
});
test("every project has a stable anchor, honest state, source and margin", async () => {
  const html = await readFile(outputUrl("projects/index.html"), "utf8");
  for (const [id, status, repo] of [
    ["tsukiori", "Windows 候选版", "Tsukiori/releases/tag/v1.0.0-rc.8"],
    ["white-sail-bay", "可试玩", "white-sail-bay"],
    [
      "lodestar",
      "已实测",
      "lodestar-minecraft-server-studio/blob/main/docs/ONE_CLICK_2026-09-06.md",
    ],
    ["abyss", "调优中", "talking-bot/tree/main/plugins/roguelike"],
    ["ninth-pixel", "已发布", "myweb2"],
    ["echoes", "原型", "myweb"],
    ["talking-bot", "开发中", "talking-bot"],
  ]) {
    assert.ok(html.includes('id="' + id + '"'));
    assert.ok(html.includes(status));
    const detail = await readFile(outputUrl("projects/" + id + "/index.html"), "utf8");
    assert.ok(detail.includes('href="https://github.com/Nineu1124/' + repo + '"'), id);
    assert.ok(html.includes('href="/projects/' + id + '/"'));
  }
  assert.equal((html.match(/<aside class="annotation"/g) ?? []).length, 7);
  assert.equal((html.match(/agent-trace-workbench\/pull\/[46]"/g) ?? []).length, 2);
});

test("all internal addresses and fragment targets exist in the export", async () => {
  for (const [page] of [...routes, ["404.html"], ["archive/after-hours/index.html"]]) {
    const html = await readFile(outputUrl(page), "utf8");
    for (const m of html.matchAll(/<a\b[^>]*?href="([^"]+)"/g)) {
      const url = new URL(m[1], "https://nineuu.xyz/" + page);
      if (url.origin !== "https://nineuu.xyz") {
        assert.match(m[1], /^https:\/\//);
        continue;
      }
      const target = url.pathname.slice(1) + (url.pathname.endsWith("/") ? "index.html" : "");
      const body = await readFile(outputUrl(target), "utf8");
      if (url.hash)
        assert.ok(body.includes('id="' + url.hash.slice(1) + '"'), page + " -> " + m[1]);
    }
  }
});

test("404 remains useful and does not masquerade as game state", async () => {
  const html = await readFile(outputUrl("404.html"), "utf8");
  assert.match(html, /页面未找到/);
  assert.match(html, /href="\/"/);
  assert.match(html, /href="\/projects\/"/);
  assert.match(html, /name="robots" content="noindex/);
});
