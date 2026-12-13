import { test, expect, type Page } from "@playwright/test";

async function visit(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator(".cinema")).toHaveAttribute("data-ready", "true");
  await page.evaluate(() => document.fonts.ready);
}
async function fit(page: Page) {
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        [...document.querySelectorAll("dialog[open],.short,.album,.chronicle")].every(
          (x) => x.scrollWidth <= x.clientWidth + 1,
        ),
    ),
  ).toBe(true);
}
async function capture(page: Page, title: string) {
  if (process.env.NINEU_PREVIEW)
    await page.screenshot({
      path: "qa/screening/" + test.info().project.name + "-" + title + ".png",
      animations: "disabled",
    });
}
test("the three studies reward separate shelf models, photo links and a removable wall print", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await visit(page, "/projects/?view=proof");
  await page.locator("#ninth-pixel .work-open").click();
  for (const [i, slug] of ["ninth-pixel", "echoes", "talking-bot"].entries()) {
    await expect(page).toHaveURL(new RegExp("projects/" + slug + "/[?]view=proof$"));
    const selected = page.locator(".study-keys button");
    await expect(selected).toHaveCount(3);
    await expect(selected.first()).toBeVisible();
    await selected.first().press("ArrowRight");
    await expect(selected.nth(1)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".study-reward")).toContainText("2 / 3");
    await fit(page);
    await capture(page, slug);
    await selected.last().click();
    await expect(page.locator(".study-reward")).toContainText(
      ["桌上放映机", "遗迹的门", "值班的小钉"][i],
    );
    if (i === 0) await page.locator(".study-nav a").last().click();
    if (i === 1) {
      await page.locator(".study-nav a").first().click();
      await page.locator("#talking-bot .work-open").click();
    }
  }
  await page.getByText("翻开相片 →").click();
  await expect(page.locator(".album")).toContainText("值班的小钉");
  await fit(page);
  await page.getByText("挂到墙上", { exact: true }).click();
  await page.reload();
  await expect(page.getByText("从墙上取下")).toBeVisible();
  await page.getByText("从墙上取下").click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".inventory")).toContainText("3 / 9");
  await page.locator(".inventory").click();
  await expect(page.locator(".token-grid canvas")).toHaveCount(3);
  expect(errors).toEqual([]);
});

test("desk and calendar remember the project or exact day when a reader comes back", async ({
  page,
}) => {
  await visit(page, "/about/?view=proof&room=desk-echoes#room");
  await page.locator(".desk-open").click();
  await expect(page.locator(".study-top")).toContainText("MONUMENTS");
  await page.getByText("← 回到房间的电脑").click();
  await expect(page.getByRole("dialog")).toContainText("MONUMENTS");
  await page.keyboard.press("Escape");
  await page.locator("#key-calendar").click();
  const book = page.locator(".chronicle");
  await book.getByRole("button", { name: "初版" }).click();
  await expect(book).toContainText("42ad9b1");
  await book.getByRole("button", { name: "下一条" }).click();
  await expect(book.locator(".day-links a")).toHaveCount(4);
  await fit(page);
  await capture(page, "calendar");
  await book.getByRole("button", { name: /07-29/ }).click();
  await expect(book).toContainText("9cd10cf");
  await book.getByRole("button", { name: "下个月" }).click();
  await expect(book).toContainText("这个月没有建站记录");
  await book.getByText("最近", { exact: true }).click();
  await expect(book).toContainText("制作手记");
  await book.getByText(/看放映室的三个镜头/).click();
  await page.getByText("← 回到日历").click();
  await expect(page).toHaveURL(/room=calendar-2026-12-13/);
  await expect(book).toContainText("第九格放映室");
  await page.reload();
  await expect(book).toContainText("第九格放映室");
});

test("a complete old save lights up the room, unlocks a song and survives a reload", async ({
  page,
}) => {
  await visit(page, "/about/");
  await page.evaluate(() => {
    localStorage.setItem(
      "nineu.room.v1",
      JSON.stringify({ affection: 4, endings: 7, screened: true, studies: 511, time: "night" }),
    );
    localStorage.setItem("nineu.tickets.v1", "7");
  });
  await page.reload();
  const lamp = page.locator(".lamp-key");
  await expect(page.locator(".inventory")).toContainText("9 / 9");
  await lamp.click();
  await page.reload();
  await expect(lamp).toHaveAttribute("aria-pressed", "true");
  await capture(page, "finale");
  if (test.info().project.name === "desktop") {
    const saving = page.waitForEvent("download");
    await page.locator(".final-print").click();
    const ticket = await saving;
    expect(ticket.suggestedFilename()).toBe("nineu-after-hours.png");
    expect(await ticket.failure()).toBeNull();
    if (process.env.NINEU_PREVIEW) await ticket.saveAs("qa/screening/after-hours.png");
  }
  await lamp.click();
  await page.locator("#key-record").click();
  await expect(page.locator(".tunes button")).toHaveCount(3);
  await page.locator(".tunes button").last().click();
  if (await page.evaluate(() => !!window.AudioContext)) {
    await expect(page.locator(".tunes button").last()).toHaveAttribute("aria-pressed", "true");
  } else {
    await expect(page.locator(".mixer [role=status]")).toHaveText("浏览器没有可用的声音输出。");
    await expect(page.locator(".tunes button").last()).toHaveAttribute("aria-pressed", "false");
  }
  await fit(page);
  await page.keyboard.press("Escape");
  await page.locator(".inventory").click();
  await expect(page.locator(".token-grid canvas")).toHaveCount(9);
  await page.locator(".token-grid button").last().click();
  await capture(page, "rack");
  await page.getByText("翻到这一张 →").click();
  await expect(page.locator(".album")).toContainText("双声道");
  await expect(page.locator(".film-roll button")).toHaveCount(12);
  await fit(page);
  await capture(page, "fullroll");
  await page.getByRole("button", { name: "下一张" }).click();
  await expect(page.locator(".album")).toContainText("观测站");
  await page.getByRole("button", { name: "上一张" }).click();
  await expect(page.locator(".album")).toContainText("双声道");
  if (test.info().project.name === "desktop") {
    const downloading = page.waitForEvent("download");
    await page.getByText(/保存像素相片/).click();
    const file = await downloading;
    expect(file.suggestedFilename()).toBe("nineu-print-12.png");
    expect(await file.failure()).toBeNull();
  }
  await page.keyboard.press("Escape");
  await expect(page.getByText("翻到这一张 →")).toBeFocused();
});

test("a locked photo URL reveals nothing and denied storage still allows all scenes", async ({
  page,
}) => {
  await page.addInitScript(() => {
    for (const name of ["localStorage", "sessionStorage"])
      Object.defineProperty(window, name, {
        get() {
          throw new Error("blocked");
        },
      });
  });
  await visit(page, "/about/?room=photo-12#room");
  await expect(page.locator(".album")).toContainText("观测站");
  await expect(page.locator(".film-roll button")).toHaveCount(3);
  await visit(page, "/projects/echoes/");
  for (const i of [2, 1]) await page.locator(".study-keys button").nth(i).click();
  await expect(page.locator(".study-reward")).toContainText("无法保存");
  await expect(page.locator(".study-nav a")).toHaveCount(2);
});
