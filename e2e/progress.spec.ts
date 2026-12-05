import { expect } from "@playwright/test";

import { PRACTICE_MIN_MISSED, RULES } from "../src/config/game";
import { en } from "../src/i18n/en";
import { getPackShell } from "../src/packs/index";
import { answersTo } from "./fixtures/answers";
import {
  band,
  hearts,
  playToGameOver,
  prompt,
  startDuel,
} from "./fixtures/duel";
import { PACK } from "./fixtures/guest";
import { seedHistory, WORDS, wrong } from "./fixtures/history";
import { expectHydrated } from "./fixtures/hydration";
import { test } from "./fixtures/signedIn";
import { t } from "./fixtures/text";
import { practiseButton, wordRow, wrongAnswer } from "./fixtures/wordbook";

test("a game's misses go into the Wordbook", async ({ page, isMobile }) => {
  test.slow(
    isMobile,
    "A whole game, then the Wordbook and an opened row: past 30s on a CI phone",
  );
  const input = page.getByRole("textbox", { name: en.inputLabel });
  const go = page.getByRole("button", { name: en.go });

  await startDuel(page, en.modes["word-strike"]);
  await expect(go).toBeEnabled();

  const meaning = await prompt(page).innerText();

  await input.fill("zzzz");
  await go.click();
  await expect(band(page, en.wrong)).toBeVisible();
  await expect(hearts(page, RULES.startHearts - 1)).toBeVisible();
  await playToGameOver(page, RULES.startHearts - 1);

  await page.getByRole("link", { name: en.wordbook.gameOverLink }).click();

  // Any word with that meaning: the prompt doesn't say which one it asked.
  const word = wordRow(
    page,
    answersTo(meaning).map((target) => `${target} ${meaning}`),
  );

  await expect(word).toContainText(t("wordbook.oneMiss"));
  await word.click();
  await expect(wrongAnswer(page, "zzzz")).toBeVisible();
});

test("Study practises the missed words", async ({ page, signedIn }) => {
  const { meta } = getPackShell(PACK);
  const missed = WORDS.slice(0, PRACTICE_MIN_MISSED);

  await seedHistory(signedIn.id, [
    { daysAgo: 0, rounds: missed.map((w) => wrong(w)) },
  ]);
  const study = page.getByRole("link", { name: new RegExp(en.nav.study) });

  await page.goto("/");
  await expectHydrated(study);
  await study.click();
  await expect(page).toHaveURL("/wordbook");
  await practiseButton(page).click();
  await page
    .getByRole("dialog", { name: en.practice.chooserTitle })
    .getByRole("link", {
      name: t("practice.wayAria", {
        way: t("practice.directionWay", {
          from: meta.base.name,
          to: meta.target.name,
        }),
        n: missed.length,
      }),
    })
    .click();
  await page.getByRole("button", { name: en.start }).click();

  await expect(page.getByText(en.practice.tag)).toBeVisible();
  expect(missed.flatMap((w) => w.base)).toContain(
    await prompt(page).innerText(),
  );
});
