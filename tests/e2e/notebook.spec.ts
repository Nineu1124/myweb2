import { expect, test, type Page, type Locator } from "@playwright/test";

const entries = [
  ["delete-the-universe", "我删掉了自己的宇宙", "universe", "ninth-pixel"],
  ["a-cat-on-a-wire", "为了让一只猫好好坐着", "cat", "ninth-pixel"],
  ["one-free-slot", "最后一个空位，留给谁？", "bay", "white-sail-bay"],
  ["two-agents", "两个 AI 同时改我的代码", "trees", "tsukiori"],
  ["1440-cards", "做了 1440 张卡牌之后", "cards", "abyss"],
  ["the-ninth-pixel", "第九颗像素逃到哪里去了", "pixel", "ninth-pixel"],
] as const;
async function open(page: Page, index: number) {
  await page.goto("/notes/" + entries[index][0] + "/");
  await expect(page.locator(".cinema")).toHaveAttribute("data-ready", "true");
  const fig = page.locator("figure[data-illustration]");
  await expect(fig).toHaveAttribute("data-illustration", entries[index][2]);
  return fig;
}

const image = (fig: Locator) =>
  fig.locator("canvas").evaluate((el) => (el as HTMLCanvasElement).toDataURL());

test("notebook links, chapters, proof and project paths survive client navigation", async ({
  page,
}) => {
  const problems: string[] = [];
  page.on("response", (res) => {
    if (res.status() >= 400) problems.push(res.url());
  });
  page.on("pageerror", (e) => problems.push(e.message));
  await page.goto("/notes/?view=proof");
  const shelf = page.locator("article a");
  await expect(shelf).toHaveCount(6);
  const initial = await page.evaluate(() => performance.timeOrigin);
  const covers = await shelf
    .locator("canvas")
    .evaluateAll((els) => els.map((e) => (e as HTMLCanvasElement).toDataURL()));
  expect(new Set(covers).size).toBe(6);
  await page.getByRole("link", { name: entries[0][1], exact: true }).click();
  for (const [i, [slug, title, id, project]] of entries.entries()) {
    await expect(page).toHaveURL(new RegExp("/notes/" + slug + "/\\?view=proof$"));
    await expect(page.locator("main h1")).toHaveText(title);
    await expect(page.locator("main h1")).toBeFocused();
    await expect(page.locator("figure[data-illustration]")).toHaveAttribute(
      "data-illustration",
      id,
    );
    await expect(page.locator(".annotation")).toBeVisible();
    await expect(page.locator("article a[href^='/projects/']")).toHaveAttribute(
      "href",
      "/projects/" + project + "/?view=proof",
    );
    if (i === 0) {
      await page.getByRole("navigation", { name: "文章目录" }).getByText("菜单").click();
      await expect(page).toHaveURL(/\?view=proof#menu$/);
      await expect(page.locator("#menu")).toBeInViewport();
    }
    await page.getByRole("navigation", { name: "翻阅笔记" }).getByText("下一篇").click();
  }
  await expect(page.locator("main h1")).toHaveText(entries[0][1]);
  await page.getByRole("link", { name: /看作品/ }).click();
  await expect(page).toHaveURL(/projects\/ninth-pixel\/\?view=proof$/);
  await page.getByRole("link", { name: /为了让一只猫/ }).click();
  await expect(page.locator("main h1")).toHaveText(entries[1][1]);
  await page.getByRole("link", { name: "返回笔记列表" }).click();
  await expect(shelf).toHaveCount(6);
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(initial);
  expect(problems).toEqual([]);
});

test("notebook art works without taking a reader's place on Back", async ({ page }) => {
  await page.goto("/notes/");
  await expect(page.locator(".cinema")).toHaveAttribute("data-ready", "true");
  const entry = page.getByRole("link", { name: /1440/ });
  await entry.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => scrollY);
  await entry.click();
  await expect(page.locator("main h1")).toHaveText(entries[4][1]);
  await page.goBack();
  await expect(entry).toBeFocused();
  await expect
    .poll(() => page.evaluate((expected) => Math.abs(scrollY - expected), y))
    .toBeLessThan(4);
  await expect(entry).toBeInViewport();
  await entry.click();
  await page.getByRole("link", { name: "← 返回笔记", exact: true }).click();
  await expect(page).toHaveURL(/notes\/#note-cards$/);
  await expect(entry).toBeFocused();
  await expect(entry).toBeInViewport();
});

test("notebook wipe accepts dragging, keys and both endpoints", async ({ page }) => {
  const fig = await open(page, 0);
  const slider = fig.getByRole("slider");
  const halves = await image(fig);
  await slider.focus();
  await page.keyboard.press("Home");
  await expect(slider).toHaveValue("0");
  const right = await image(fig);
  expect(right).not.toEqual(halves);
  await page.keyboard.press("End");
  await expect(slider).toHaveValue("100");
  expect(await image(fig)).not.toEqual(right);
  await fig.getByText("左右对照").click();
  await expect(slider).toHaveValue("50");
  await expect.poll(() => image(fig)).toEqual(halves);
  await slider.scrollIntoViewIfNeeded();
  const b = (await slider.boundingBox())!;
  await page.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width * 0.27, b.y + b.height * 0.5, { steps: 4 });
  await page.mouse.up();
  expect(Number(await slider.inputValue())).toBeGreaterThan(23);
  expect(Number(await slider.inputValue())).toBeLessThan(32);
  await fig.getByText("只看新稿").click();
  await expect(slider).toHaveValue("0");
});

test("notebook drafting table anchors the final paws only", async ({ page }) => {
  const fig = await open(page, 1);
  const feet = () =>
    fig
      .locator("canvas")
      .evaluate((el) =>
        Array.from((el as HTMLCanvasElement).getContext("2d")!.getImageData(78, 75, 36, 6).data),
      );
  const paws = await feet();
  const original = await image(fig);
  const box = (await fig.locator("canvas").boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.52, box.y + box.height * 0.32);
  await expect(fig.getByText("松开手")).toBeVisible();
  expect(await image(fig)).not.toBe(original);
  expect(await feet()).toEqual(paws);
  await fig.getByText("松开手").click();
  await fig.getByText("草稿", { exact: true }).click();
  const draft = await feet();
  await fig.getByRole("button", { name: "摸摸头" }).click();
  expect(await feet()).not.toEqual(draft);
  await fig.getByText("坐稳", { exact: true }).click();
  await fig.getByRole("button", { name: "显示网格" }).focus();
  await page.keyboard.press("Space");
  await expect(fig.getByRole("button", { name: "收起网格" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await fig.getByText("系上围巾", { exact: true }).click();
  await fig.getByText("收起网格").click();
  expect(await feet()).toEqual(paws);
});

test("notebook cargo game explains the dead end, undo, and both red crates", async ({ page }) => {
  const fig = await open(page, 2);
  const dock = (name: string) => fig.getByRole("button", { name: new RegExp("^" + name) });
  const state = fig.getByRole("status");
  const start = await image(fig);
  await dock("右岸").click();
  await dock("寄放").click();
  await expect(state).toContainText("还没轮到");
  await dock("右岸").click();
  await expect(state).toContainText("卡住");
  await expect(dock("左岸")).toBeDisabled();
  await dock("退一步").click();
  await dock("退一步").click();
  expect(await image(fig)).toBe(start);
  await dock("提示").click();
  await expect(state).toContainText("左岸的红箱");
  for (const name of ["左岸", "左岸", "左岸", "右岸", "右岸", "寄放", "右岸"])
    await dock(name).click();
  await expect(state).toContainText("出港");
  await expect(fig.locator('[aria-current="step"]')).toHaveCount(0);
  await dock("重来").click();
  await expect(dock("寄放")).toBeDisabled();
  expect(await image(fig)).toBe(start);
});

test("notebook shared file keeps the last writer, split trees keep both", async ({ page }) => {
  const fig = await open(page, 3);
  const state = fig.getByRole("status");
  const saveA = fig.getByRole("button", { name: /A 存/ });
  const saveB = fig.getByRole("button", { name: /B 存/ });
  await saveB.click();
  await saveA.click();
  await expect(state).toContainText("文件里写着「手记」");
  const both = await image(fig);
  await fig.getByText("独立工作树", { exact: true }).click();
  await expect(state).toContainText(/A · 手记\s+B · 随笔/);
  expect(await image(fig)).not.toEqual(both);
  await fig.getByText("共用目录", { exact: true }).click();
  await saveB.click();
  await expect(state).toContainText("文件里写着「随笔」");
  await fig.getByText("重置").click();
  await expect(state).toContainText("文件里写着「笔记」");
});

test("notebook three pairs compare trigger, order and recipient", async ({ page }) => {
  const fig = await open(page, 4);
  const next = fig.getByRole("button", { name: /下一手|从头再玩/ });
  const flip = (name: string) => fig.getByRole("button", { name, exact: true }).click();
  await flip("弦月");
  await flip("炉火");
  await expect(next).toBeDisabled();
  await expect(fig.getByRole("status")).toContainText("回合结束");
  await flip("萤灯");
  await expect(next).toBeEnabled();
  await next.click();
  await flip("炉火");
  await flip("弦月");
  await next.click();
  await flip("萤灯");
  await flip("弦月");
  await expect(fig.getByRole("status")).toContainText("抓到了");
  await next.click();
  await expect(fig.locator("figcaption")).toContainText("第 1 手");
  await expect(fig.locator("button[aria-pressed=true]")).toHaveCount(0);
});

test("notebook projector counts the stray dot locally without changing the site's proof or tickets", async ({
  page,
}) => {
  const fig = await open(page, 5);
  const initial = await image(fig);
  const save = () => page.evaluate(() => localStorage.getItem("nineu.tickets.v1"));
  const before = await save();
  await fig.getByRole("button", { name: "借走红点" }).click();
  await expect(fig.getByRole("status")).toContainText("九颗");
  await fig.getByText("停机数一数").click();
  await expect(fig.getByRole("status")).toContainText("八颗");
  await expect(page.getByRole("checkbox", { name: "显示作者批注" })).not.toBeChecked();
  await fig.getByText("还给方阵").click();
  await fig.getByText("继续放映").click();
  expect(await image(fig)).toBe(initial);
  expect(await save()).toBe(before);
  await expect(page.locator(".next-scene")).toHaveAttribute("href", "/archive/#splice");
});

test("notebook all spreads work at narrow widths and without scripts", async ({
  page,
  browser,
  baseURL,
}) => {
  await page.setViewportSize({ width: 280, height: 634 });
  for (const [slug] of entries) {
    await page.goto("/notes/" + slug + "/?view=proof");
    await expect(page.locator(".cinema.proof")).toHaveAttribute("data-ready", "true");
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      slug,
    ).toBe(true);
  }
  const off = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await off.goto("/notes/");
  await off.getByRole("link", { name: "两个 AI 同时改我的代码" }).click();
  await expect(off.getByRole("heading", { name: /窗口在提交那一刻关了/ })).toBeVisible();
  const fallback = off.locator("article noscript p");
  await expect(fallback).toBeVisible();
  await expect(fallback).toContainText("这幅像素画需要 JavaScript");
  await expect(off.locator("article button:visible")).toHaveCount(0);
  await off.close();
});

test("notebook rapid input and reduced motion settle to the same cat print", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const fig = await open(page, 1);
  const original = await image(fig);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(async () => (await image(fig)) !== original).toBe(true);
  await fig.getByText("草稿", { exact: true }).click();
  await fig.getByText("坐稳", { exact: true }).click();
  await fig.getByText("系上围巾", { exact: true }).click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  // matchMedia dispatches its change event on the next rendering update.
  await expect.poll(async () => (await image(fig)) === original).toBe(true);
});

test("notebook desk lamp stays on its chain and leaves the proof switch alone", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/notes/?view=proof");
  await expect(page.locator(".cinema.proof")).toHaveAttribute("data-ready", "true");
  const lamp = page.getByRole("switch", { name: "书桌台灯" });
  const scene = page.locator("main header canvas[width='384']");
  const desk = () => scene.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
  const light = await desk();
  const bounds = (await scene.boundingBox())!;
  const chain = {
    x: bounds.x + (bounds.width * 311) / 384,
    y: bounds.y + (bounds.height * 50) / 96,
  };
  if (hasTouch) await page.touchscreen.tap(chain.x, chain.y);
  else await page.mouse.click(chain.x, chain.y);
  await expect(lamp).not.toBeChecked();
  await expect(page.getByRole("status")).toContainText("小爪印");
  await expect.poll(() => desk()).not.toBe(light);
  await expect(page.getByRole("checkbox", { name: "显示作者批注" })).toBeChecked();
  await lamp.focus();
  await page.keyboard.press("Space");
  await expect(lamp).toBeChecked();
  await expect.poll(async () => (await desk()) === light).toBe(true);
});
