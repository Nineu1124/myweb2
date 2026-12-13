import { test, expect, type Page } from "@playwright/test";

// Headless Chromium normally hides classic scrollbars, masking modal layout shifts.
test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator(".cinema")).toHaveAttribute("data-ready", "true");
  await page.evaluate(() => document.fonts.ready);
}

test("all three shelf props keep the page and dialogue controls in place", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await open(page, "/projects/");
  const props = page.locator(".shelf-props .prop");
  await expect(props).toHaveCount(3);
  const positions = () =>
    page.locator(".reel-tools, .shelf-top h1, .shelf-props, .shelf .work").evaluateAll((items) =>
      items.map((el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        return [x, y, width, height];
      }),
    );
  const initial = await positions();
  const dialog = page.getByRole("dialog");
  const action = dialog.locator("button.action");
  for (const prop of await props.all()) {
    await prop.click();
    await expect(dialog).toBeVisible();
    expect(await positions()).toEqual(initial);
    const bounds = await dialog.boundingBox();
    const control = await action.boundingBox();
    await action.hover();
    expect(await dialog.boundingBox()).toEqual(bounds);
    await expect(action).toHaveCSS("color", "rgb(16, 15, 23)");
    await action.click();
    await expect(action).toContainText("收好");
    expect(await action.boundingBox()).toEqual(control);
    expect(await dialog.boundingBox()).toEqual(bounds);
    await action.click();
    await expect(prop).toBeFocused();
    expect(await positions()).toEqual(initial);
  }
});

test("cartridges keep their order, real links and hands-on examples", async ({ page }) => {
  await open(page, "/projects/?view=proof");
  const cards = page.locator(".shelf .work");
  const ids = ["tsukiori", "white-sail-bay", "lodestar", "abyss", "talking-bot", "ninth-pixel"];
  expect(await cards.evaluateAll((items) => items.map((el) => el.id))).toEqual(ids);
  await expect(page.locator(".patches a")).toHaveCount(2);
  await expect(page.locator("#white-sail-bay .cart-foot a")).toHaveAttribute(
    "href",
    "https://nineu1124.github.io/white-sail-bay/",
  );
  await expect(page.locator("#tsukiori .cart-foot a")).toHaveAttribute(
    "href",
    /releases\/tag\/v1.0.0-rc.8$/,
  );
  const buttons = page.locator(".bench-keys button");
  const outputs = page.locator(".case-bench output");
  await cards.first().locator(".work-open").click();
  await buttons.first().click();
  await expect(outputs.first()).toContainText("结果未知");
  await expect(outputs.last()).toContainText("暂存完成");
  await buttons.first().click();
  await expect(outputs.first()).toContainText("已提交");
  const next = page.locator(".study-nav a").last();
  await next.click();
  await expect(page.locator("main h1")).toHaveText("白帆湾");
  await expect(outputs).toContainText("左舷下沉");
  await buttons.first().click();
  await buttons.nth(1).click();
  await expect(outputs).toContainText("力矩 0");
  await next.click();
  await expect(page.locator("main h1")).toHaveText("Lodestar");
  await page.getByRole("button", { name: "RLCraft" }).click();
  await expect(outputs).toContainText("Java 8");
  await page.getByRole("button", { name: "ATM10" }).click();
  await expect(outputs).toContainText("Java 21");
  await next.click();
  await expect(page.locator("main h1")).toHaveText("深渊远征");
  for (let i = 0; i < 3; i++) await buttons.first().click();
  await expect(outputs).toHaveText(/生命 48\s+格挡 0\s+时间债务 1/);
  await page.locator(".study-trail a").first().click();
  await expect(page).toHaveURL(/projects\/[?]view=proof#abyss$/);
  await expect(page.locator("#abyss")).toBeFocused();
});

test("four different section cuts replace each other without delaying input", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await open(page, "/projects/");
  const start = await page.evaluate(() => performance.timeOrigin);
  const layer = page.locator(".section-cut");
  const shots = new Set<string>();
  for (const id of ["about", "notes", "contact", "projects"]) {
    await page.locator('.section-nav a[href="/' + id + '/"]').click();
    await expect(layer).toHaveAttribute("data-section", id);
    await expect(page.locator("main h1")).toBeFocused();
    await expect(layer).toHaveCSS("pointer-events", "none");
    await expect(page.locator(".cat-cut")).toHaveCount(0);
    shots.add(await layer.evaluate((el: HTMLCanvasElement) => el.toDataURL()));
  }
  expect(shots.size).toBe(4);
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(start);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(layer).toHaveCount(0);
  await page.locator('.section-nav a[href="/notes/"]').click();
  await expect(page).toHaveURL(/notes\/$/);
  await expect(page.locator(".section-cut,.cat-cut")).toHaveCount(0);
});

test("the observatory wing and aerial stay grounded on every cover", async ({ page }) => {
  await open(page, "/");
  const sky = page.locator(".land:not(.night)");
  for (const [width, height] of [
    [3817, 1852],
    [3440, 1440],
    [1920, 1080],
    [2205, 1751],
    [1193, 941],
    [390, 844],
    [1640, 760],
    [930, 470],
  ]) {
    await page.setViewportSize({ width, height });
    await expect
      .poll(
        () =>
          sky.evaluate((el: HTMLCanvasElement) => {
            const { width: w, height: h, clientWidth } = el;
            const small = clientWidth < 700;
            if (
              w !==
              Math.round(clientWidth / (small ? 2 : Math.max(2, Math.round(clientWidth / 500))))
            )
              return false;
            const scale = small ? (h < 355 ? 0.45 : 0.59) : Math.min(w / 460, h / 280);
            const center = Math.round(w * (small ? 0.815 : 0.86));
            const wing = center - Math.round(46 * scale);
            const ctx = el.getContext("2d")!;
            const columns = ctx.getImageData(wing, 0, Math.max(1, Math.floor(9 * scale)), h);
            const pixels = new Uint32Array(columns.data.buffer);
            const ink = pixels[pixels.length - 1];
            // Find the wing's long uninterrupted dark wall, then check every pixel below.
            for (let x = 0; x < columns.width; x++) {
              let wall = 0,
                found = false;
              for (let y = Math.floor(h * 0.6); y < h; y++) {
                if (pixels[y * columns.width + x] === ink) wall++;
                else if (found) return false;
                else wall = 0;
                if (wall >= Math.max(4, Math.floor(12 * scale))) found = true;
              }
              if (!found) return false;
            }
            // Locate the red beacon on the static layer. The right foot extends
            // beyond the main block and needs its own wall down to the ridge.
            const light = ctx.getImageData(center + Math.round(36 * scale), 0, 1, h).data;
            const red = light.findIndex(
              (r, i) => i % 4 === 0 && r === 255 && light[i + 1] === 133 && light[i + 2] === 123,
            );
            if (red < 0) return false;
            // From just below the platform to the bottom of the canvas.
            const start = red / 4 + Math.round(67 * scale);
            const support = ctx.getImageData(center + Math.round(43 * scale), start, 1, h - start);
            return new Uint32Array(support.data.buffer).every((pixel) => pixel === ink);
          }),
        { message: "continuous foreground under wing and aerial at " + width },
      )
      .toBe(true);
  }
});
