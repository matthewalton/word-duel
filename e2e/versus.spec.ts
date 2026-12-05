import { expect, type Page, type TestInfo } from "@playwright/test";

import { RULES } from "../src/config/game";
import { PACK_COOKIE } from "../src/features/language/packCookie";
import { learnPacks } from "../src/features/learn/learnPage";
import { en } from "../src/i18n/en";
import { answersTo, targetFor } from "./fixtures/answers";
import { prompt } from "./fixtures/duel";
import { PACK } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";
import { test as signedIn } from "./fixtures/signedIn";
import { escapeRegExp, t } from "./fixtures/text";
import {
  duelHeading,
  NO_ABLY_KEY_REASON,
  noAblyKey,
  openVersus,
  press,
  rivalWins,
  test,
  versusHearts,
  versusOver,
} from "./fixtures/versus";

/**
 * Two players, each in their own browser, play Word Strike against each
 * other: two guests, then a test player against a guest. Each test waits on
 * what each player sees of the room.
 */
test.skip(noAblyKey, NO_ABLY_KEY_REASON);

const WORD_STRIKE = en.modes["word-strike"];

/**
 * `winner` answers every round right first, breaking a heart of `loser`'s
 * each time, up to game over.
 */
async function playToWin(winner: Page, loser: Page) {
  const input = winner.getByRole("textbox", { name: en.inputLabel });
  const go = winner.getByRole("button", { name: en.go });
  let last = "";

  for (let left = RULES.startHearts - 1; left >= 0; left--) {
    // The next round's word.
    await expect(prompt(winner)).not.toHaveText(last);
    await expect(go).toBeEnabled();
    last = await prompt(winner).innerText();
    await input.fill(targetFor(last));
    await go.click();
    await expect(versusHearts(winner, "rival", left)).toBeVisible();
    await expect(versusHearts(loser, "you", left)).toBeVisible();
  }
}

test("two guests play a room joined by its code, then a rematch", async ({
  page,
  secondGuest,
}) => {
  const rival = await secondGuest();

  await openVersus(page);
  const wordStrike = page.getByRole("radio", { name: WORD_STRIKE });

  await expectHydrated(wordStrike);
  await wordStrike.click();
  await press(page, en.versus.createButton);
  await expect(page).toHaveURL(/\/versus\/[A-Z]{4}$/);
  const code = new URL(page.url()).pathname.split("/").at(-1) ?? "";

  await expect(
    page.getByRole("img", {
      name: t("versus.codeAria", { letters: code.split("").join(" ") }),
    }),
  ).toBeVisible();

  // The friend types the code in.
  await openVersus(rival);
  const codeBox = rival.getByRole("textbox", { name: en.versus.codeLabel });

  await expectHydrated(codeBox);
  await codeBox.fill(code);
  await press(rival, en.versus.joinButton);
  await expect(rival).toHaveURL(`/versus/${code}`);
  await expect(duelHeading(page, WORD_STRIKE)).toBeVisible();
  await expect(duelHeading(rival, WORD_STRIKE)).toBeVisible();

  await playToWin(page, rival);
  await expect(versusOver(page)).toContainText(en.versus.youWin);
  await expect(versusOver(rival)).toContainText(en.versus.youLose);
  await expect(versusOver(rival)).toContainText(rivalWins);

  // REMATCH from both: fresh hearts in the same room.
  await press(page, en.versus.rematch);
  await press(rival, en.versus.rematch);
  await expect(versusOver(page)).toBeHidden();
  await expect(versusOver(rival)).toBeHidden();
  await expect(versusHearts(page, "rival", RULES.startHearts)).toBeVisible();
  await expect(versusHearts(rival, "you", RULES.startHearts)).toBeVisible();
  await expect(page).toHaveURL(`/versus/${code}`);
});

/**
 * Open rooms pair strangers learning the same pack, so each worker running
 * this test learns its own pack (learned from English, so the interface
 * text is the tests'): tests running side by side (both projects,
 * or a repeat) can't take each other's room.
 */
function openRoomPack(testInfo: TestInfo) {
  const pack = learnPacks().at(testInfo.parallelIndex);

  if (!pack) {
    throw new Error(
      `Only ${learnPacks().length} workers can run FIND OPPONENT side by side: run with fewer (--workers)`,
    );
  }

  return pack.id;
}

test("a guest takes another guest's open room with FIND OPPONENT", async ({
  page,
  secondGuest,
}, testInfo) => {
  const pack = openRoomPack(testInfo);
  const stranger = await secondGuest(pack);

  await page
    .context()
    .addCookies([
      { name: PACK_COOKIE, value: pack, url: testInfo.project.use.baseURL },
    ]);
  const finding = page
    .getByRole("status")
    .filter({ hasText: en.versus.finding });

  await openVersus(page);
  await press(page, en.versus.findButton);
  await expect(finding).toBeVisible();
  await expect(page).toHaveURL(/\/versus\/[A-Z]{4}$/);

  await openVersus(stranger);
  await press(stranger, en.versus.findButton);
  await expect(stranger).toHaveURL(page.url());
  await expect(finding).toBeHidden();
  await expect(versusHearts(page, "rival", RULES.startHearts)).toBeVisible();
  await expect(
    versusHearts(stranger, "rival", RULES.startHearts),
  ).toBeVisible();
});

/** The waiting room's code, read from its letters. */
async function roomCode(page: Page) {
  const label = t("versus.codeAria", { letters: "" });
  const code = page.getByRole("img", {
    name: new RegExp(`^${escapeRegExp(label)}`),
  });
  const name = (await code.getAttribute("aria-label")) ?? "";

  return name.replace(label, "").replaceAll(" ", "");
}

/** The rival: a guest in a browser of their own, closed when the test ends, pass or fail. */
const versus = signedIn.extend<{ rival: Page }>({
  rival: [
    async ({ browser, baseURL }, use) => {
      const context = await browser.newContext({ baseURL });

      await context.addCookies([
        { name: PACK_COOKIE, value: PACK, url: baseURL },
      ]);
      await use(await context.newPage());
      await context.close();
    },
    { scope: "test" },
  ],
});

versus(
  "a Versus win against a guest goes on the record",
  async ({ page, rival }) => {
    // Two browsers and a whole match.
    versus.slow();
    await page.goto("/versus");
    await page.getByRole("button", { name: en.versus.createButton }).click();

    const code = await roomCode(page);

    await rival.goto("/versus");
    const codeBox = rival.getByRole("textbox", { name: en.versus.codeLabel });

    // Typed before hydration, the code never reaches JOIN, which stays disabled.
    await expectHydrated(codeBox);
    await codeBox.fill(code);
    await rival.getByRole("button", { name: en.versus.joinButton }).click();

    // The signed-in player answers first every round; the guest never does.
    const input = page.getByRole("textbox", { name: en.inputLabel });
    const go = page.getByRole("button", { name: en.go });
    let asked = "";

    for (let round = 0; round < RULES.startHearts; round++) {
      await expect(go).toBeEnabled();
      await expect(prompt(page)).not.toHaveText(asked);
      asked = await prompt(page).innerText();
      await input.fill(answersTo(asked)[0]);
      await go.click();
    }

    await expect(page.getByText(en.versus.youWin)).toBeVisible();

    await page.goto("/versus");

    const record = page.getByRole("region", { name: en.versusRecord.title });

    await expect(record).toContainText(t("versusArea.wins", { n: 1 }));
    await expect(record).toContainText(t("versusArea.losses", { n: 0 }));
  },
);
