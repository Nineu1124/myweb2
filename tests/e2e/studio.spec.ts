import { test, expect, type Page } from "@playwright/test";

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator(".cinema")).toHaveAttribute("data-ready", "true");
  await page.evaluate(() => document.fonts.ready);
}
async function close(page: Page) {
  await page.getByRole("button", { name: "关闭" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}
test("studio sky syncs across the cover and room, tape only starts by request", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!window.AudioContext) return;
    let count = 0;
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when?: number) {
      document.documentElement.dataset.tones = String(++count);
      start.call(this, when);
    };
  });
  await open(page, "/");
  const tones = async () => Number(await page.locator("html").getAttribute("data-tones"));
  expect(await tones()).toBe(0);
  const modal = page.getByRole("dialog");
  await page.locator(".tape").click();
  for (const [key, name] of [
    ["day", "白天"],
    ["dawn", "清晨"],
    ["dusk", "黄昏"],
    ["night", "夜晚"],
  ]) {
    await modal.getByRole("button", { name, exact: true }).click();
    await expect(page.locator(".cinema")).toHaveAttribute("data-phase", key);
  }
  expect(await tones()).toBe(0);
  await modal.getByText("音乐和音效", { exact: true }).click();
  if (await page.evaluate(() => !!window.AudioContext)) {
    await expect.poll(tones).toBeGreaterThan(4);
    await modal.getByRole("button", { name: /趁灯还亮着/ }).click();
    await expect(modal.getByRole("button", { name: /趁灯还亮着/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await modal.getByRole("slider").press("ArrowRight");
    await expect(modal.getByRole("slider")).toHaveValue("50");
    await modal.getByRole("button", { name: "静音", exact: true }).click();
    expect(await tones()).toBeGreaterThan(4);
  } else {
    await expect(modal.getByRole("status")).toHaveText("浏览器没有可用的声音输出。");
    await expect(modal.getByRole("button", { name: "静音", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }
  await close(page);
  const tonesWhenMuted = await tones();
  await page.locator("#about").click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page.locator(".cinema")).toHaveAttribute("data-phase", "night");
  expect(await tones()).toBe(tonesWhenMuted);
  await page.getByRole("button", { name: "查看窗户" }).click();
  await modal.getByText("随时间", { exact: true }).click();
  await expect(modal).toContainText("当地时间");
});

test("studio eight objects open with distinct content and restore focus", async ({ page }) => {
  await open(page, "/about/");
  const titles = [
    "翻开的那一页",
    "桌边的日历",
    "从这里看出去",
    "三张像素相片",
    "零点来电",
    "最近打开",
    "黑猫的窝",
    "唱片架",
  ];
  for (const [i, name] of titles.entries()) {
    const button = page.locator(".object-key").nth(i);
    await button.click();
    await expect(page.getByRole("dialog", { name })).toBeVisible();
    if (i === 3) {
      await page.getByRole("button", { name: "03", exact: true }).click();
      await expect(page.getByRole("dialog")).toContainText("灯塔");
    }
    await close(page);
    await expect(button).toBeFocused();
  }
});

test("studio cat remembers the photo, follows a new page and can stay behind", async ({ page }) => {
  await open(page, "/");
  await page.locator(".perch").click();
  const pet = page.getByText("摸摸头");
  for (let i = 0; i < 3; i++) await pet.click();
  await page.getByText("看照片").click();
  await expect(page.getByRole("dialog")).toContainText("两盘磁带");
  await page.getByText("跟我走").click();
  await close(page);
  await page.locator("#projects").click();
  await page.locator(".following").click();
  await expect(page.getByRole("dialog")).toContainText("老朋友");
  await page.getByText("留在这里").click();
  await close(page);
  await expect(page.locator(".following")).toHaveCount(0);
  await open(page, "/");
  await page.locator(".perch").click();
  await expect(page.getByText("看照片")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("nineu.tickets.v1"))).toBeNull();
});

test("studio cartridge resumes, solves all chapters and tracks all three endings", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await open(page, "/about/");
  const play = page.getByRole("button", { name: "查看游戏机" });
  await play.click();
  const tiles = page.locator(".patchbay button");
  await tiles.nth(0).dragTo(tiles.nth(2));
  await expect(tiles.nth(0)).toHaveAttribute("aria-label", /右下/);
  await page.getByRole("button", { name: "复位" }).click();
  for (const i of [0, 2, 3, 4, 6, 8]) await tiles.nth(i).click();
  await page.getByText("带它出去 →").click();
  await expect(page.locator(".maze")).toBeVisible();
  await page.getByRole("button", { name: "向右" }).click();
  await close(page);
  await page.reload();
  await play.click();
  await expect(page.locator(".game-frame")).toContainText("2 , 1");
  async function walk(steps: string) {
    for (const s of steps) await page.keyboard.press(s);
  }
  await walk("dssddwwdddssdddd");
  const options = page.locator(".phone-keys button");
  await expect(options.nth(2)).toBeDisabled();
  await options.nth(0).click();
  await expect(page.getByRole("dialog")).toContainText("回到第九格");
  await page.getByText("重拨电话").click();
  await options.nth(1).click();
  await expect(page.getByRole("dialog")).toContainText("出走");
  await page.getByText("重走迷宫").click();
  await walk("ssssddwwdddssdddaaawwawwdddssdddd");
  await options.nth(2).click();
  await expect(page.getByRole("dialog")).toContainText("合奏");
  await expect(page.getByRole("dialog")).toContainText("■ ■ ■");
  await page.getByText(/从头再玩/).click();
  await expect(tiles).toHaveCount(9);
  await close(page);
  await play.click();
  await expect(page.getByRole("dialog")).toContainText("■ ■ ■");
});

test("studio storage denial still permits the room, sky and game", async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ["sessionStorage", "localStorage"])
      Object.defineProperty(window, name, {
        get() {
          throw Error("restricted");
        },
      });
  });
  await open(page, "/about/");
  await page.getByRole("button", { name: "查看猫窝" }).click();
  await page.getByText("摸摸头").click();
  await expect(page.getByRole("dialog")).toContainText("没有保存");
  await close(page);
  await page.getByRole("button", { name: "查看游戏机" }).click();
  await expect(page.locator(".patchbay button")).toHaveCount(9);
  await close(page);
  await page.getByRole("button", { name: "查看窗户" }).click();
  await page.getByText("黄昏", { exact: true }).click();
  await expect(page.locator(".cinema")).toHaveAttribute("data-phase", "dusk");
});
