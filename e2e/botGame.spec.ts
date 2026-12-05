import { expect, type Page, test } from "@playwright/test";

import { BOTS } from "../src/config/game";
import { PACK_COOKIE } from "../src/features/language/packCookie";
import { en } from "../src/i18n/en";
import { expectHydrated } from "./fixtures/hydration";
import { t } from "./fixtures/text";

/**
 * Bot games (#419, #445) played to game over from the Versus area, as a
 * guest: they play in the browser, so nothing is sent to the server.
 */
test.beforeEach(async ({ context }) => {
  await context.addCookies([
    { name: PACK_COOKIE, value: "ko-en", domain: "localhost", path: "/" },
  ]);
});

test("a bot game plays to game over, and the Versus area remembers BOT and the bot", async ({
  page,
}) => {
  // BLITZ is quick and almost always right: the match is over in a few rounds.
  test.setTimeout(150_000);
  await page.goto("/versus");

  const opponents = page.getByRole("radiogroup", {
    name: en.bots.opponentAria,
  });

  await opponents.getByRole("radio", { name: en.bots.bot }).click();
  await page.getByRole("radio", { name: new RegExp(BOTS.blitz.name) }).click();
  await page.getByRole("radio", { name: en.modes["multiple-choice"] }).click();
  // JOIN and the versus record are PLAYER's.
  await expect(page.getByText(en.versus.joinTitle)).toHaveCount(0);

  // Everything the game sends after this point; it should send nothing.
  const sent: string[] = [];

  await page.getByRole("link", { name: en.bots.play }).click();
  await expect(page).toHaveURL(/\/versus\/bot\?bot=blitz&game=multiple-choice/);
  page.on("request", (r) => {
    if (r.method() !== "GET") {
      sent.push(`${r.method()} ${r.url()}`);
    }
  });

  const again = page.getByRole("button", { name: en.bots.playAgain });

  await expect(again).toBeVisible({ timeout: 120_000 });
  await expect(page.getByText(en.versus.roundsWon)).toBeVisible();
  expect(sent.filter((s) => !s.includes("/_vercel/"))).toEqual([]);

  // PLAY AGAIN has focus; BACK goes to the Versus area, which remembers BOT and the bot.
  await expect(again).toBeFocused();
  await page.getByRole("link", { name: en.bots.back, exact: true }).click();
  await expect(page).toHaveURL(/\/versus$/);
  await expect(
    opponents.getByRole("radio", { name: en.bots.bot }),
  ).toHaveAttribute("aria-checked", "true");
  await expect(
    page.getByRole("radio", { name: new RegExp(BOTS.blitz.name) }),
  ).toHaveAttribute("aria-checked", "true");
});

/** Everything a page sends from now on that isn't a page read: a bot game should send nothing. */
function sentFrom(page: Page): string[] {
  const sent: string[] = [];

  page.on("request", (r) => {
    if (r.method() !== "GET" && !r.url().includes("/_vercel/")) {
      sent.push(`${r.method()} ${r.url()}`);
    }
  });

  return sent;
}

/** Opens a bot game of this game against BLITZ from the Versus area's BOT mode. */
async function playBlitz(page: Page, game: string) {
  await page.goto("/versus");
  await page
    .getByRole("radiogroup", { name: en.bots.opponentAria })
    .getByRole("radio", { name: en.bots.bot })
    .click();
  await page.getByRole("radio", { name: new RegExp(BOTS.blitz.name) }).click();
  await page.getByRole("radio", { name: game }).click();
  await page.getByRole("link", { name: en.bots.play }).click();
}

/** Moves the clock on a second at a time until PLAY AGAIN shows, so no fuse or race runs in real time. */
async function fastForwardToGameOver(page: Page) {
  const again = page.getByRole("button", { name: en.bots.playAgain });

  await expect(async () => {
    await page.clock.fastForward(1000);
    await expect(again).toBeVisible({ timeout: 100 });
  }).toPass({ intervals: [0], timeout: 90_000 });

  return again;
}

test("Matching pairs against a bot: it claims pairs on the shared board, to game over (#445)", async ({
  page,
}) => {
  test.setTimeout(150_000);
  await page.clock.install();
  await playBlitz(page, en.modes["matching-pairs"]);
  await expect(page).toHaveURL(/\/versus\/bot\?bot=blitz&game=matching-pairs/);

  const sent = sentFrom(page);
  const board = page.getByRole("group", { name: en.matchBoardLabel });

  await expect(board).toBeVisible();
  // BLITZ's pairs are blocked for the player and say whose they are.
  await expect(async () => {
    await page.clock.fastForward(1000);
    await expect(
      board.getByRole("button", {
        name: t("versus.rivalPair", { rival: BOTS.blitz.name }),
      }),
    ).not.toHaveCount(0, { timeout: 100 });
  }).toPass({ intervals: [0], timeout: 30_000 });

  await fastForwardToGameOver(page);
  await expect(page.getByText(en.versus.roundsWon)).toBeVisible();
  expect(sent).toEqual([]);
});

test("Typing race against a bot: its words count beside yours, to game over (#445)", async ({
  page,
}) => {
  test.setTimeout(150_000);
  await page.clock.install();
  await playBlitz(page, en.modes["typing-race"]);
  await expect(page).toHaveURL(/\/versus\/bot\?bot=blitz&game=typing-race/);

  const sent = sentFrom(page);
  const text = page.locator("label").filter({ hasText: en.race.textLabel });
  const input = page.getByRole("textbox", { name: en.race.inputLabel });

  await expect(input).toBeEditable();
  await expectHydrated(input);
  await expect(text.locator("[lang] > span").first()).toBeVisible();
  const first = await text.locator("[lang] > span").first().innerText();

  // One input event with the word and its Space: Korean syllables typed key by key need an input method.
  await input.fill(`${first} `);
  await expect(
    page.getByRole("img", {
      name: t("race.wordsRightAria", { name: en.you, n: 1 }),
    }),
  ).toBeVisible();

  await fastForwardToGameOver(page);
  await expect(
    page.getByRole("rowheader", { name: BOTS.blitz.name }),
  ).toBeVisible();
  expect(sent).toEqual([]);
});
