/**
 * Unit tests for how a bot plays a round: when it answers, how often it is
 * right, what it answers when wrong, and its pretend guesses, all from a
 * fixed seed.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  BOT_IDS,
  BOT_TIMING,
  type BotProfile,
  BOTS,
  versusFuse,
} from "../../config/game.ts";
import type { Round } from "../../game/types.ts";
import { seededRandom } from "../../lib/random.ts";
import { loadPack } from "../../packs/index.ts";
import { dealDraw, isRightAnswer, roomRound } from "../versus/versusRounds.ts";
import { botMoment, type BotRoundMinigameId, planBotRound } from "./botPlan.ts";

const pack = await loadPack("ko-en");
const fuseMs = versusFuse(0);

/** The `n`th round a hard room of this game deals. */
function dealt(minigame: BotRoundMinigameId, n = 0): Round {
  const settings = {
    minigame,
    direction: "toTarget",
    difficulty: "hard",
    raceText: "words",
  } as const;
  const id = dealDraw(pack, settings)[n];

  return roomRound(pack, settings, id, (o) => o);
}

const plan = (
  bot: BotProfile,
  minigame: BotRoundMinigameId,
  seed: string,
  round = dealt(minigame),
) =>
  planBotRound({
    bot,
    pack,
    round,
    minigame,
    fuseMs,
    random: seededRandom(seed),
  });

const seeds = Array.from({ length: 400 }, (_, i) => `seed-${i}`);

describe("planBotRound", () => {
  it("plays the same round the same way from the same seed", () => {
    const round = dealt("word-strike");

    assert.deepEqual(
      plan(BOTS.dash, "word-strike", "fixed", round),
      plan(BOTS.dash, "word-strike", "fixed", round),
    );
  });

  it("answers within its share of the fuse, always before it runs out", () => {
    for (const id of BOT_IDS) {
      const bot = BOTS[id];
      const [low, high] = bot.answerAt;

      for (const seed of seeds.slice(0, 100)) {
        const { answerMs } = plan(bot, "gap-guard", seed);

        assert.ok(answerMs >= low * fuseMs, `${id} answered too soon`);
        assert.ok(answerMs <= high * fuseMs, `${id} answered too late`);
        assert.ok(answerMs <= fuseMs - BOT_TIMING.lastAnswerMs);
      }
    }
  });

  it("is right about as often as its profile says", () => {
    const round = dealt("multiple-choice");

    for (const id of BOT_IDS) {
      const bot = BOTS[id];
      const right = seeds.filter(
        (seed) => plan(bot, "multiple-choice", seed, round).right,
      ).length;

      assert.ok(
        Math.abs(right / seeds.length - bot.right) < 0.08,
        `${id} right ${right} of ${seeds.length}`,
      );
    }
  });

  it("gives an answer the round accepts exactly when it is right", () => {
    for (const minigame of [
      "word-strike",
      "gap-guard",
      "multiple-choice",
      "sentence-building",
      "listening",
    ] as const) {
      const round = dealt(minigame, 3);

      for (const seed of seeds.slice(0, 60)) {
        const p = plan(BOTS.dash, minigame, seed, round);

        assert.equal(
          isRightAnswer(pack, round, p.answer),
          p.right,
          `${minigame}: ${p.answer}`,
        );
      }
    }
  });

  it("picks one of the options when wrong in a pick game", () => {
    for (const minigame of [
      "gap-guard",
      "multiple-choice",
      "listening",
    ] as const) {
      const round = dealt(minigame, 1);

      for (const seed of seeds.slice(0, 60)) {
        const p = plan(BOTS.dash, minigame, seed, round);

        if (!p.right) {
          assert.ok(round.options?.includes(p.answer), p.answer);
        }
      }
    }
  });

  it("builds the sentence with two neighbouring words swapped when wrong", () => {
    const round = dealt("sentence-building", 2);
    const words = (s: string) => s.toLowerCase().split(/\s+/);
    const right = words(round.accepted[0]);

    for (const seed of seeds.slice(0, 60)) {
      const p = plan(BOTS.dash, "sentence-building", seed, round);

      if (!p.right) {
        const given = words(p.answer);
        const moved = given.flatMap((w, i) => (w === right[i] ? [] : [i]));

        assert.equal(moved.length, 2, p.answer);
        assert.equal(moved[1] - moved[0], 1, p.answer);
      }
    }
  });

  it("makes Word Strike's pretend guesses within its range, none of them the answer", () => {
    for (const id of BOT_IDS) {
      const bot = BOTS[id];
      const [fewest, most] = bot.guesses;

      for (const seed of seeds.slice(0, 80)) {
        const round = dealt("word-strike", seeds.indexOf(seed) % 20);
        const p = plan(bot, "word-strike", seed, round);

        assert.ok(p.guesses.length <= most);

        for (const g of p.guesses) {
          assert.equal(isRightAnswer(pack, round, g.text), false, g.text);
        }

        // Each guess shows and is erased before the next, all before the final answer.
        let free = 0;

        for (const g of p.guesses) {
          assert.ok(g.atMs >= free);
          free = g.atMs + BOT_TIMING.guessHoldMs;
        }

        assert.ok(free <= p.answerMs);

        // There is room for its fewest guesses whenever it answers after a second.
        if (p.answerMs > 1_000 * Math.max(1, fewest)) {
          assert.ok(p.guesses.length >= fewest, `${id} too few guesses`);
        }
      }
    }
  });

  it("guesses words of the round's tier", () => {
    const round = dealt("word-strike", 5);
    const tierWords = new Set(
      pack.words.filter((w) => w.tier === round.tier).map((w) => w.target),
    );

    for (const seed of seeds.slice(0, 40)) {
      for (const g of plan(BOTS.dash, "word-strike", seed, round).guesses) {
        assert.ok(tierWords.has(g.text), g.text);
      }
    }
  });

  it("makes no pretend guesses outside Word Strike", () => {
    for (const seed of seeds.slice(0, 40)) {
      assert.deepEqual(plan(BOTS.dash, "gap-guard", seed).guesses, []);
      assert.deepEqual(plan(BOTS.dash, "multiple-choice", seed).guesses, []);
    }
  });
});

describe("botMoment", () => {
  const plan = {
    answerMs: 3_000,
    right: false,
    answer: "소품",
    guesses: [{ atMs: 1_000, text: "소금" }],
  };

  it("shows dots, then its pretend guess for a moment, then dots again", () => {
    assert.deepEqual(botMoment(plan, 0), { kind: "dots" });
    assert.deepEqual(botMoment(plan, 1_200), { kind: "guess", text: "소금" });
    assert.deepEqual(botMoment(plan, 1_000 + BOT_TIMING.guessHoldMs), {
      kind: "dots",
    });
  });

  it("has answered once its answer time comes", () => {
    assert.deepEqual(botMoment(plan, 3_000), { kind: "answered" });
  });
});
