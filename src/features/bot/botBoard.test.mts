/**
 * Unit tests for how a bot plays a shared Matching pairs board: when it
 * makes its pairs, how often one is wrong, which pair it takes, and what its
 * bubble shows, all from a fixed seed.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { BOT_IDS, BOTS, VERSUS } from "../../config/game.ts";
import { seededRandom } from "../../lib/random.ts";
import {
  boardLoser,
  botBoardMoment,
  botPairPick,
  planBotBoard,
  playBotMoves,
} from "./botBoard.ts";

const itemIds = ["w1", "w2", "w3", "w4", "w5", "w6"];
const fuseMs = 30_000;
const seeds = Array.from({ length: 300 }, (_, i) => `seed-${i}`);

const plan = (id: (typeof BOT_IDS)[number], seed: string) =>
  planBotBoard({
    bot: BOTS[id],
    itemIds,
    fuseMs,
    random: seededRandom(seed),
  });

describe("planBotBoard", () => {
  it("plays the same board the same way from the same seed", () => {
    assert.deepEqual(plan("sage", "fixed"), plan("sage", "fixed"));
  });

  it("makes each pair its profile's seconds after the last, and waits out a wrong pair's lockout", () => {
    for (const id of BOT_IDS) {
      const [low, high] = BOTS[id].pairSeconds;

      for (const seed of seeds.slice(0, 50)) {
        const { moves } = plan(id, seed);
        let last = 0;
        let lockout = 0;

        for (const move of moves) {
          const gap = move.atMs - last - lockout;

          assert.ok(gap >= low * 1000 - 1 && gap <= high * 1000 + 1, id);
          last = move.atMs;
          lockout = move.right ? 0 : VERSUS.pairLockoutMs;
        }
      }
    }
  });

  it("makes every move before the board's fuse runs out", () => {
    for (const id of BOT_IDS) {
      for (const seed of seeds.slice(0, 50)) {
        assert.ok(plan(id, seed).moves.every((m) => m.atMs < fuseMs));
      }
    }
  });

  it("makes about its profile's share of wrong pairs", () => {
    for (const id of BOT_IDS) {
      const moves = seeds.flatMap((seed) => plan(id, seed).moves);
      const wrong = moves.filter((m) => !m.right).length / moves.length;

      assert.ok(Math.abs(wrong - BOTS[id].pairWrong) < 0.05, `${id}: ${wrong}`);
    }
  });

  it("takes the board's pairs in a shuffled order of its own", () => {
    const { order } = plan("blitz", "fixed");

    assert.deepEqual([...order].sort(), itemIds);
    assert.ok(
      seeds.some((seed) => plan("blitz", seed).order.join() !== itemIds.join()),
    );
  });
});

describe("botPairPick", () => {
  const order = ["w3", "w1", "w2"];

  it("takes the first pair in its order that neither side holds", () => {
    assert.equal(botPairPick(order, { p1: [], p2: [] }), "w3");
    assert.equal(botPairPick(order, { p1: ["w3"], p2: ["w1"] }), "w2");
  });

  it("has nothing to take once every pair is claimed", () => {
    assert.equal(
      botPairPick(order, { p1: ["w3", "w2"], p2: ["w1"] }),
      undefined,
    );
  });
});

describe("botBoardMoment", () => {
  const moves = [
    { atMs: 2_000, right: true },
    { atMs: 4_000, right: false },
    { atMs: 9_000, right: true },
  ];

  it("shows typing dots between its moves", () => {
    assert.deepEqual(botBoardMoment(moves, 0), { kind: "dots" });
    assert.deepEqual(botBoardMoment(moves, 3_000), { kind: "dots" });
    assert.deepEqual(botBoardMoment(moves, 4_000 + VERSUS.pairLockoutMs), {
      kind: "dots",
    });
  });

  it("shows its X while a wrong pair holds it off the board", () => {
    assert.deepEqual(botBoardMoment(moves, 4_000), { kind: "missed" });
    assert.deepEqual(botBoardMoment(moves, 4_000 + VERSUS.pairLockoutMs - 1), {
      kind: "missed",
    });
  });
});

describe("playBotMoves", () => {
  const plan = {
    moves: [
      { atMs: 1_000, right: true },
      { atMs: 2_000, right: false },
      { atMs: 5_000, right: true },
      { atMs: 6_000, right: true },
      { atMs: 7_000, right: true },
    ],
    order: ["w1", "w2", "w3", "w4", "w5", "w6"],
  };
  const start = { claims: { p1: [], p2: [] }, moved: 0 };

  it("makes nothing before its first move is due", () => {
    assert.deepEqual(playBotMoves(plan, start, 999), {
      ...start,
      ended: false,
      winner: null,
    });
  });

  it("claims a pair for each right move due, none for a wrong one", () => {
    assert.deepEqual(playBotMoves(plan, start, 5_000), {
      claims: { p1: [], p2: ["w1", "w2"] },
      moved: 3,
      ended: false,
      winner: null,
    });
  });

  it("skips the pairs the player holds, and carries on from the moves already made", () => {
    const played = { claims: { p1: ["w2"], p2: ["w1"] }, moved: 1 };

    assert.deepEqual(playBotMoves(plan, played, 5_500).claims, {
      p1: ["w2"],
      p2: ["w1", "w3"],
    });
  });

  it("ends the board once it holds four pairs, and stops there", () => {
    assert.deepEqual(playBotMoves(plan, start, 60_000), {
      claims: { p1: [], p2: ["w1", "w2", "w3", "w4"] },
      moved: 5,
      ended: true,
      winner: "p2",
    });
  });

  it("ends the board once every pair is claimed, the side with more taking it", () => {
    const played = {
      claims: { p1: ["w1", "w2", "w3"], p2: ["w4", "w5"] },
      moved: 0,
    };

    assert.deepEqual(playBotMoves(plan, played, 1_000), {
      claims: { p1: ["w1", "w2", "w3"], p2: ["w4", "w5", "w6"] },
      moved: 1,
      ended: true,
      winner: null,
    });
  });
});

describe("boardLoser", () => {
  it("breaks the heart of the side with fewer pairs: the bot is the rival", () => {
    assert.equal(boardLoser("p1"), "rival");
    assert.equal(boardLoser("p2"), "you");
    assert.equal(boardLoser(null), null);
  });
});
