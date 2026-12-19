import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { notebook } from "../app/_lib/notebook.ts";
import { noteHref } from "../app/_lib/note-routes.ts";
import { docks, initialPort, manifest, move, portHint } from "../app/notes/_ink/cargo.ts";

test("six complete, linked essays are readable in the export without hydration", async () => {
  const read = (path) => readFile(new URL("../out" + path, import.meta.url), "utf8");
  const shelf = await read("/notes/index.html");
  const sitemap = await read("/sitemap.xml");
  assert.equal(new Set(notebook.map((n) => n.id)).size, 6);
  for (const [i, note] of notebook.entries()) {
    const url = noteHref(note.id);
    assert.ok(shelf.includes('href="' + url + '"'));
    assert.ok(sitemap.includes("<loc>https://nineuu.xyz" + url + "</loc>"));
    const html = await read(url + "index.html");
    const article = html.match(/<article\b.*?<\/article>/s)?.[0];
    assert.ok(article?.includes("<h1>" + note.title + "</h1>"));
    assert.ok(article.includes('data-illustration="' + note.id + '"'));
    assert.ok(article.includes('href="/projects/' + note.project + '/"'));
    assert.ok(html.includes('href="' + noteHref(notebook[(i + 1) % notebook.length].id) + '"'));
    assert.ok(html.includes('"@type":"Article"'));
    assert.ok(html.includes('property="article:published_time" content="' + note.date + '"'));
    const sections = [...article.matchAll(/<section\b[^>]*>(.*?)<\/section>/gs)];
    assert.ok(sections.length >= 3);
    const prose = sections.map((m) => m[1].replace(/<[^>]*>/g, "")).join("");
    assert.ok(prose.length >= 480, note.id + " only " + prose.length);
    const project = await read("/projects/" + note.project + "/index.html");
    assert.ok(project.includes('href="' + url + '"'));
  }
});

test("the little port has exactly the decision described in the essay", () => {
  const start = structuredClone(initialPort);
  const wins = [],
    dead = [];
  const visit = (port, path) => {
    const cargo = docks.flatMap((d) => port[d]);
    assert.deepEqual(cargo.sort(), manifest.slice(port.loaded).sort());
    assert.ok(port.spare.length <= 1);
    if (port.loaded === 5)
      assert.match(portHint(port), port.spare.length ? /寄放的红箱/ : /还在右岸/);
    const options = docks.filter((d) => move(port, d));
    if (!options.length) (port.loaded === manifest.length ? wins : dead).push(path);
    for (const dock of options) {
      const next = move(port, dock);
      if (next.loaded !== port.loaded) assert.equal(port[dock][0], manifest[port.loaded]);
      visit(next, path + dock[0]);
    }
  };
  visit(initialPort, "");
  assert.deepEqual(dead, ["rr"]);
  assert.deepEqual(wins.sort(), ["lllrrrs", "lllrrsr"]);
  assert.deepEqual(initialPort, start);
});
