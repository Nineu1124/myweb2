import { test, expect, type Page } from "@playwright/test";

async function ready(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator(".cinema")).toHaveAttribute("data-ready", "true");
  await page.evaluate(() => document.fonts.ready);
}

const article = "/notes/the-ninth-pixel/";
const pages = [
  "/",
  "/projects/",
  "/projects/tsukiori/",
  "/projects/white-sail-bay/",
  "/projects/lodestar/",
  "/projects/abyss/",
  "/projects/ninth-pixel/",
  "/projects/echoes/",
  "/projects/talking-bot/",
  "/about/",
  "/contact/",
  "/notes/",
  "/notes/delete-the-universe/",
  "/notes/a-cat-on-a-wire/",
  "/notes/one-free-slot/",
  "/notes/two-agents/",
  "/notes/1440-cards/",
  article,
  "/archive/",
  "/archive/after-hours/",
];
const logKey = "nineu.tickets.v1";
const toggle = (p: Page) => p.getByRole("checkbox", { name: "显示作者批注" });
const log = (p: Page) =>
  p.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? "null"), logKey);

for (const path of pages)
  test("standalone pixel type, usable controls and no overflow " + path, async ({ page }) => {
    const errors: string[] = [];
    page.on("response", (res) => {
      if (res.status() >= 400) errors.push(res.url());
    });
    page.on("pageerror", (error) => errors.push(error.message));
    await ready(page, path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.fonts.check("16px Zpix"))).toBe(true);
    const violations = await page.evaluate(() => {
      const issues: string[] = [];
      if (document.documentElement.scrollWidth > innerWidth) issues.push("overflows");
      for (const el of document.querySelectorAll<HTMLElement>("body *")) {
        if (!el.getClientRects().length || getComputedStyle(el).visibility === "hidden") continue;
        if (
          el.childNodes.length &&
          Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent?.trim()) &&
          !getComputedStyle(el).fontFamily.toLowerCase().includes("zpix")
        )
          issues.push("font " + el.tagName);
        if (el.matches("button,a,summary,.toggle") && !el.matches(".skip") && !el.closest("h2")) {
          const b = el.getBoundingClientRect();
          if (b.height < 43.9 || b.width < 43.9)
            issues.push("size " + el.className + " " + el.innerText);
        }
      }
      return issues;
    });
    expect(violations).toEqual([]);
    expect(errors).toEqual([]);
  });

test("menu switches sections without reloading the document", async ({ page }) => {
  await ready(page, "/");
  const start = await page.evaluate(() => performance.timeOrigin);
  if (
    process.env.PLAYWRIGHT_WEB_SERVER_COMMAND?.includes("static-server") ||
    (process.env.CI && !process.env.PLAYWRIGHT_WEB_SERVER_COMMAND)
  ) {
    // The static production build can warm all four menu destinations before input.
    await expect
      .poll(() =>
        page.evaluate(() => {
          const paths = performance
            .getEntriesByType("resource")
            .map((r) => new URL(r.name).pathname);
          return ["projects", "about", "notes", "contact"].every((key) =>
            paths.includes("/" + key + "/__next." + key + ".__PAGE__.txt"),
          );
        }),
      )
      .toBe(true);
  }
  const cover = () =>
    page
      .locator("canvas.land:not(.night)")
      .evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  const original = await cover();
  await page.locator("#projects").click();
  await expect(page.getByRole("heading", { level: 1, name: "作品集" })).toBeFocused();
  await page.locator('.section-nav a[href="/about/"]').click();
  await expect(page.getByRole("heading", { level: 1, name: "关于我" })).toBeFocused();
  await page.locator(".backlink").click();
  await expect(page.locator("#about")).toBeFocused();
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(start);
  expect((await cover()) === original).toBe(true);
});

test("each section icon and label open the correct real route on first activation", async ({
  page,
}) => {
  const failed: string[] = [];
  page.on("response", (r) => {
    if (r.status() >= 400) failed.push(r.url());
  });
  await ready(page, "/");
  for (const key of ["projects", "about", "notes", "contact"]) {
    const row = page.locator(".menu #" + key);
    await expect(row).toHaveAttribute("href", "/" + key + "/");
    const title = await row.locator("b").innerText();
    for (const target of [".section-icon", "b"]) {
      await row.locator(target).click();
      await expect(page).toHaveURL(new RegExp("/" + key + "/$"));
      await expect(page.getByRole("heading", { level: 1, name: title, exact: true })).toBeVisible();
      await page.goBack();
      await expect(row).toBeVisible();
    }
  }
  expect(failed).toEqual([]);
});

test("proof survives deep links, clean URLs, reloads and history", async ({ page }) => {
  await ready(page, "/");
  const before = await log(page);
  const historyLength = await page.evaluate(() => history.length);
  await page.locator(".toggle").click();
  await expect(toggle(page)).toBeChecked();
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  await page.locator("#projects").click();
  await expect(page).toHaveURL(/projects\/\?view=proof$/);
  await expect(page.locator(".annotation:visible")).toHaveCount(7);
  await expect(page.locator('#echoes a[href="https://github.com/Nineu1124/myweb"]')).toHaveCount(1);
  await page.reload();
  await expect(toggle(page)).toBeChecked();
  await page.locator("#echoes .anchor").click();
  await page.locator(".toggle").click();
  await expect(page).toHaveURL(/projects\/#echoes$/);
  await expect(page.locator(".annotation:visible")).toHaveCount(0);
  await page.goBack();
  await expect(toggle(page)).toBeChecked();
  await page.goBack();
  await expect(page).toHaveURL(/\/\?view=proof$/);
  expect(await log(page)).toBe(before);
});

test("proof modes are validated and never leak to external URLs", async ({ page }) => {
  await ready(page, "/archive/?tag=demo&view=proof&view=proof#tickets");
  await expect(toggle(page)).not.toBeChecked();
  await page.locator(".toggle").click();
  await expect(page).toHaveURL(/tag=demo&view=proof#tickets$/);
  await page.locator('.section-nav a[href^="/contact/"]').click();
  await expect(page).toHaveURL(/contact\/\?view=proof$/);
  await expect(page.locator(".addresses a").nth(1)).toHaveAttribute(
    "href",
    "https://github.com/Nineu1124/myweb2/issues/new",
  );
  await expect(page.getByText(/Issue 对所有人公开/)).toBeVisible();
  await page.goBack();
  await expect(toggle(page)).toBeChecked();
  await ready(page, "/archive/?view=unknown");
  await expect(toggle(page)).not.toBeChecked();
});
test("keyboard selection, help, shortcut preferences and focus return", async ({ page }) => {
  await ready(page, "/");
  const help = page.getByRole("button", { name: "怎么玩" });
  await page.locator("#projects").focus();
  await page.keyboard.press("ArrowUp");
  await expect(page.locator("#contact")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#projects")).toBeFocused();
  await help.click();
  const panel = page.getByRole("dialog");
  await expect(panel).toBeVisible();
  await expect(panel).toContainText("黑猫头像");
  await expect(panel).not.toContainText("星球");
  await expect(panel.getByRole("button", { name: "关闭" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(panel.getByRole("link")).toBeFocused();
  await panel.getByRole("checkbox", { name: /单键和数字暗号/ }).check();
  await page.keyboard.press("Escape");
  await expect(help).toBeFocused();
  await page.keyboard.press("?");
  await page.keyboard.type("1124");
  await expect(panel).toHaveCount(0);
  await page.reload();
  await expect(help).toBeVisible();
  await help.click();
  await expect(panel.getByRole("checkbox", { name: /单键和数字暗号/ })).toBeChecked();
  await panel.getByRole("checkbox", { name: /单键和数字暗号/ }).uncheck();
  await page.keyboard.press("Escape");
  await page.keyboard.press("?");
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(help).toBeFocused();
});

test("the three discoveries unlock the film, survive a reload and can be reset", async ({
  page,
}) => {
  await ready(page, "/archive/after-hours/");
  await expect(page.getByText("座位还空着。")).toBeVisible();
  await ready(page, "/");
  await page.locator(".moon").click();
  await expect(page.getByText("嘘。我也在看你。")).toBeVisible();
  await expect(page.locator(".moonticket")).toBeInViewport();
  expect(
    await page.locator(".moonticket").evaluate((el) => el.getBoundingClientRect().height),
  ).toBeLessThanOrEqual(45);
  expect(await log(page)).toBe(2);
  await page.locator(".toggle").click();
  await page.locator("button.grid").click();
  await expect(page.getByRole("dialog")).toContainText("我还在开关里");
  await page
    .getByRole("dialog")
    .getByRole("link", { name: /查看票根夹/ })
    .click();
  await expect(page.locator(".punched")).toHaveCount(2);
  await expect(page.locator(".premiere")).toHaveCount(0);
  for (const i of [0, 1, 1, 2]) await page.locator(".dial-row button").nth(i).click();
  await expect(page.locator(".punched")).toHaveCount(3);
  await expect(page.locator(".premiere")).toHaveAttribute("href", "/archive/after-hours/");
  await page.locator(".premiere").click();
  await expect(page).toHaveURL(/\/archive\/after-hours\/$/);
  await expect(page.locator(".subtitles")).toContainText("八名演员");
  await page.reload();
  await expect(page.locator(".subtitles")).toContainText("八名演员");
  for (let i = 0; i < 4; i++) await page.locator("button.action").click();
  await expect(page.locator(".subtitles")).toContainText("我一直坐在你旁边");
  await page.locator(".return").click();
  const clear = page.getByRole("button", { name: "清空票根", exact: true });
  await clear.click();
  await expect(page.getByRole("button", { name: "取消" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(clear).toBeFocused();
  expect(await log(page)).toBe(7);
  await clear.click();
  await page.getByRole("button", { name: "确认清空" }).click();
  await expect(page.getByText("本机票根已清空。")).toBeVisible();
  expect(await log(page)).toBeNull();
  await ready(page, "/archive/after-hours/");
  await expect(page.getByText("座位还空着。")).toBeVisible();
});
test("secret code is idempotent even after corrupt storage", async ({ page }) => {
  await ready(page, "/");
  await page.evaluate((key) => localStorage.setItem(key, "broken{"), logKey);
  await page.reload();
  await expect(page.locator(".toggle")).toBeVisible();
  await page.keyboard.type("1124");
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await log(page)).toBe(1);
  await page.keyboard.press("Escape");
  await page.keyboard.type("1124");
  expect(await log(page)).toBe(1);
});
test("session storage keeps tickets across routes when persistent storage is blocked", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("No local storage");
      },
    }),
  );
  await ready(page, "/");
  await page.locator(".moon").click();
  await ready(page, "/archive/");
  await expect(page.locator(".punched")).toHaveCount(1);
  await expect(page.locator(".privacy")).toContainText("当前标签页");
  await page.getByRole("button", { name: "清空票根", exact: true }).click();
  await page.getByRole("button", { name: "确认清空" }).click();
  await page.reload();
  await expect(page.locator(".punched")).toHaveCount(0);
  expect(await page.evaluate((key) => sessionStorage.getItem(key), logKey)).toBeNull();
});
test("no storage still shows the reward and indicates it is temporary", async ({ page }) => {
  await page.addInitScript(() => {
    for (const key of ["localStorage", "sessionStorage"])
      Object.defineProperty(window, key, {
        get() {
          throw new Error("Storage refused");
        },
      });
  });
  await ready(page, "/");
  await page.locator(".toggle").click();
  await page.locator(".whisper").click();
  await expect(page.getByRole("dialog")).toContainText("没有保存");
  await expect(page.getByRole("dialog")).toContainText("替身演员");
});
test("the edit controls, captions and print really change together", async ({ page }) => {
  await ready(page, "/archive/");
  const image = () =>
    page.locator(".negative").evaluate((c) => (c as HTMLCanvasElement).toDataURL());
  const before = await image();
  await page.locator(".strip-buttons button").first().focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".in-place")).toHaveCount(1);
  await expect.poll(image).not.toBe(before);
  await page.getByRole("button", { name: "要个提示" }).click();
  await expect(page.locator(".clue")).toContainText("左卷已经对齐");
  await page.getByRole("button", { name: "重新剪辑" }).click();
  await expect.poll(image).toBe(before);
  await page.locator(".toggle").click();
  await expect.poll(image).not.toBe(before);
});
test("previous bookmarks reach the new material", async ({ page }) => {
  await page.goto("/notes/how-this-ship-was-built/");
  await expect(page).toHaveURL(/notes\/the-ninth-pixel\/$/);
  await page.goto("/archive/w00/");
  await expect(page).toHaveURL(/archive\/$/);
});
test("no scripts exposes real pages and notes", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("nineu");
  await expect(page.locator(".choice")).toHaveCount(4);
  await expect(page.locator(".toggle")).toBeHidden();
  await page.getByRole("link", { name: "作品集" }).click();
  await expect(page.locator(".work")).toHaveCount(6);
  await page.locator("summary").filter({ hasText: "显示作者批注" }).last().click();
  await expect(page.getByText(/六章故事太长/).last()).toBeVisible();
  await page.goto("/archive/");
  await expect(page.getByText(/开启 JavaScript/)).toBeVisible();
  await context.close();
});

test("animated path can be interrupted without stray pixels", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await ready(page, "/");
  const positions = () =>
    page.locator(".choice").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
  const initial = await positions();
  await toggle(page).focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press("Space");
  await expect(toggle(page)).toBeChecked();
  await expect(page.locator(".fleck")).toHaveCount(0);
  expect(await positions()).toEqual(initial);
  await page.locator(".toggle").click();
  await page.locator("#notes").click();
  await expect(page.locator(".fleck")).toHaveCount(0);
  await expect(toggle(page)).not.toBeChecked();
});

test("small screens fit all links and preserve alignment", async ({ page }) => {
  await ready(page, "/");
  await page.locator(".moon").click();
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1024, 768],
    [1280, 720],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    const filing = page.locator(".foot .credit a");
    await expect(filing).toHaveAttribute("href", "https://beian.miit.gov.cn/");
    await expect(filing.locator("strong")).toHaveText("蜀ICP备2026041380号");
    const credit = await filing.evaluate((link) => {
      const number = link.querySelector("strong")!.getBoundingClientRect();
      const arrow = link.querySelector(".exit-arrow")!.getBoundingClientRect();
      return {
        below: number.top >= arrow.bottom,
        offset: Math.abs(
          (number.left + number.right) / 2 - document.documentElement.clientWidth / 2,
        ),
        fits: number.left >= 0 && number.right <= innerWidth,
      };
    });
    expect(credit.below && credit.fits).toBe(true);
    expect(credit.offset).toBeLessThan(1);
    const geometry = () =>
      page.locator(".choice").evaluateAll((els) =>
        els.map((e) => {
          const r = e.getBoundingClientRect();
          return [r.x, r.y, r.right, r.bottom];
        }),
      );
    if (width <= 440) {
      await expect
        .poll(() =>
          page.locator(".moon").evaluate((moon) => {
            const ticket = document.querySelector(".moonticket")!.getBoundingClientRect();
            return ticket.left >= moon.getBoundingClientRect().right;
          }),
        )
        .toBe(true);
    }
    const before = await geometry();
    for (const [x, y, right, bottom] of before) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(right).toBeLessThanOrEqual(width);
      expect(y).toBeGreaterThanOrEqual(0);
      if (height >= 568) expect(bottom).toBeLessThan(height);
    }
    await page.locator(".toggle").click();
    await page.evaluate(() => scrollTo(0, 0));
    expect(await geometry()).toEqual(before);
  }
});

test("forced colors and a failed canvas do not block navigation", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.addInitScript(() =>
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", { value: () => null }),
  );
  await ready(page, "/");
  await expect(page.locator(".brand h1 span")).toBeVisible();
  await page.locator("#about").click();
  await expect(page.getByRole("heading", { name: "关于我" })).toBeVisible();
});

test("history remembers the selected section and focus follows keyboard navigation", async ({
  page,
}) => {
  await ready(page, "/");
  await page.locator("#notes").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: "笔记", exact: true })).toBeFocused();
  await page.goBack();
  await expect(page.locator("#notes")).toBeFocused();
  await expect(page.locator("#notes")).toHaveClass(/on/);
});

test("missing page returns a true 404 with working routes", async ({ page }) => {
  const response = await page.goto("/not-a-real-reel/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  await page.getByRole("link", { name: "看作品集 →" }).click();
  await expect(page.locator(".work")).toHaveCount(6);
});

test("hidden prop dialogues change the drawing, restore focus and leave tickets alone", async ({
  page,
}) => {
  for (const [path, num] of [
    ["/about/", 1],
    ["/projects/", 3],
    ["/notes/", 1],
    ["/contact/", 1],
  ] as const) {
    await ready(page, path);
    const props = page.locator("button.prop");
    await expect(props).toHaveCount(num);
    for (let i = 0; i < num; i++) {
      const target = props.nth(i);
      await target.click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      const art = () =>
        dialog.locator("canvas").evaluate((el) => (el as HTMLCanvasElement).toDataURL());
      const before = await art();
      const phrase = await dialog.locator("p").innerText();
      await dialog.getByText("然后呢？").click();
      await expect(dialog.locator("p")).not.toHaveText(phrase);
      await expect.poll(art).not.toBe(before);
      await expect(dialog.getByRole("button", { name: /收好/ })).toBeInViewport();
      if (i) await page.keyboard.press("Escape");
      else await dialog.getByRole("button", { name: /收好/ }).click();
      await expect(target).toBeFocused();
    }
  }
  expect(await log(page)).toBeNull();
});

test("cassette, grid and switch always agree without awarding the ticket early", async ({
  page,
}) => {
  await ready(page, "/");
  await expect(page.locator(".tagline")).toHaveText("IDEAS IN MOTION");
  const mode = page.locator(".mode");
  await expect(mode).toHaveText("SIDE A");
  await page.locator("button.grid").click();
  await expect(toggle(page)).toBeChecked();
  await expect(mode).toHaveText("SIDE B");
  expect(await log(page)).toBeNull();
  await mode.focus();
  await page.keyboard.press("Enter");
  await expect(toggle(page)).not.toBeChecked();
  await expect(mode).toHaveText("SIDE A");
  await mode.click();
  await page.locator("button.grid").click();
  await expect(page.getByRole("dialog")).toContainText("替身演员");
  expect(await log(page)).toBe(1);
  await page.keyboard.press("Escape");
  await expect(page.locator("button.grid")).toBeFocused();
  await expect(page.locator(".fx,.fleck")).toHaveCount(0);
  await expect(page.locator(".foot nav a")).toHaveText("拼胶片");
});

test("menu, keyboard, pointer, switch and dialog play finite pixel effects", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await ready(page, "/");
  await page.evaluate(() => {
    document.addEventListener("animationstart", (ev) => {
      document.documentElement.dataset.effects =
        (document.documentElement.dataset.effects ?? "") + " " + ev.animationName;
    });
  });
  const motion = (re: RegExp) => expect(page.locator("html")).toHaveAttribute("data-effects", re);
  await page.locator("#notes").focus();
  await motion(/select-cursor|nudge/);
  await page.locator(".mode").click();
  await motion(/punch/);
  await expect(page.locator(".mode")).toHaveText("SIDE B");
  await page.getByRole("button", { name: "怎么玩" }).click();
  await motion(/unfold/);
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog")).toHaveCount(0);
  await expect(page.locator(".fx,.fleck")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "怎么玩" })).toBeFocused();
  await expect
    .poll(() =>
      page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length),
    )
    .toBe(0);
});

test("with motion on, dialogs and page links work without waiting for a reveal", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await ready(page, "/");
  // Pause effects so a timeout or animation-gated close cannot pass by luck.
  await page.addStyleTag({ content: "dialog[open] { animation-play-state: paused !important }" });
  await page.locator("#help").click();
  const modal = page.getByRole("dialog");
  await expect(modal).toBeVisible();
  expect(await modal.evaluate((el) => getComputedStyle(el).clipPath)).toBe("none");
  const closed = await modal.getByRole("button", { name: "关闭" }).evaluate(
    (button) =>
      new Promise<boolean>((resolve) => {
        (button as HTMLButtonElement).click();
        requestAnimationFrame(() => resolve(!document.querySelector("dialog[open]")));
      }),
  );
  expect(closed).toBe(true);
  await expect(page.locator("#help")).toBeFocused();
  await page.addInitScript(() => {
    window.addEventListener("pagereveal", (e) => {
      if ("viewTransition" in e && e.viewTransition)
        document.documentElement.dataset.transition = "started";
    });
  });
  await page.locator("#projects").click();
  await expect(page.locator(".cinema")).toHaveAttribute("data-ready", "true");
  await expect(page.locator("html")).not.toHaveAttribute("data-transition", "started");
  await page.locator("#ninth-pixel .work-open").click();
  await expect(page.locator(".study-keys")).toBeVisible();
  await page.addStyleTag({
    content: ".study-window canvas { animation-play-state: paused !important }",
  });
  await page.locator(".study-keys button").nth(1).click();
  await expect(page.locator(".study-window canvas")).toHaveCSS("clip-path", "none");
});

test("the cat crosses on navigation and never blocks the next action", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await ready(page, "/");
  const cut = page.locator(".cat-cut");
  await expect(cut).toHaveCount(0);
  await page.locator("#projects").click();
  await expect(page.getByRole("heading", { level: 1, name: "作品集" })).toBeFocused();
  await expect(cut).toHaveCSS("pointer-events", "none");
  const direction = () =>
    cut.evaluate((c: HTMLCanvasElement) => c.getContext("2d")?.getTransform().a);
  expect(await direction()).toBe(1);
  await page.locator('.section-nav a[href="/about/"]').click();
  await expect(page.getByRole("heading", { level: 1, name: "关于我" })).toBeFocused();
  await expect(page.locator('.section-cut[data-section="about"]')).toHaveCSS(
    "pointer-events",
    "none",
  );
  await expect(cut).toHaveCount(0);
  await page.locator(".backlink").click();
  await expect(page.locator("#about")).toBeFocused();
  expect(await direction()).toBe(-1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(cut).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator("#notes").click();
  await expect(cut).toHaveCount(1);
  await expect(cut).toHaveCount(0);
  await page.locator(".toggle").click();
  await expect(toggle(page)).toBeChecked();
  await expect(cut).toHaveCount(0);
});

test("section footer returns to the header without a second menu", async ({ page }) => {
  await ready(page, "/projects/?view=proof");
  await expect(page.locator(".section-nav a")).toHaveCount(4);
  const top = page.getByRole("link", { name: "回到顶部" });
  await top.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await top.click();
  await expect(page.locator("#top")).toBeFocused();
  await expect(page).toHaveURL(/\/projects\/\?view=proof#top$/);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator(".cat-cut")).toHaveCount(0);
});

test("reduced motion skips even brief effects, preserves detailed controls", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await ready(page, "/");
  await page.locator("#contact").focus();
  await page.locator(".mode").click();
  await expect(page.locator(".mode")).toHaveText("SIDE B");
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await expect(page.locator(".fx,.fleck")).toHaveCount(0);
  await page.locator(".foot nav a").click();
  await expect(page.locator(".ticket-link")).toBeVisible();
  await expect(page.locator(".cat-cut")).toHaveCount(0);
  await page.locator(".strip-buttons button").first().click();
  await expect(page.locator(".dial-row button").first()).toHaveAttribute("data-offset", "0");
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

const pixels = (page: Page, selector: string) =>
  page.locator(selector).evaluate((el) => (el as HTMLCanvasElement).toDataURL());

async function moving(page: Page, selector: string) {
  const before = await pixels(page, selector);
  // Sample inside the page. Repeated round trips can miss a short gesture
  // entirely when the Windows WebKit process is busy painting a frame.
  await page.waitForFunction(
    ({ selector, before }) => {
      const canvas = document.querySelector<HTMLCanvasElement>(selector);
      return canvas && canvas.toDataURL() !== before;
    },
    { selector, before },
    { polling: 100 },
  );
}
async function frozen(page: Page, selector: string) {
  const before = await pixels(page, selector);
  // Sample across several exposures of even the slowest 6 fps layer.
  await page.waitForTimeout(525);
  expect((await pixels(page, selector)) === before).toBe(true);
}

test("section icons animate once, stay distinct and respect reduced motion", async ({ page }) => {
  await ready(page, "/");
  const selectors = ["#projects", "#about", "#notes", "#contact"].map(
    (id) => id + " .section-icon",
  );
  const resting = await Promise.all(selectors.map((selector) => pixels(page, selector)));
  expect(new Set(resting).size).toBe(selectors.length);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const [i, selector] of selectors.entries()) {
    await page.locator(selector).evaluate((icon) => icon.closest("a")!.focus());
    await page.waitForFunction(
      ({ selector, before }) =>
        document.querySelector<HTMLCanvasElement>(selector)!.toDataURL() !== before,
      { selector, before: resting[i] },
      { polling: 30 },
    );
    await expect.poll(async () => (await pixels(page, selector)) === resting[i]).toBe(true);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator("#about").focus();
  await frozen(page, selectors[1]);
});

test("ambient sky moves independently, respects dialogs and live motion changes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await ready(page, "/");
  const base = await pixels(page, ".land:not(.night)");
  await moving(page, ".night");
  expect((await pixels(page, ".land:not(.night)")) === base).toBe(true);
  await page.getByRole("button", { name: "怎么玩" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await frozen(page, ".night");
  await page.keyboard.press("Escape");
  await moving(page, ".night");
  await page.locator(".mode").click();
  await expect(page.locator(".mode")).toHaveText("SIDE B");
  await moving(page, ".night");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(200);
  await frozen(page, ".night");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await moving(page, ".night");
  expect(await log(page)).toBeNull();
});

test("the projector starts when hidden and visible notifications arrive together", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    // Reproduce a browser batching the first layout and the final visible frame.
    window.IntersectionObserver = class extends IntersectionObserver {
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        super((entries, observer) => {
          const last = entries[entries.length - 1];
          if (last.target.matches(".negative") && last.isIntersecting) {
            const hidden = Object.create(last, { isIntersecting: { value: false } });
            callback([hidden, last], observer);
          } else callback(entries, observer);
        }, options);
      }
    };
  });
  await ready(page, "/archive/");
  await moving(page, ".negative");
});

test("ambient pause follows this tab across pages and survives a reload", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await ready(page, "/");
  const help = page.getByRole("button", { name: "怎么玩" });
  const pause = page.getByRole("checkbox", { name: "暂停待机动画" });
  await help.click();
  await pause.check();
  await page.keyboard.press("Escape");
  await expect(help).toBeFocused();
  await frozen(page, ".night");
  await page.reload();
  await help.click();
  await expect(pause).toBeChecked();
  await ready(page, "/archive/");
  await frozen(page, ".negative");
  await ready(page, "/");
  await help.click();
  await pause.uncheck();
  await page.keyboard.press("Escape");
  await moving(page, ".night");
  await ready(page, "/archive/");
  await moving(page, ".negative");
  await page.locator(".strip-buttons button").first().click();
  await expect(page.locator(".dial-row button").first()).toHaveAttribute("data-offset", "0");
  await page.waitForTimeout(350);
  await moving(page, ".negative");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(200);
  await frozen(page, ".negative");
});

test("ambient header and visible props wake up without pointer input", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await ready(page, "/contact/");
  await moving(page, ".night");
  await page.locator(".prop").scrollIntoViewIfNeeded();
  await moving(page, ".prop .sprite");
  await page.locator(".prop").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await frozen(page, "dialog .sprite");
});
