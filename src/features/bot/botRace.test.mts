/**
 * Unit tests for how a bot runs a Typing race: its pace, its mistyped words
 * and where it stands at any moment, all from a fixed seed.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { BOT_IDS, BOT_TIMING, BOTS, RACE } from "../../config/game.ts";
import { isRightWord } from "../../game/minigames/typing-race/raceWord.ts";
import { seededRandom } from "../../lib/random.ts";
import { botRaceAt, planBotRace } from "./botRace.ts";

const words = Array.from(
  { length: 300 },
  (_, i) => ["사과", "hello", "a", "école", "학교에"][i % 5],
);
const seeds = Array.from({ length: 200 }, (_, i) => `seed-${i}`);

const plan = (id: (typeof BOT_IDS)[number], seed: string) =>
  planBotRace({ bot: BOTS[id], words, random: seededRandom(seed) });

describe("planBotRace", () => {
  it("runs the same race the same way from the same seed", () => {
    assert.deepEqual(plan("blitz", "fixed"), plan("blitz", "fixed"));
  });

  it("finishes about its profile's words per minute, all within the race", () => {
    for (const id of BOT_IDS) {
      const counts = seeds.map((seed) => plan(id, seed).length);
      const mean = counts.reduce((a, b) => a + b, 0) / counts.length;

      assert.ok(Math.abs(mean - BOTS[id].raceWpm) <= 1.5, `${id}: ${mean}`);
      assert.ok(
        seeds.every((seed) =>
          plan(id, seed).every((w) => w.atMs > 0 && w.atMs < RACE.runMs),
        ),
      );
    }
  });

  it("types each word in the text's order, right ones exactly as shown", () => {
    plan("sage", "fixed").forEach((w, i) => {
      if (w.right) {
        assert.equal(w.typed, words[i]);
      }
    });
  });

  it("mistypes about its profile's share of words, each one the race's rule calls wrong", () => {
    for (const id of BOT_IDS) {
      const typed = seeds.flatMap((seed) =>
        plan(id, seed).map((w, i) => ({ ...w, shown: words[i] })),
      );
      const wrong = typed.filter((w) => !w.right);

      assert.ok(
        Math.abs(wrong.length / typed.length - BOTS[id].raceWrong) < 0.04,
        id,
      );
      assert.ok(
        wrong.every((w) => w.typed !== "" && !isRightWord(w.shown, w.typed)),
      );
    }
  });

  it("stops when the dealt text runs out", () => {
    const short = planBotRace({
      bot: BOTS.blitz,
      words: ["one", "two"],
      random: seededRandom("fixed"),
    });

    assert.equal(short.length, 2);
  });
});

describe("botRaceAt", () => {
  const race = [
    { atMs: 1_000, typed: "one", right: true },
    { atMs: 2_000, typed: "tw", right: false },
    { atMs: 5_000, typed: "three", right: true },
  ];

  it("counts the words finished and right so far, as typed", () => {
    assert.deepEqual(botRaceAt(race, 500).progress, { finished: 0, right: 0 });
    assert.deepEqual(botRaceAt(race, 2_000), {
      progress: { finished: 2, right: 1 },
      typed: ["one", "tw"],
      wrong: "tw",
    });
    assert.deepEqual(botRaceAt(race, 60_000).progress, {
      finished: 3,
      right: 2,
    });
  });

  it("shows a mistyped word for a moment, then nothing", () => {
    assert.equal(botRaceAt(race, 1_500).wrong, null);
    assert.equal(
      botRaceAt(race, 2_000 + BOT_TIMING.wrongWordHoldMs - 1).wrong,
      "tw",
    );
    assert.equal(
      botRaceAt(race, 2_000 + BOT_TIMING.wrongWordHoldMs).wrong,
      null,
    );
  });
});
