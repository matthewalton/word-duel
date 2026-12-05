import { useState } from "react";

import { BOTS, MATCH, VERSUS } from "@/config/game";
import type { Round } from "@/game/types";
import { seededRandom } from "@/lib/random";
import type { LanguagePack } from "@/packs/types";

import {
  boardWinner,
  claimedKeys,
  claimPair,
  type Claims,
  judgePair,
  seatRound,
} from "../versus/versusPairs";
import { LOCKOUT_PIPS, lockoutPips } from "../versus/versusPairsView";
import {
  boardLoser,
  type BotBoardMoment,
  botBoardMoment,
  type BotBoardPlan,
  planBotBoard,
  playBotMoves,
} from "./botBoard";
import { botExpression } from "./botExpression";
import {
  type BotMatch,
  botRank,
  botRound,
  botSettings,
  type BotSetup,
} from "./botGame";
import { useBotSounds, useBotVersus } from "./useBotVersus";

/** No pairs claimed; one array for every render, so the board's focus effect keyed on it doesn't re-run. */
const NO_KEYS: readonly string[] = [];

/** The board on screen, as both sides play it. The player holds PLAYER 1's claims, the bot PLAYER 2's (`BOT_SEAT`). */
interface BotBoard {
  /** The board with its pairs: what the player's pairs are judged against. */
  round: Round;
  rank: (option: string) => string;
  plan: BotBoardPlan;
  /** When the board was dealt (performance.now). */
  startedAt: number;
  claims: Claims;
  /** The claimed pairs' tile keys, changed only by a claim. */
  keys: Claims;
  /** The bot's moves made so far. */
  moved: number;
  /** A wrong pair holds the player off the board until then (performance.now); null when free. */
  youUntil: number | null;
  /** The WRONG band's pips still lit. */
  pips: number;
  moment: BotBoardMoment;
}

const NO_CLAIMS: Claims = { p1: [], p2: [] };

/**
 * A bot match in Matching pairs, on one shared board as a room's (ADR
 * 0012): the bot makes its pairs at its profile's pace, a wrong one showing
 * only an X in its bubble and holding it off the board; the player's pairs
 * are judged here. A board ends when a side has four pairs, all are claimed,
 * or its fuse runs out; the side with more takes it.
 */
export function useBotBoard(
  pack: LanguagePack,
  setup: BotSetup,
  match: BotMatch,
) {
  const settings = botSettings(setup.bot, setup.direction, "matching-pairs");
  const [board, setBoard] = useState<BotBoard | null>(null);
  /** The board with its pairs and its tiles' rank; each board's seed is its own, so its tiles' keys are too. */
  const boardAt = (n: number) => {
    const seed = `${match.seed}:${n}`;
    const rank = botRank(seed);
    const promptId = match.draw[n % match.draw.length];

    return { round: botRound(pack, settings, promptId, seed), rank };
  };
  const pairs = board?.round.board?.pairs.length ?? MATCH.pairsPerBoard;

  const withClaims = (b: BotBoard, claims: Claims): BotBoard => ({
    ...b,
    claims,
    keys: {
      p1: claimedKeys(b.rank, claims.p1),
      p2: claimedKeys(b.rank, claims.p2),
    },
  });

  const { state, fuseLit, resolve } = useBotVersus({
    game: "matching-pairs",
    // The board as a room's browsers get it: tiles by key, nothing saying which pair.
    roundAt: (n) => {
      const { round, rank } = boardAt(n);

      return seatRound(round, rank);
    },
    onDeal: (_, n, at, fuseMs) => {
      const { round, rank } = boardAt(n);

      setBoard({
        round,
        rank,
        plan: planBotBoard({
          bot: BOTS[setup.bot],
          itemIds: (round.board?.pairs ?? []).map((p) => p.itemId),
          fuseMs,
          random: seededRandom(`${match.seed}:${n}`),
        }),
        startedAt: at,
        claims: NO_CLAIMS,
        keys: { p1: NO_KEYS, p2: NO_KEYS },
        moved: 0,
        youUntil: null,
        pips: 0,
        moment: { kind: "dots" },
      });
    },
    // The bot's moves come due, its bubble follows, and the player's lockout runs down.
    frame: (now) => {
      if (!board || state.phase !== "playing") {
        return;
      }

      const elapsed = now - board.startedAt;
      const play = playBotMoves(board.plan, board, elapsed);
      const moment = botBoardMoment(board.plan.moves, elapsed);
      const pips = lockoutPips(board.youUntil, now);

      if (
        play.moved === board.moved &&
        moment.kind === board.moment.kind &&
        pips === board.pips
      ) {
        return;
      }

      const claimed =
        play.claims === board.claims ? board : withClaims(board, play.claims);

      setBoard({ ...claimed, moved: play.moved, moment, pips });

      if (play.ended) {
        resolve({ loser: boardLoser(play.winner), reason: "correct" });
      }
    },
    timeoutLoser: () => boardLoser(boardWinner(board?.claims ?? NO_CLAIMS)),
  });

  /** The player's pair: a right one claims it, and may end the board; a wrong one holds them off the board. */
  const onSubmit = (given: string) => {
    if (state.phase !== "playing" || !board || board.pips > 0) {
      return;
    }

    const itemId = judgePair(board.round, board.rank, given);

    if (itemId == null) {
      setBoard({
        ...board,
        youUntil: performance.now() + VERSUS.pairLockoutMs,
        pips: LOCKOUT_PIPS,
      });

      return;
    }

    const claim = claimPair(board.claims, "p1", itemId, pairs);

    if (!claim) {
      return;
    }

    setBoard(withClaims(board, claim.claims));

    if (claim.ended) {
      resolve({ loser: boardLoser(claim.winner), reason: "correct" });
    }
  };

  const playing = state.phase === "playing";
  const lockedOut = playing && (board?.pips ?? 0) > 0;
  const botMissed = playing && board?.moment.kind === "missed";

  useBotSounds(state, fuseLit, lockedOut);

  return {
    state,
    fuseLit,
    lockedOut,
    face: botExpression({
      phase: state.phase,
      loser: state.outcome?.loser ?? null,
      botOut: botMissed,
      botHearts: state.hearts.rival,
    }),
    bubble: { moment: playing ? (board?.moment ?? null) : null, wrong: null },
    /** Each side's claimed tiles, and the lockout's pips still lit. */
    tiles: {
      mine: board?.keys.p1 ?? NO_KEYS,
      theirs: board?.keys.p2 ?? NO_KEYS,
      pips: lockedOut ? (board?.pips ?? 0) : 0,
    },
    /** Each side's pairs, for the HUD and the band; none at game over, which has its own summary. */
    pairs:
      board && state.phase !== "gameOver"
        ? { you: board.claims.p1.length, rival: board.claims.p2.length }
        : undefined,
    onSubmit,
  };
}
