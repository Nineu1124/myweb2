import { test, expect, type Locator, type Page } from "@playwright/test";

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator(".cinema")).toHaveAttribute("data-ready", "true");
  await page.evaluate(() => document.fonts.ready);
}
async function close(page: Page) {
  await page.getByRole("button", { name: "关闭" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

async function checkHighlight(button: Locator) {
  // Sample the click frame directly. A retry would miss the transient shadow.
  const style = await button.evaluate((el) => {
    const css = getComputedStyle(el);
    return [css.animationName, css.textShadow, css.color, css.backgroundColor];
  });
  expect(style[0]).not.toContain("register");
  expect(style.slice(1)).toEqual(["none", "rgb(16, 15, 23)", "rgb(246, 239, 216)"]);
}

test("studio highlights stay sharp while ordinary buttons retain the register effect", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await open(page, "/");
  await page.locator(".tape").click();
  const night = page.getByRole("button", { name: "夜晚", exact: true });
  await night.hover();
  await expect(night).toHaveCSS("animation-name", /register/);
  await night.click();
  await checkHighlight(night);
  await close(page);

  await page.locator(".perch").click();
  for (let i = 0; i < 3; i++) await page.getByText("摸摸头").click();
  const photo = page.locator(".cat-actions button").last();
  await photo.focus();
  await photo.press("Enter");
  await expect(photo).toHaveText("收起照片");
  await checkHighlight(photo);
});

test("the menu, close-up, ticket taker and attic share the same cat", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-14T12:00:00+08:00"));
  // Compare the eyes, ear tips, nose and scarf at native pixel centers.
  // Leave the outline free to pick up the light in each scene.
  const face = (selector: string, x: number, y: number, scale = 1) =>
    page.locator(selector).evaluate(
      (canvas: HTMLCanvasElement, origin) => {
        const ctx = canvas.getContext("2d")!;
        const sample = (col: number, row: number) => {
          const px = origin.x + Math.floor((col + 0.5) * origin.scale);
          const py = origin.y + Math.floor((row + 0.5) * origin.scale);
          return Array.from(ctx.getImageData(px, py, 1, 1).data);
        };
        return [
          sample(3, 2), sample(12, 2),
          sample(5, 6), sample(6, 7), sample(10, 8), sample(11, 6),
          sample(8, 9), sample(8, 12), sample(4, 13),
        ];
      },
      { x, y, scale },
    );
  await open(page, "/");
  const portrait = await face("#about .section-icon", 2, 1);
  expect(portrait[0]).not.toEqual(portrait[3]);
  await page.locator(".perch").click();
  expect(await face(".pet-frame canvas", 68, 5, 2)).toEqual(portrait);
  await open(page, "/about/");
  expect(await face(".prop .sprite", 13, 5)).toEqual(portrait);
  await page.locator(".attic canvas").scrollIntoViewIfNeeded();
  expect(await face(".attic canvas", 211, 119)).toEqual(portrait);
});

test("petting the cat changes its expression without lifting its paws", async ({ page }) => {
  await open(page, "/");
  await page.locator(".perch").click();
  const picture = page.locator(".pet-frame canvas");
  const pose = () =>
    picture.evaluate((canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d")!;
      const strip = (y: number, h: number) =>
        Array.from(ctx.getImageData(0, y, canvas.width, h).data);
      return { face: strip(8, 20), feet: strip(46, 5) };
    });
  const sitting = await pose();
  await page.getByText("摸摸头").click();
  const happy = await pose();
  expect(happy.face).not.toEqual(sitting.face);
  expect(happy.feet).toEqual(sitting.feet);
});

test("studio cat links keep separate touch targets at desktop and phone widths", async ({ page }) => {
  await open(page, "/");
  await page.locator(".perch").click();
  const routes = page.locator(".visit .cat-route");
  await expect(routes).toHaveCount(1);
  for (let i = 0; i < 3; i++) await page.getByText("摸摸头").click();
  await expect(routes).toHaveCount(2);
  await expect(routes.first()).toHaveAttribute("href", "/about/?room=photo-4#room");
  await expect(routes.last()).toHaveAttribute("href", "/about/?room=game#room");
  for (const width of [1440, 390, 360]) {
    await page.setViewportSize({ width, height: 844 });
    const [a, b] = await routes.evaluateAll((links) =>
      links.map((link) => link.getBoundingClientRect().toJSON()),
    );
    expect(Math.min(a.height, b.height)).toBeGreaterThanOrEqual(44);
    if (width === 1440) {
      expect(a.top).toBe(b.top);
      expect(b.left - a.right).toBeGreaterThanOrEqual(16);
    } else {
      expect(b.top - a.bottom).toBeGreaterThanOrEqual(8);
      expect(Math.max(a.right, b.right)).toBeLessThanOrEqual(width);
    }
  }
});

test("studio uses a single text node for each two-digit control number", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("nineu.room.v1", JSON.stringify({ endings: 7 })),
  );
  const checkNumber = async (button: Locator, number: string, title: string) => {
    const label = button.locator("small");
    expect(await label.evaluate((el) => Array.from(el.childNodes, (n) => n.nodeValue))).toEqual([
      number,
    ]);
    // Narrow layouts hide some numeric prefixes.
    await expect(button).toHaveAccessibleName((await label.isVisible()) ? number + " " + title : title);
  };
  await open(page, "/about/");
  await checkNumber(page.locator("#key-books"), "01", "书架");
  await page.locator("#key-record").click();
  await checkNumber(page.locator(".tunes button").nth(2), "03", "猫的二重奏");
  await open(page, "/projects/ninth-pixel/");
  await checkNumber(page.locator(".study-keys button").first(), "01", "片名");
});

test("studio sky syncs across the cover and room, music and effects default on", async ({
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
  if (await page.evaluate(() => !!window.AudioContext)) {
    await expect(modal.getByRole("button", { name: "音乐和音效", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(modal.getByRole("slider")).toHaveValue("45");
    await expect(modal).toContainText("正在播放");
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

test("tape preserves explicit mute and effects-only, and never shows playback at zero volume", async ({
  page,
}) => {
  await open(page, "/");
  test.skip(!(await page.evaluate(() => !!window.AudioContext)), "No Web Audio");
  const tape = page.locator(".tape");
  const modal = page.getByRole("dialog");
  await tape.click();
  const slider = modal.getByRole("slider");
  await slider.press("Home");
  await expect(modal).toContainText("音量为零");
  await expect(tape.locator(".levels")).toHaveCount(0);
  await slider.press("ArrowRight");
  await expect(modal).toContainText("正在播放");
  for (const name of ["仅音效", "静音"]) {
    const button = modal.getByRole("button", { name, exact: true });
    await button.click();
    await open(page, "/");
    await tape.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(tape.locator(".levels")).toHaveCount(0);
  }
});

test("tape keeps the postcard and all controls in view on short screens", async ({ page }) => {
  await open(page, "/");
  await page.locator(".tape").click();
  const panel = page.getByRole("dialog");
  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height });
    await expect
      .poll(() =>
        panel.evaluate((el) => el.scrollWidth - el.clientWidth + el.scrollHeight - el.clientHeight),
      )
      .toBe(0);
    const card = await panel.locator(".postcard").boundingBox();
    expect(Math.abs(card!.height - (card!.width * 58) / 168)).toBeLessThan(1);
  }
  const active = panel.locator('.deck-row [aria-pressed="true"]').first();
  const restingColor = await active.evaluate((el) => getComputedStyle(el).color);
  await active.hover();
  await expect(active).toHaveCSS("color", restingColor);
});

test("tape waits for a gesture when autoplay is blocked", async ({ page }) => {
  test.skip(!(await page.evaluate(() => !!window.AudioContext)), "No Web Audio");
  await page.addInitScript(() => {
    const NativeAudio = window.AudioContext;
    let locked = true;
    let activated = false;
    window.addEventListener(
      "keydown",
      () => {
        activated = true;
      },
      { capture: true, once: true },
    );
    window.AudioContext = class extends NativeAudio {
      get state() {
        return locked ? ("suspended" as const) : super.state;
      }
      resume() {
        if (!activated) return Promise.reject(new Error("Waiting for user input"));
        return super.resume().then(() => {
          locked = false;
          this.dispatchEvent(new Event("statechange"));
        });
      }
    };
  });
  await open(page, "/");
  await page.locator(".tape").click();
  await expect(page.locator(".mixer")).toContainText("轻触启用");
  await expect(page.locator(".levels")).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(page.locator(".mixer")).toContainText("正在播放");
});

test("tape does not claim to play without Web Audio", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "AudioContext", { value: undefined }),
  );
  await open(page, "/");
  await page.locator(".tape").click();
  await expect(page.locator(".mixer [role=status]")).toHaveText("浏览器没有可用的声音输出。");
  await expect(page.getByRole("button", { name: "静音", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".levels")).toHaveCount(0);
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
  const next = page.getByText("带它出去 →");
  await next.hover();
  await checkHighlight(next);
  await next.click();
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
  await expect(page.locator(".cartridge .cat-route")).toHaveCSS("margin-top", "12px");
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
