/**
 * Unit tests for the daily challenge's set, UTC day and streak.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DAILY_ITEMS } from "../../config/game.ts";
import { duelReducer, initialDuel, isDailyDone } from "../../game/duel.ts";
import type { Round } from "../../game/types.ts";
import { seededShuffle } from "../../lib/random.ts";
import type { LanguagePack } from "../../packs/types.ts";
import {
  completedDay,
  dailySquares,
  dailyStatusOf,
  dailyWords,
  dayBefore,
  hubDailyStatus,
  isDailyRun,
  msUntilNextDay,
  secondsUntilNextDay,
  shownStreak,
  streakAfter,
  utcDay,
} from "./daily.ts";

const words = Array.from({ length: 40 }, (_, i) => ({
  id: `w${i}`,
  target: `t${i}`,
  base: [`b${i}`],
  tier: 1 + (i % 3),
}));
const pack = {
  meta: { id: "xx", target: { code: "xx" }, base: { code: "en" } },
  matching: {},
  words,
  gaps: [],
  grammar: [],
} as unknown as LanguagePack;

describe("utcDay", () => {
  it("changes at 00:00 UTC, whatever the local zone", () => {
    assert.equal(utcDay(new Date("2026-12-01T23:59:59.999Z")), "2026-12-01");
    assert.equal(utcDay(new Date("2026-12-02T00:00:00.000Z")), "2026-12-02");
    assert.equal(dayBefore("2026-03-01"), "2026-02-28");
  });
  it("counts down to the next midnight", () => {
    assert.equal(
      msUntilNextDay(new Date("2026-12-01T18:48:00Z")),
      (5 * 60 + 12) * 60_000,
    );
    assert.equal(
      msUntilNextDay(new Date("2026-12-01T00:00:00Z")),
      24 * 60 * 60_000,
    );
  });
});

describe("dailyWords", () => {
  it("is the same for everyone on a day, in the same order", () => {
    const a = dailyWords(pack, "2026-12-01").map((w) => w.id);

    assert.deepEqual(
      a,
      dailyWords(pack, "2026-12-01").map((w) => w.id),
    );
    assert.equal(a.length, DAILY_ITEMS);
    assert.equal(new Set(a).size, DAILY_ITEMS);
  });
  it("uses Normal tiers only, and differs by day and by pack", () => {
    const day = dailyWords(pack, "2026-12-01");

    assert.ok(day.every((w) => w.tier <= 2));
    assert.notDeepEqual(day, dailyWords(pack, "2026-12-02"));
    const other: LanguagePack = { ...pack, meta: { ...pack.meta, id: "yy" } };

    assert.notDeepEqual(day, dailyWords(other, "2026-12-01"));
  });
  it("seeded shuffle keeps every item", () => {
    assert.deepEqual(
      [...seededShuffle([1, 2, 3, 4, 5], "s")].sort(),
      [1, 2, 3, 4, 5],
    );
  });
});

describe("daily run checks", () => {
  const day = "2026-12-01";
  const ids = dailyWords(pack, day).map((w) => w.id);
  const run = { minigameId: "word-strike", direction: "toBase", itemIds: ids };

  it("accepts the set in order, whole or as far as it got", () => {
    assert.ok(isDailyRun(run, pack, day));
    assert.ok(isDailyRun({ ...run, itemIds: ids.slice(0, 4) }, pack, day));
  });
  it("rejects another order, too many rounds, another minigame or direction", () => {
    assert.ok(
      !isDailyRun(
        { ...run, itemIds: [ids[1], ids[0], ...ids.slice(2)] },
        pack,
        day,
      ),
    );
    assert.ok(!isDailyRun({ ...run, itemIds: [...ids, ids[0]] }, pack, day));
    assert.ok(!isDailyRun({ ...run, minigameId: "gap-guard" }, pack, day));
    assert.ok(!isDailyRun({ ...run, direction: "toTarget" }, pack, day));
  });
  it("counts only a full run dealt today", () => {
    assert.equal(completedDay({ ...run, day }, pack, day), day);
    assert.equal(
      completedDay({ ...run, day, itemIds: ids.slice(0, 9) }, pack, day),
      null,
    );
    assert.equal(completedDay({ ...run, day }, pack, "2026-12-02"), null);
  });
});

describe("streak", () => {
  it("starts at 1, continues after yesterday, resets after a gap, holds on a repeat", () => {
    assert.equal(streakAfter(null, "2026-12-01"), 1);
    assert.equal(
      streakAfter({ lastDay: "2026-11-30", current: 4 }, "2026-12-01"),
      5,
    );
    assert.equal(
      streakAfter({ lastDay: "2026-11-29", current: 4 }, "2026-12-01"),
      1,
    );
    assert.equal(
      streakAfter({ lastDay: "2026-12-01", current: 4 }, "2026-12-01"),
      4,
    );
  });
  it("shows a streak that is still alive, and 0 once a day was missed", () => {
    assert.equal(shownStreak(null, "2026-12-01"), 0);
    assert.equal(
      shownStreak({ lastDay: "2026-11-30", current: 4 }, "2026-12-01"),
      4,
    );
    assert.equal(
      shownStreak({ lastDay: "2026-11-29", current: 4 }, "2026-12-01"),
      0,
    );
  });
  it("the day changing at UTC midnight continues the run", () => {
    const row = {
      lastDay: utcDay(new Date("2026-12-01T23:59:59Z")),
      current: 2,
    };

    assert.equal(streakAfter(row, utcDay(new Date("2026-12-02T00:00:00Z"))), 3);
  });
});

describe("a daily duel", () => {
  const round: Round = {
    itemId: "w0",
    promptId: "w0",
    tier: 1,
    promptKind: "toBase",
    prompt: { text: "t", lang: "xx", dir: "ltr" },
    accepted: ["b"],
    reveal: { text: "b", lang: "en", dir: "ltr" },
    answerLang: { code: "en", dir: "ltr", name: "Test", script: "latin" },
  };
  const play = (answers: ("rival" | "you")[], dailyTotal = 3) => {
    let s = duelReducer(
      initialDuel(round, { dailyTotal, minigame: "word-strike" }),
      {
        type: "countdown",
      },
    );

    s = duelReducer(s, { type: "start", round, at: 0 });

    return answers.reduce((st, loser, i) => {
      const next = duelReducer(st, {
        type: "resolve",
        loser,
        reason: loser === "rival" ? "correct" : "wrong",
        at: i,
      });

      return next.outcome?.gameOver
        ? duelReducer(next, { type: "gameOver" })
        : duelReducer(next, { type: "next", round, at: i });
    }, s);
  };

  it("ends after the last item and is done, win or lose", () => {
    const won = play(["rival", "rival", "rival"]);

    assert.equal(won.phase, "gameOver");
    assert.ok(isDailyDone(won));
    const lostLast = play(["rival", "rival", "you"]);

    assert.ok(isDailyDone(lostLast));
  });
  it("keeps going through any number of misses, and is done at the last item", () => {
    const misses = Array.from({ length: 9 }, () => "you" as const);

    assert.equal(play(misses, 10).phase, "playing");
    const allMissed = play([...misses, "you"], 10);

    assert.equal(allMissed.phase, "gameOver");
    assert.ok(isDailyDone(allMissed));
  });
  it("marks one square per item: right, missed, the one asked, then those to come", () => {
    assert.deepEqual(dailySquares(play(["rival", "you"], 4)), [
      "right",
      "missed",
      "now",
      "toCome",
    ]);
  });
  it("marks no square as asked while a round's band shows, or at the end", () => {
    const shown = duelReducer(play(["rival"], 3), {
      type: "resolve",
      loser: "you",
      reason: "timeout",
      at: 9,
    });

    assert.deepEqual(dailySquares(shown), ["right", "missed", "toCome"]);
    assert.deepEqual(dailySquares(play(["rival", "you", "rival"])), [
      "right",
      "missed",
      "right",
    ]);
  });
  it("is still being played before the last item, and never sets a best", () => {
    const mid = play(["rival", "you"], 10);

    assert.equal(mid.phase, "playing");
    assert.equal(play(["rival", "rival", "rival"]).newBest, false);
  });
});

describe("secondsUntilNextDay", () => {
  it("counts whole seconds to the next UTC midnight", () => {
    assert.equal(
      secondsUntilNextDay(new Date("2026-12-03T23:00:00Z")),
      60 * 60,
    );
  });

  it("rounds a part second up, so the cache never ends before midnight", () => {
    assert.equal(secondsUntilNextDay(new Date("2026-12-03T23:59:59.200Z")), 1);
  });
});

describe("dailyStatusOf", () => {
  const now = new Date("2026-12-03T10:00:00Z");

  it("is not done with no streak when the account never completed one", () => {
    assert.deepEqual(dailyStatusOf(null, now), {
      day: "2026-12-03",
      streak: 0,
      doneToday: false,
    });
  });

  it("keeps yesterday's run alive, not done today", () => {
    assert.deepEqual(
      dailyStatusOf({ lastDay: "2026-12-02", current: 4 }, now),
      { day: "2026-12-03", streak: 4, doneToday: false },
    );
  });

  it("is done once today's challenge is completed", () => {
    assert.deepEqual(
      dailyStatusOf({ lastDay: "2026-12-03", current: 5 }, now),
      { day: "2026-12-03", streak: 5, doneToday: true },
    );
  });
});

describe("hubDailyStatus", () => {
  const status = { day: "2026-12-04", streak: 6, doneToday: true };

  it("keeps the account's status when the pack has a daily today", () => {
    assert.deepEqual(hubDailyStatus(status, true), status);
  });

  it("shows a streak of 0, not done, when the pack has no daily today", () => {
    assert.deepEqual(hubDailyStatus(status, false), {
      day: "2026-12-04",
      streak: 0,
      doneToday: false,
    });
  });

  it("keeps a guest's null either way", () => {
    assert.equal(hubDailyStatus(null, true), null);
    assert.equal(hubDailyStatus(null, false), null);
  });
});
