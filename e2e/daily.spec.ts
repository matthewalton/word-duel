import { expect, type Page } from "@playwright/test";

import { DAILY_ITEMS } from "../src/config/game";
import { en } from "../src/i18n/en";
import { meaningsOf } from "./fixtures/answers";
import { fastForwardTo, prompt } from "./fixtures/duel";
import { newSession, signIn, test } from "./fixtures/signedIn";
import { t } from "./fixtures/text";

/** The hub's DAILY card once today's is done: the streak and the wait for the next one. */
const doneCard = (page: Page) =>
  page.getByText(
    new RegExp(`^${t("daily.next", { streak: en.daily.streakOne, time: "" })}`),
  );

test("the daily, played to the end through misses, is kept for the account", async ({
  page,
  context,
  baseURL,
  signedIn,
}) => {
  // Ten rounds, then three page loads.
  test.slow();
  const input = page.getByRole("textbox", { name: en.inputLabel });
  const go = page.getByRole("button", { name: en.go });
  const asked = (n: number) =>
    page.getByRole("img", {
      name: t("daily.askedAria", { n, total: DAILY_ITEMS }),
    });

  await page.goto("/");
  await page
    .getByRole("link", { name: new RegExp(`^${en.daily.tag}`) })
    .click();
  await page.getByRole("button", { name: en.start }).click();
  await expect(asked(0)).toBeVisible();

  // Two right, a wrong answer, two fuses run out, then the rest right: the
  // run never ends early, however many are missed.
  for (let round = 0; round < DAILY_ITEMS; round++) {
    await expect(go).toBeEnabled();
    await expect(asked(round)).toBeVisible();

    if (round === 3 || round === 4) {
      await fastForwardTo(page, asked(round + 1));
      continue;
    }

    const shown = await prompt(page).innerText();

    await input.fill(round === 2 ? "not it" : meaningsOf(shown)[0]);
    await go.click();
    await expect(asked(round + 1)).toBeVisible();
  }

  const done = page.getByRole("status").filter({ hasText: en.daily.done });

  await expect(done).toBeVisible();
  await expect(page.getByText(en.gameOver)).toHaveCount(0);
  await expect(
    done.getByRole("img", {
      name: t("daily.rightAria", { n: DAILY_ITEMS - 3, total: DAILY_ITEMS }),
    }),
  ).toBeVisible();
  await expect(done).toContainText(t("daily.day", { n: 1 }));
  await expect(done.getByRole("listitem")).toHaveCount(3);

  // Reopening it goes back to the hub, where the card shows it done.
  await page.goto("/daily");
  await expect(page).toHaveURL("/");
  await expect(doneCard(page)).toBeVisible();

  // Another session of the same player sees it done too.
  await context.clearCookies({ name: /better-auth/ });
  await signIn(context, baseURL ?? "", await newSession(signedIn.id));
  await page.reload();
  await expect(doneCard(page)).toBeVisible();
});
