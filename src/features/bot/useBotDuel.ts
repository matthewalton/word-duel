import { useState } from "react";

import { BOTS } from "@/config/game";
import { seededRandom } from "@/lib/random";
import type { LanguagePack } from "@/packs/types";

import { isRightAnswer } from "../versus/versusRounds";
import { botExpression } from "./botExpression";
import { type BotMatch, botRound, botSettings, type BotSetup } from "./botGame";
import {
  type BotMoment,
  botMoment,
  type BotPlan,
  type BotRoundMinigameId,
  planBotRound,
} from "./botPlan";
import { useBotSounds, useBotVersus } from "./useBotVersus";

/** The round on screen, as the bot plays it. */
interface BotRound {
  plan: BotPlan;
  /** When the round's clock started (performance.now); null until a Listening word has been said once. */
  startedAt: number | null;
  moment: BotMoment;
  /** The bot answered wrong, so it is out of the round. */
  out: boolean;
  /** How long its right answer took, once it struck first. */
  tookMs: number | null;
  /** The player answered wrong and is out of the round; what they answered. */
  youGiven: string | null;
}

const sameMoment = (a: BotMoment, b: BotMoment) =>
  a.kind === b.kind &&
  (a.kind !== "guess" || (b.kind === "guess" && a.text === b.text));

/**
 * A bot match in a one-answer game: each round the bot plays its plan
 * against the clock (typing dots, pretend guesses, its final answer), and
 * the player's answers are judged here.
 */
export function useBotDuel(
  pack: LanguagePack,
  setup: BotSetup,
  match: BotMatch,
  game: BotRoundMinigameId,
) {
  const settings = botSettings(setup.bot, setup.direction, game);
  const [bot, setBot] = useState<BotRound | null>(null);

  const { state, fuseLit, resolve, onSpoken } = useBotVersus({
    game,
    roundAt: (n) =>
      botRound(
        pack,
        settings,
        match.draw[n % match.draw.length],
        `${match.seed}:${n}`,
      ),
    onDeal: (round, n, at, fuseMs) =>
      setBot({
        plan: planBotRound({
          bot: BOTS[setup.bot],
          pack,
          round,
          minigame: game,
          fuseMs,
          random: seededRandom(`${match.seed}:${n}`),
        }),
        startedAt: round.spoken ? null : at,
        moment: { kind: "dots" },
        out: false,
        tookMs: null,
        youGiven: null,
      }),
    // The bot's play: its bubble follows the plan, and its final answer lands on time.
    frame: (now) => {
      if (!bot || state.phase !== "playing" || bot.moment.kind === "answered") {
        return;
      }

      const startedAt = bot.startedAt ?? (state.promptSpoken ? now : null);

      if (startedAt == null) {
        return;
      }

      const moment = botMoment(bot.plan, now - startedAt);

      if (moment.kind === "answered" && bot.plan.right) {
        setBot({ ...bot, startedAt, moment, tookMs: now - startedAt });
        resolve({
          loser: "you",
          reason: "correct",
          given: bot.youGiven ?? undefined,
        });
      } else if (moment.kind === "answered") {
        setBot({ ...bot, startedAt, moment, out: true });

        // Both sides wrong: nobody takes the round.
        if (bot.youGiven != null) {
          resolve({ loser: null, reason: "wrong", given: bot.youGiven });
        }
      } else if (
        !sameMoment(moment, bot.moment) ||
        startedAt !== bot.startedAt
      ) {
        setBot({ ...bot, startedAt, moment });
      }
    },
  });

  /** The player's answer: right takes the round; wrong puts them out of it, and ends it if the bot is out too. */
  const onSubmit = (answer: string) => {
    if (state.phase !== "playing" || !bot || bot.youGiven != null) {
      return;
    }

    if (isRightAnswer(pack, state.round, answer)) {
      resolve({ loser: "rival", reason: "correct", given: answer });
    } else if (bot.out) {
      resolve({ loser: null, reason: "wrong", given: answer });
    } else {
      setBot({ ...bot, youGiven: answer });
    }
  };

  // Out of the open round: the player after a wrong answer, the bot after its own (its answer shows until game over).
  const youOut = state.phase === "playing" && bot?.youGiven != null;
  const botWrong =
    bot?.out === true && state.phase !== "gameOver" ? bot.plan.answer : null;

  useBotSounds(state, fuseLit, youOut);

  return {
    state,
    fuseLit,
    youOut,
    face: botExpression({
      phase: state.phase,
      loser: state.outcome?.loser ?? null,
      botOut: botWrong != null,
      botHearts: state.hearts.rival,
    }),
    bubble: {
      moment: state.phase === "playing" ? (bot?.moment ?? null) : null,
      wrong: botWrong,
    },
    rivalMs: bot?.tookMs ?? undefined,
    onSubmit,
    onSpoken,
  };
}
