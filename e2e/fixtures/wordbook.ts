import { expect, type Page } from "@playwright/test";

import { en } from "../../src/i18n/en";
import { escapeRegExp } from "./text";

/** The open Wordbook tab's rows, one per word. */
export const wordRows = (page: Page) =>
  page.getByRole("tabpanel").getByRole("list").first().getByRole("listitem");

/** A word's row, by how it starts: the target-language word, then its meaning; or any of several starts. */
export const wordRow = (page: Page, start: string | string[]) =>
  page.getByRole("tabpanel").getByRole("button", {
    name: new RegExp(`^(?:${[start].flat().map(escapeRegExp).join("|")}) `),
  });

/** One of the opened row's wrong answers. */
export const wrongAnswer = (page: Page, given: string) =>
  page
    .getByRole("tabpanel")
    .getByRole("listitem")
    .filter({ hasText: new RegExp(`^${escapeRegExp(given)}`) });

/**
 * The Wordbook's PRACTISE MISSED WORDS, never the hub coach's button of the
 * same name: right after STUDY the hub is still on screen, then it is kept,
 * hidden, in the page (#468).
 */
export const practiseButton = (page: Page) =>
  page
    .getByRole("main")
    .filter({
      has: page.getByRole("tablist", { name: en.wordbook.tabsLabel }),
    })
    .getByRole("button", { name: en.practice.button });

/**
 * Opens the Wordbook and waits until PRACTISE MISSED WORDS is enabled: the
 * page has hydrated and read its counts, so the order and filters take a
 * change. The player has missed words.
 */
export async function openWordbook(page: Page, path = "/wordbook") {
  await page.goto(path);
  await expect(practiseButton(page)).toBeEnabled();
}
