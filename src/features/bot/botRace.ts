/**
 * How a bot runs a Typing race (ADR 0021): when it finishes each word of
 * the dealt text, which words it mistypes and how, and where it stands at
 * any moment. Pure over a random source, so a fixed seed runs a race the
 * same way every time. Relative imports keep it loadable by `node --test`.
 */
import { BOT_TIMING, type BotProfile, RACE } from "../../config/game.ts";
import type { RaceProgress } from "../versus/versusRace.ts";

/** A word the bot finishes, `atMs` after the race starts, as it typed it. */
export interface BotWord {
  atMs: number;
  typed: string;
  right: boolean;
}

type Random = () => number;

/** Each word takes its profile's pace give or take this share, so the bot doesn't tick like a clock. */
const PACE_SPREAD = 0.25;

/** A mistyped word: one character dropped, or a one-character word doubled, so it is never the shown word. */
function mistyped(shown: string, random: Random): string {
  const chars = Array.from(shown);

  if (chars.length < 2) {
    return shown + shown;
  }

  const drop = Math.floor(random() * chars.length);

  return chars.filter((_, i) => i !== drop).join("");
}

/** How `bot` types these words, in order, within the race's minute, from `random`. */
export function planBotRace({
  bot,
  words,
  random,
}: {
  bot: BotProfile;
  words: readonly string[];
  random: Random;
}): BotWord[] {
  const paceMs = 60_000 / bot.raceWpm;
  const plan: BotWord[] = [];
  let atMs = 0;

  for (const shown of words) {
    atMs += Math.round(paceMs * (1 + PACE_SPREAD * (2 * random() - 1)));

    if (atMs >= RACE.runMs) {
      break;
    }

    const right = random() >= bot.raceWrong;

    plan.push({ atMs, typed: right ? shown : mistyped(shown, random), right });
  }

  return plan;
}

/** Where the bot stands `elapsedMs` into the race: its progress, its words as typed, and a mistyped word its bubble still shows. */
export function botRaceAt(
  plan: readonly BotWord[],
  elapsedMs: number,
): { progress: RaceProgress; typed: string[]; wrong: string | null } {
  const done = plan.filter((w) => w.atMs <= elapsedMs);
  const last = done.at(-1);

  return {
    progress: {
      finished: done.length,
      right: done.filter((w) => w.right).length,
    },
    typed: done.map((w) => w.typed),
    wrong:
      last && !last.right && elapsedMs < last.atMs + BOT_TIMING.wrongWordHoldMs
        ? last.typed
        : null,
  };
}
