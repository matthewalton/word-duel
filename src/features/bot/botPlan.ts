/**
 * How a bot plays one round (ADR 0021): when it gives its final answer,
 * whether that answer is right, what it answers when wrong, and Word Strike's
 * pretend guesses before it. Pure over a random source, so a fixed seed
 * plays a round the same way every time. Relative imports keep it loadable
 * by `node --test`.
 */
import { BOT_TIMING, type BotProfile } from "../../config/game.ts";
import { builtSentence } from "../../game/minigames/sentence-building/sentenceBuildingRounds.ts";
import type { VersusMinigameId } from "../../game/minigames/shared/ids.ts";
import type { Round } from "../../game/types.ts";
import { shuffle } from "../../lib/random.ts";
import { askableWords } from "../../packs/index.ts";
import type { LanguagePack } from "../../packs/types.ts";
import { isRightAnswer } from "../versus/versusRounds.ts";

/** A wrong word the bot types into its bubble, `atMs` after the round's clock starts, then erases. */
interface BotGuess {
  atMs: number;
  text: string;
}

export interface BotPlan {
  /** When its final answer lands, after the round's clock starts (Listening: once the word has been said). */
  answerMs: number;
  right: boolean;
  /** What it answers: one the round accepts when right, its wrong answer otherwise. */
  answer: string;
  /** Word Strike's pretend guesses, in order; none in the other games. */
  guesses: BotGuess[];
}

/** The bot games dealt in one-answer rounds: Matching pairs (`botBoard`) and Typing race (`botRace`) play their own way. */
export type BotRoundMinigameId = Exclude<
  VersusMinigameId,
  "matching-pairs" | "typing-race"
>;

type Random = () => number;

const between = (random: Random, [low, high]: readonly [number, number]) =>
  low + random() * (high - low);

const pickOne = <T>(items: readonly T[], random: Random): T | undefined =>
  items[Math.floor(random() * items.length)];

/**
 * Word Strike's wrong words: other words of the round's tier, in the language
 * it is answered in, none the pack's matching would accept.
 */
function wrongWords(pack: LanguagePack, round: Round): string[] {
  const texts = askableWords(pack)
    .filter((w) => w.tier === round.tier && w.id !== round.itemId)
    .map((w) => (round.promptKind === "toTarget" ? w.target : w.base[0]));

  return [...new Set(texts)].filter((t) => !isRightAnswer(pack, round, t));
}

/** The tiles' indices in the order that builds the round's sentence; null if none is found. */
function sentenceOrder(round: Round): number[] | null {
  const tiles = round.options ?? [];
  const sentence = round.accepted.at(0) ?? "";
  const unended = {
    ...round,
    edges: { start: round.edges?.start ?? "", end: "" },
  };
  const placed: number[] = [];

  // Tile by tile, the one whose words carry on the sentence as far as it is built.
  while (placed.length < tiles.length) {
    const next = tiles.findIndex((_, i) => {
      if (placed.includes(i)) {
        return false;
      }

      const built = builtSentence(unended, [...placed, i]);
      const rest = sentence.slice(built.length);

      return (
        sentence.startsWith(built) &&
        (round.joined === true ||
          rest.startsWith(" ") ||
          rest === (round.edges?.end ?? ""))
      );
    });

    if (next < 0) {
      return null;
    }

    placed.push(next);
  }

  return placed;
}

/** Sentence building's wrong answer: its sentence with two neighbouring words swapped, one the round doesn't accept. */
function swappedSentence(
  pack: LanguagePack,
  round: Round,
  random: Random,
): string | undefined {
  const order = sentenceOrder(round);

  if (!order) {
    return undefined;
  }

  const swaps = order.slice(1).flatMap((_, k) => {
    const swapped = [...order];

    [swapped[k], swapped[k + 1]] = [order[k + 1], order[k]];

    const sentence = builtSentence(round, swapped);

    return isRightAnswer(pack, round, sentence) ? [] : [sentence];
  });

  return pickOne(swaps, random);
}

/** What the bot answers when wrong; undefined when the round has no wrong answer to give. */
function wrongAnswer(
  pack: LanguagePack,
  round: Round,
  minigame: BotRoundMinigameId,
  random: Random,
): string | undefined {
  switch (minigame) {
    case "word-strike":
      return pickOne(wrongWords(pack, round), random);
    case "sentence-building":
      return swappedSentence(pack, round, random);
    case "gap-guard":
    case "multiple-choice":
    case "listening":
      return pickOne(
        (round.options ?? []).filter((o) => !isRightAnswer(pack, round, o)),
        random,
      );
  }
}

/**
 * Pretend guesses spread over the time before the final answer: each in its
 * own slot, held `guessHoldMs`, with dots between. As many as fit, up to `count`.
 */
function pretendGuesses(
  words: string[],
  count: number,
  answerMs: number,
  random: Random,
): BotGuess[] {
  const { guessHoldMs, guessGapMs } = BOT_TIMING;
  const fit = Math.floor((answerMs - guessGapMs) / (guessHoldMs + guessGapMs));
  const n = Math.max(0, Math.min(count, fit, words.length));
  const slot = (answerMs - guessGapMs) / n;
  const texts = shuffle(words, random).slice(0, n);

  return texts.map((text, k) => ({
    atMs: Math.round(
      k * slot + guessGapMs + random() * (slot - guessHoldMs - guessGapMs),
    ),
    text,
  }));
}

/** How `bot` plays this round, with this fuse, from `random`. */
export function planBotRound({
  bot,
  pack,
  round,
  minigame,
  fuseMs,
  random,
}: {
  bot: BotProfile;
  pack: LanguagePack;
  round: Round;
  minigame: BotRoundMinigameId;
  fuseMs: number;
  random: Random;
}): BotPlan {
  const answerMs = Math.round(
    Math.min(
      between(random, bot.answerAt) * fuseMs,
      fuseMs - BOT_TIMING.lastAnswerMs,
    ),
  );
  const aimsRight = random() < bot.right;
  const count = Math.floor(
    between(random, [bot.guesses[0], bot.guesses[1] + 1]),
  );
  const guesses =
    minigame === "word-strike"
      ? pretendGuesses(wrongWords(pack, round), count, answerMs, random)
      : [];
  const wrong = aimsRight
    ? undefined
    : wrongAnswer(pack, round, minigame, random);

  return {
    answerMs,
    right: wrong === undefined,
    answer: wrong ?? round.accepted.at(0) ?? "",
    guesses,
  };
}

/** What the bot's bubble shows `elapsedMs` into the round's clock, before its final answer is judged. */
export type BotMoment =
  { kind: "dots" } | { kind: "guess"; text: string } | { kind: "answered" };

/** The bot's bubble at this point of its plan: typing dots, a pretend guess while it is held, or its final answer due. */
export function botMoment(plan: BotPlan, elapsedMs: number): BotMoment {
  if (elapsedMs >= plan.answerMs) {
    return { kind: "answered" };
  }

  const guess = plan.guesses.find(
    (g) => elapsedMs >= g.atMs && elapsedMs < g.atMs + BOT_TIMING.guessHoldMs,
  );

  return guess ? { kind: "guess", text: guess.text } : { kind: "dots" };
}
