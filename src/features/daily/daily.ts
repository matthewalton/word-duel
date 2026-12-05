/**
 * The daily challenge's pure rules: the day's set, the UTC day and the
 * streak. Relative imports keep it loadable by `node --test` and the server.
 */
import { DAILY_ITEMS } from "../../config/game.ts";
import type { DuelState } from "../../game/duel.ts";
import {
  buildRound,
  promptCards,
} from "../../game/minigames/word-strike/wordStrikeRounds.ts";
import type { MinigameOptions, RoundDraw } from "../../game/types.ts";
import { seededShuffle } from "../../lib/random.ts";
import type { LanguagePack, WordItem } from "../../packs/types.ts";

/** The daily challenge is always Word Strike on Normal tiers, target to base. */
export const DAILY_OPTS: MinigameOptions = {
  direction: "toBase",
  difficulty: "normal",
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** The UTC calendar day ("2026-12-01"): the day changes at 00:00 UTC for everyone. */
export function utcDay(now: Date): string {
  return now.toISOString().slice(0, 10);
}

/** The UTC day before `day`. */
export function dayBefore(day: string): string {
  return utcDay(new Date(Date.parse(`${day}T00:00:00Z`) - DAY_MS));
}

/** Milliseconds until the next UTC midnight, when a new challenge starts. */
export function msUntilNextDay(now: Date): number {
  return Date.parse(`${utcDay(now)}T00:00:00Z`) + DAY_MS - now.getTime();
}

/** Whole seconds until the next UTC midnight, rounded up: a daily status's cache lifetime. */
export function secondsUntilNextDay(now: Date): number {
  return Math.ceil(msUntilNextDay(now) / 1000);
}

/**
 * The day's words for a pack: a seeded shuffle of its prompt cards (so a
 * prompt shared by two words is asked once), the first of each card. The same
 * for every player, in the same order.
 */
export function dailyWords(pack: LanguagePack, day: string): WordItem[] {
  return seededShuffle(promptCards(pack, DAILY_OPTS), `${pack.meta.id}:${day}`)
    .slice(0, DAILY_ITEMS)
    .map((card) => card[0]);
}

/** Deals the day's words in order, once each. */
export function dailyDraw(pack: LanguagePack, day: string): RoundDraw {
  const words = dailyWords(pack, day);
  let i = 0;

  return {
    next: () => buildRound(pack, DAILY_OPTS, words[i++ % words.length]),
    workIn: () => {
      // The set is the same for everyone, so missed items are not woven in.
    },
  };
}

/** One square of a daily challenge's progress: an item right, missed, being asked, or still to come. */
export type DailySquare = "right" | "missed" | "now" | "toCome";

/**
 * A daily challenge's progress, one square per item. A square fills as soon
 * as its round is resolved; the next is "now" only once it is asked or about
 * to be (the ready screen, the countdown), never during a band or at the end.
 */
export function dailySquares(
  state: Pick<DuelState, "dailyTotal" | "rounds" | "phase">,
): DailySquare[] {
  const asking = state.phase !== "resolving" && state.phase !== "gameOver";

  return Array.from({ length: state.dailyTotal ?? 0 }, (_, i) => {
    const played = state.rounds.at(i);

    if (played) {
      return played.reason === "correct" ? "right" : "missed";
    }

    return asking && i === state.rounds.length ? "now" : "toCome";
  });
}

/** The parts of a sent duel that decide whether it is a valid daily run. */
export interface DailyRunCheck {
  minigameId: string;
  direction: string | null;
  itemIds: readonly string[];
}

/** Whether the duel is Word Strike, target to base, asked over the day's set in order as far as it got. */
export function isDailyRun(
  run: DailyRunCheck,
  pack: LanguagePack,
  day: string,
): boolean {
  const set = dailyWords(pack, day);

  return (
    run.minigameId === "word-strike" &&
    run.direction === DAILY_OPTS.direction &&
    run.itemIds.length <= set.length &&
    run.itemIds.every((id, i) => id === set[i].id)
  );
}

/**
 * The day a valid daily run counts for: only when it was dealt `today` and
 * asked every item, win or lose. A run that crossed midnight is plain history.
 */
export function completedDay(
  run: DailyRunCheck & { day: string },
  pack: LanguagePack,
  today: string,
): string | null {
  return run.day === today &&
    run.itemIds.length === dailyWords(pack, today).length
    ? today
    : null;
}

/** What an account keeps per pack: its last completed UTC day and the run ending on it. */
export interface StreakRow {
  lastDay: string;
  current: number;
}

/**
 * The streak after completing `today`: unchanged on a second completion the
 * same day, one more after yesterday, otherwise starting again at 1. The
 * upsert in `src/server/history.ts` does the same in SQL.
 */
export function streakAfter(row: StreakRow | null, today: string): number {
  if (!row) {
    return 1;
  }

  if (row.lastDay === today) {
    return row.current;
  }

  return row.lastDay === dayBefore(today) ? row.current + 1 : 1;
}

/** The streak to show on `today`: still alive if completed today or yesterday, else 0. */
export function shownStreak(row: StreakRow | null, today: string): number {
  return row && (row.lastDay === today || row.lastDay === dayBefore(today))
    ? row.current
    : 0;
}

/** Where an account stands today in one pack's daily challenge. */
export interface DailyStatus {
  /** The UTC day of the set to play. */
  day: string;
  streak: number;
  doneToday: boolean;
}

/** Where an account stands now, from its streak row in the pack (null if it never completed a challenge). */
export function dailyStatusOf(row: StreakRow | null, now: Date): DailyStatus {
  const day = utcDay(now);

  return {
    day,
    streak: shownStreak(row, day),
    doneToday: row?.lastDay === day,
  };
}

/**
 * The status the hub's DAILY card shows: the account's own, or, on a day the
 * pack has no daily set, a streak of 0 with nothing done, so the card stays
 * in place. Null for a guest either way.
 */
export function hubDailyStatus(
  status: DailyStatus | null,
  hasDaily: boolean,
): DailyStatus | null {
  if (hasDaily || !status) {
    return status;
  }

  return { ...status, streak: 0, doneToday: false };
}
