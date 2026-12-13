import { test, expect, type Page } from "@playwright/test";

async function visit(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator(".cinema")).toHaveAttribute("data-ready", "true");
}

test("room desk restores the selected project, link, focus and side on Back", async ({ page }) => {
  await visit(page, "/about/?view=proof");
  const desk = page.locator("#key-desk");
  const modal = page.getByRole("dialog");
  await desk.click();
  await modal.getByText("机器人", { exact: true }).click();
  const link = modal.getByRole("link", { name: /看看这个项目/ });
  await link.click();
  await expect(page).toHaveURL(/projects\/\?view=proof#talking-bot$/);
  await expect(page.locator("#talking-bot")).toBeFocused();
  await expect(page.getByText("← 回到房间的电脑")).toBeVisible();
  await page.goBack();
  await expect(modal).toContainText("小钉 AI");
  await expect(link).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(desk).toBeFocused();
  await expect(page).toHaveURL(/about\/\?view=proof$/);
  await page.goForward();
  await expect(modal).toContainText("小钉 AI");
  await link.click();
  await page.getByText("← 回到房间的电脑").click();
  await expect(modal).toContainText("小钉 AI");
  await page.reload();
  await expect(modal).toContainText("小钉 AI");
  await modal.getByRole("button", { name: "关闭" }).click();
  await expect(desk).toBeFocused();
  await expect(page.locator(".cinema.proof")).toBeVisible();
});

test("book, notes, splicer and ticket hints take the reader to the next unfinished step", async ({
  page,
}) => {
  await visit(page, "/about/");
  await page.locator("#key-books").click();
  await page.getByText(/翻开这本手记/).click();
  await expect(page.getByText("← 回到书架")).toBeVisible();
  const next = page.locator(".next-scene");
  await expect(next).toHaveAttribute("href", "/archive/#splice");
  await next.click();
  for (const i of [0, 1, 1, 2]) await page.locator(".dial-row button").nth(i).click();
  await expect(page.locator(".punched")).toHaveCount(1);
  await visit(page, "/notes/the-ninth-pixel/");
  await expect(next).toHaveAttribute("href", "/archive/#tickets");
  await next.click();
  await expect(page.locator("#splice.repaired")).toBeVisible();
  await page.locator(".tickets summary").first().click();
  await page.getByText(/翻到 B 面看空格/).click();
  await expect(page.locator("#pixel")).toBeFocused();
  await page.keyboard.press("Enter");
  await page.getByText(/查看票根夹/).click();
  await expect(page.locator(".punched")).toHaveCount(2);
  await page.locator(".tickets summary").click();
  await page.getByText(/去看看天空/).click();
  await expect(page.locator("#orb")).toBeFocused();
  await page.keyboard.press("Enter");
  await page.locator(".moonticket").click();
  await expect(page.locator(".punched")).toHaveCount(3);
  await visit(page, "/notes/the-ninth-pixel/?view=proof");
  await expect(next).toHaveAttribute("href", "/archive/after-hours/");
  await next.click();
  for (let i = 0; i < 4; i++) await page.locator("button.action").click();
  await expect(page.locator(".film-print")).toHaveAttribute(
    "href",
    "/about/?room=photo-6&view=proof#room",
  );
  await next.click();
  await expect(page.getByRole("dialog", { name: "零点来电" })).toBeVisible();
  await expect(page.locator(".cinema.proof")).toBeVisible();
  await expect(page.locator(".inventory")).toContainText("2 / 9");
});

test("section navigation, direct entry, and home agree on orientation", async ({ page }) => {
  await visit(page, "/about/?room=unknown");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const nav = page.getByRole("navigation", { name: "栏目", exact: true });
  await expect(nav.locator("a")).toHaveText(["作品集", "关于我", "笔记", "联系我"]);
  await page.locator(".toggle").click();
  await nav.getByText("作品集").click();
  await expect(nav.locator('[aria-current="page"]')).toHaveText("作品集");
  await page.locator(".next-scene").click();
  await expect(nav.locator('[aria-current="location"]')).toHaveText("笔记");
  await nav.getByRole("link", { name: "返回笔记列表" }).click();
  await expect(page).toHaveURL(/notes\/\?view=proof$/);
  await page.locator(".backlink").click();
  await expect(page.locator("#notes")).toBeFocused();
  await expect(page.locator("#notes")).toHaveClass(/on/);
  await page.locator(".perch").click();
  await page.getByText("打开房间里的游戏机 →").click();
  await expect(page.getByRole("dialog", { name: "零点来电" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#key-game")).toBeFocused();
});

test("a cartridge ending brings its postcard or soundtrack back to the room", async ({ page }) => {
  for (const [ending, object, text] of [
    [1, "photo-2", "最后一趟车"],
    [2, "record", "趁灯还亮着"],
  ] as const) {
    await visit(page, "/about/?room=game");
    await expect(page.locator(".cartridge")).toBeVisible();
    await page.evaluate((ending) => {
      const game = JSON.parse(sessionStorage.getItem("nineu.zero.v1")!);
      sessionStorage.setItem("nineu.zero.v1", JSON.stringify({ ...game, stage: "end", ending }));
    }, ending);
    await page.reload();
    await page.locator(".cartridge .cat-route").click();
    await expect(page).toHaveURL(new RegExp("room=" + object + "$"));
    await expect(page.getByRole("dialog")).toContainText(text);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
});

test("section nav stays in one row with the cat present and both tape sides", async ({ page }) => {
  await visit(page, "/about/?room=cat");
  await page.getByText("跟我走", { exact: true }).click();
  await page.getByRole("button", { name: "关闭" }).click();
  await expect(page.locator(".following")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [277, 320, 336, 375, 768, 940, 941, 1024, 1280]) {
    await page.setViewportSize({ width, height: 740 });
    await page.locator(".toggle").click();
    const layout = await page.locator(".section-nav a").evaluateAll((links) => {
      const positions = links.map((link) => link.getBoundingClientRect());
      const titlesFit = links.every((link) => {
        const range = new Range();
        range.selectNodeContents(link.lastChild!);
        return range.getClientRects().length === 1;
      });
      return (
        titlesFit &&
        positions.every(
          (rect, i) =>
            rect.y === positions[0].y &&
            rect.height >= 44 &&
            rect.width >= 44 &&
            rect.left >= (positions[i - 1]?.right ?? 0) &&
            rect.right <= innerWidth,
        ) &&
        document.documentElement.scrollWidth <= innerWidth
      );
    });
    expect(layout, "navigation width " + width).toBe(true);
  }
});
