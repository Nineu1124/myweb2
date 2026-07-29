import {
  expect,
  test,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";

type Box = { x: number; y: number; width: number; height: number };

const ROUTES = [
  { path: "/", label: "home", landmark: "#main-content" },
  { path: "/about/", label: "about", landmark: ".section-title-block" },
  { path: "/projects/", label: "projects", landmark: ".section-title-block" },
  { path: "/notes/", label: "notes", landmark: ".section-title-block" },
  {
    path: "/notes/how-this-ship-was-built/",
    label: "build-note",
    landmark: ".section-title-block",
  },
  { path: "/contact/", label: "contact", landmark: ".section-title-block" },
  { path: "/archive/", label: "archive", landmark: ".archive-record-card" },
] as const;

test.beforeEach(async ({ page }) => {
  // Skip the one-per-session boot film without changing production code. The
  // reduced-motion project setting also keeps screenshots and geometry stable.
  await page.addInitScript(() => {
    window.sessionStorage.setItem("nineu-boot-seen", "yes");
  });
});

async function waitForStablePage(page: Page) {
  await page.waitForLoadState("domcontentloaded");
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await expect(page.locator(".boot-sequence")).toBeHidden({ timeout: 3_000 });
}

async function expectNoHorizontalOverflow(page: Page, route: string) {
  const overflow = await page.evaluate(() => {
    const viewport = document.documentElement.clientWidth;
    const content = Math.max(
      document.documentElement.scrollWidth,
      document.body.scrollWidth,
    );
    return Math.max(0, Math.ceil(content - viewport));
  });
  expect(overflow, `${route} has ${overflow}px of horizontal overflow`).toBeLessThanOrEqual(1);
}

async function visibleBox(locator: Locator, label: string): Promise<Box> {
  await expect(locator, `${label} should be visible`).toBeVisible();
  const box = await locator.boundingBox();
  expect(box, `${label} should have a layout box`).not.toBeNull();
  return box as Box;
}

function intersectionArea(a: Box, b: Box) {
  const width = Math.max(
    0,
    Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x),
  );
  const height = Math.max(
    0,
    Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y),
  );
  return width * height;
}

async function expectNoOverlap(
  first: Locator,
  second: Locator,
  label: string,
  tolerance = 1,
) {
  const [a, b] = await Promise.all([
    visibleBox(first, `${label} (first)`),
    visibleBox(second, `${label} (second)`),
  ]);
  expect(
    intersectionArea(a, b),
    `${label} overlap: ${JSON.stringify({ first: a, second: b })}`,
  ).toBeLessThanOrEqual(tolerance);
}

async function expectInsideViewport(
  locator: Locator,
  page: Page,
  label: string,
) {
  const box = await visibleBox(locator, label);
  const viewport = page.viewportSize();
  expect(viewport, "viewport should be configured").not.toBeNull();
  const { width, height } = viewport!;
  expect(box.x, `${label} crosses the left edge`).toBeGreaterThanOrEqual(-1);
  expect(box.y, `${label} crosses the top edge`).toBeGreaterThanOrEqual(-1);
  expect(box.x + box.width, `${label} crosses the right edge`).toBeLessThanOrEqual(
    width + 1,
  );
  expect(
    box.y + box.height,
    `${label} crosses the bottom edge`,
  ).toBeLessThanOrEqual(height + 1);
}

async function expectTextPainted(locator: Locator, label: string) {
  const result = await locator.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const rect = range.getBoundingClientRect();
    const x = rect.x + rect.width / 2;
    const y = rect.y + rect.height / 2;
    const hit = document.elementFromPoint(x, y);
    return {
      painted: Boolean(
        hit &&
          (hit === element || element.contains(hit)),
      ),
      rect: {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
      },
      hit: hit?.className || hit?.tagName || null,
    };
  });
  expect(
    result.painted,
    `${label} is present in DOM but clipped/covered: ${JSON.stringify(result)}`,
  ).toBe(true);
}

async function attachViewportScreenshot(
  page: Page,
  testInfo: TestInfo,
  label: string,
) {
  await testInfo.attach(`${label}-${testInfo.project.name}`, {
    body: await page.screenshot({
      animations: "disabled",
      caret: "hide",
      fullPage: false,
    }),
    contentType: "image/png",
  });
}

for (const route of ROUTES) {
  test(`${route.label} renders without viewport overflow`, async ({
    page,
  }, testInfo) => {
    await page.goto(route.path);
    await waitForStablePage(page);

    await expect(page.locator(route.landmark).first()).toBeVisible();
    await expect(page.locator("main").first()).toBeVisible();
    await expectNoHorizontalOverflow(page, route.path);
    await attachViewportScreenshot(page, testInfo, route.label);
  });
}

test("home HUD keeps its primary controls visible and separated", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await waitForStablePage(page);

  const cockpit = page.locator(".cockpit-hud");
  if (!(await cockpit.isVisible())) {
    await expect(page.locator(".cockpit-hud")).toBeHidden();
    const mobileDock = page.locator(".mobile-dock");
    const missionGrid = page.locator(".mobile-mission-grid");
    await expectInsideViewport(mobileDock, page, "mobile dock");
    await expect(missionGrid).toBeVisible();
    await expect(page.locator(".mobile-console-trigger")).toBeVisible();
    await expect(page.locator(".mobile-instruction-trigger")).toBeVisible();
    await expectNoOverlap(
      page.locator(".mobile-console-trigger"),
      page.locator(".mobile-instruction-trigger"),
      "mobile console and help actions",
    );
    return;
  }

  const clock = page.locator(".hud-left-footer .hud-clock");
  const quickNavigation = page.locator(
    ".hud-left-footer > .hud-controls",
  );
  const help = page.locator(".help-panel");
  const auxiliaryNavigation = page.locator(".controls-right");

  await expectInsideViewport(clock, page, "HUD clock");
  await expectInsideViewport(quickNavigation, page, "quick navigation");
  await expectInsideViewport(page.locator(".hud-console"), page, "world console");
  await expectInsideViewport(help, page, "help panel");
  await expectInsideViewport(
    auxiliaryNavigation,
    page,
    "auxiliary navigation",
  );
  await expectNoOverlap(
    quickNavigation,
    clock,
    "quick navigation and HUD clock",
  );
  await expectNoOverlap(help, auxiliaryNavigation, "help panel and its controls");

  if (testInfo.project.name === "desktop") {
    const external = page.locator(".external-links");
    await expectInsideViewport(external, page, "external links");
    await expectNoOverlap(external, help, "external links and help panel");
    for (const label of ["GH", "NT", "PR"]) {
      await expectTextPainted(
        page.locator(".external-links a", { hasText: label }),
        `External Links ${label}`,
      );
    }
  } else {
    await expect(page.locator(".external-links")).toBeHidden();
  }
});

test("instruction dialog traps focus, closes with Escape, and restores focus", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "desktop HUD interaction");
  await page.goto("/");
  await waitForStablePage(page);

  const trigger = page.locator(".help-instruction-trigger");
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "操作说明" });
  await expect(dialog).toBeVisible();
  await expect(page.locator(".instruction-close")).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  await expect
    .poll(() =>
      dialog.evaluate((element) => element.contains(document.activeElement)),
    )
    .toBe(true);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("world console traps focus, closes with Escape, and restores focus", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "desktop HUD interaction");
  await page.goto("/");
  await waitForStablePage(page);

  const trigger = page.locator(".hud-console");
  await trigger.click();
  const dialog = page.locator(".world-console-dialog[role='dialog']");
  await expect(dialog).toBeVisible();
  await expect(page.locator(".console-close")).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  await expect
    .poll(() =>
      dialog.evaluate((element) => element.contains(document.activeElement)),
    )
    .toBe(true);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("archive directory supports Escape, focus restore, and keyboard world switching", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "desktop archive interaction");
  await page.goto("/archive/");
  await waitForStablePage(page);

  const archive = page.locator(".archive-experience");
  await expect(archive).toHaveAttribute("data-world", "soup");
  await page.keyboard.press("ArrowRight");
  await expect(archive).toHaveAttribute("data-world", "horizon");

  const trigger = page.locator(".archive-menu-button");
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "WORLD DIRECTORY" });
  await expect(dialog).toBeVisible();
  await expect(page.locator(".directory-header button")).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});
