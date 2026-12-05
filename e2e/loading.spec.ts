import {
  type Browser,
  expect,
  type Locator,
  type Page,
} from "@playwright/test";

import { en } from "../src/i18n/en";
import { test as guest } from "./fixtures/guest";
import { test as signedIn } from "./fixtures/signedIn";

/**
 * Loading states (docs/standards.md section 3, #458): each page's skeleton
 * puts the screen's main frame where the loaded screen has it, so nothing
 * moves when the pack and the account arrive. The skeleton is the page's
 * static shell; with JavaScript off React never swaps the streamed screen
 * in, so a second browser with it off keeps the skeleton on show.
 */

/** The page at `url` as its static shell paints it, in a browser like `page`'s with JavaScript off. */
async function staticShell(page: Page, browser: Browser, url: string) {
  const {
    viewport,
    userAgent,
    deviceScaleFactor,
    isMobile,
    hasTouch,
    baseURL,
  } = guest.info().project.use;
  const context = await browser.newContext({
    viewport,
    userAgent,
    deviceScaleFactor,
    isMobile,
    hasTouch,
    baseURL,
    javaScriptEnabled: false,
  });

  await context.addCookies(await page.context().cookies());
  const shell = await context.newPage();

  await shell.goto(url);
  await expect(shell.getByRole("status")).toHaveText(en.nav.loading);
  // Measured in the pixel font, as the loaded page is.
  await shell.evaluate(() => document.fonts.ready);

  return shell;
}

/** The skeleton's element in `classes`: those of a loaded element that the skeleton uses too. */
async function skeletonPart(shell: Page, classes: string) {
  const selector = await shell.evaluate((list) => {
    const used = new Set(
      [...document.querySelectorAll("[inert] *")].flatMap((el) => [
        ...el.classList,
      ]),
    );

    return list
      .split(/\s+/)
      .filter((c) => used.has(c))
      .map((c) => `.${CSS.escape(c)}`)
      .join("");
  }, classes);

  expect(selector, `the skeleton has no part in "${classes}"`).not.toBe("");

  return shell.locator(`[inert] ${selector}`).first();
}

/**
 * Each of `frames` on the loaded page sits where its part sits in the
 * skeleton, as wide, to within a pixel. Heights are left out: a part may
 * grow downwards once its words arrive (the Single player card beside the
 * how-to steps) without moving anything above it.
 */
async function expectNoShift(
  page: Page,
  browser: Browser,
  url: string,
  frames: Locator[],
) {
  const loaded = [];

  for (const frame of frames) {
    await expect(frame).toBeVisible();
    loaded.push({
      box: await frame.boundingBox(),
      classes: (await frame.getAttribute("class")) ?? "",
    });
  }

  const shell = await staticShell(page, browser, url);

  for (const { box, classes } of loaded) {
    const part = await skeletonPart(shell, classes);
    const shown = await part.boundingBox();

    expect(box).not.toBeNull();
    expect(shown).not.toBeNull();

    for (const side of ["x", "y", "width"] as const) {
      const moved = Math.abs((shown?.[side] ?? 0) - (box?.[side] ?? 0));

      expect(moved, `${side} of "${classes}"`).toBeLessThanOrEqual(1);
    }
  }

  await shell.context().close();
}

guest(
  "Single player: the active card doesn't move",
  async ({ page, browser }) => {
    await page.goto("/play");
    await expect(
      page.getByRole("button", { name: en.title.play, exact: true }),
    ).toBeEnabled();

    await expectNoShift(page, browser, "/play", [
      page.getByRole("region", { name: en.modes["word-strike"] }),
    ]);
  },
);

guest(
  "Versus: the game grid and PLAYER's panel don't move",
  async ({ page, browser }) => {
    await page.goto("/versus");

    await expectNoShift(page, browser, "/versus", [
      page.getByRole("radiogroup", { name: en.modesLabel }),
      page.getByRole("region", { name: en.versus.createTitle }),
    ]);
  },
);

guest(
  "Leaderboard: THIS WEEK's board doesn't move",
  async ({ page, browser }) => {
    await page.goto("/leaderboard");

    await expectNoShift(page, browser, "/leaderboard", [
      page.getByRole("link", { name: en.leaderboard.play }),
      page.getByRole("tabpanel", { name: en.leaderboard.periods.week }),
    ]);
  },
);

guest(
  "bot game: the board and the answer field don't move",
  async ({ page, browser }) => {
    const url = "/versus/bot?bot=dash&game=word-strike&direction=toTarget";

    await page.goto(url);
    // The duel is on once the answer field has its name: the skeleton's has none.
    await expect(
      page.getByRole("textbox", { name: en.inputLabel }),
    ).toBeVisible();

    await expectNoShift(page, browser, url, [
      // The board under the name plate, which is as wide as the game's name.
      page.getByRole("heading", { level: 1 }).locator(".."),
      page.getByRole("textbox", { name: en.inputLabel }),
    ]);
  },
);

signedIn(
  "Daily: the board and the answer field don't move",
  async ({ page, browser }) => {
    await page.goto("/daily");
    await expect(
      page.getByRole("textbox", { name: en.inputLabel }),
    ).toBeVisible();

    await expectNoShift(page, browser, "/daily", [
      page.getByRole("heading", { name: en.daily.tag, level: 1 }).locator(".."),
      page.getByRole("textbox", { name: en.inputLabel }),
    ]);
  },
);
