/**
 * Unit tests for a bot game's setup: the PLAY link's search params and back,
 * RANDOM's draw, and the rounds it deals at the bot's level.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { MAX_TIER } from "../../config/game.ts";
import { loadPack } from "../../packs/index.ts";
import { dealDraw } from "../versus/versusRounds.ts";
import {
  botRound,
  botSearch,
  botSettings,
  type BotSetup,
  drawBotGame,
  parseBotSetup,
} from "./botGame.ts";

const pack = await loadPack("ko-en");
const asParams = (search: string) =>
  Object.fromEntries(new URLSearchParams(search));

describe("bot game setup", () => {
  it("reads back the setup its PLAY link carries", () => {
    const setups: BotSetup[] = [
      {
        bot: "sage",
        game: "gap-guard",
        random: null,
        direction: "toTarget",
      },
      {
        bot: "pip",
        game: "word-strike",
        random: ["word-strike", "sentence-building"],
        direction: "toBase",
      },
    ];

    for (const setup of setups) {
      assert.deepEqual(parseBotSetup(asParams(botSearch(setup))), setup);
    }
  });

  it("falls back to DASH, Word Strike and one game for params it doesn't know", () => {
    assert.deepEqual(parseBotSetup({}), {
      bot: "dash",
      game: "word-strike",
      random: null,
      direction: "toTarget",
    });
    assert.deepEqual(
      parseBotSetup({
        bot: "stik",
        game: "chess",
        random: "chess,listening",
        direction: "sideways",
      }),
      { bot: "dash", game: "word-strike", random: null, direction: "toTarget" },
    );
  });

  it("plays every versus game, Matching pairs and Typing race too", () => {
    assert.equal(
      parseBotSetup({ game: "matching-pairs" }).game,
      "matching-pairs",
    );
    assert.equal(parseBotSetup({ game: "typing-race" }).game, "typing-race");
  });

  it("keeps only versus games among RANDOM's ticks", () => {
    assert.deepEqual(
      parseBotSetup({ random: "gap-guard,chess,matching-pairs,typing-race" })
        .random,
      ["gap-guard", "matching-pairs", "typing-race"],
    );
  });

  it("plays the picked game, or for RANDOM never the game just played", () => {
    const fixed: BotSetup = {
      bot: "dash",
      game: "multiple-choice",
      random: null,
      direction: "toTarget",
    };

    assert.equal(
      drawBotGame(pack, fixed, "multiple-choice"),
      "multiple-choice",
    );

    const random: BotSetup = {
      ...fixed,
      random: ["word-strike", "gap-guard", "multiple-choice"],
    };

    for (let i = 0; i < 50; i++) {
      const game = drawBotGame(pack, random, "gap-guard");

      assert.notEqual(game, "gap-guard");
      assert.ok(random.random?.includes(game));
    }
  });

  it("deals from the bot's level", () => {
    assert.equal(
      botSettings("pip", "toTarget", "word-strike").difficulty,
      "easy",
    );
    assert.equal(
      botSettings("dash", "toTarget", "word-strike").difficulty,
      "normal",
    );
    assert.equal(
      botSettings("blitz", "toTarget", "word-strike").difficulty,
      "hard",
    );

    const settings = botSettings("pip", "toTarget", "multiple-choice");

    for (const id of dealDraw(pack, settings).slice(0, 30)) {
      const round = botRound(pack, settings, id, "match");

      assert.ok(round.tier <= MAX_TIER.easy);
    }
  });

  it("deals a round the same way from the same seed", () => {
    const settings = botSettings("sage", "toTarget", "gap-guard");
    const id = dealDraw(pack, settings)[0];

    assert.deepEqual(
      botRound(pack, settings, id, "a").options,
      botRound(pack, settings, id, "a").options,
    );
  });
});
