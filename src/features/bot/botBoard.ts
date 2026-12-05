/**
 * How a bot plays a shared Matching pairs board (ADR 0021): when it makes
 * each pair, which are wrong, the order it takes the board's pairs in, and
 * its bubble between moves. Pure over a random source, so a fixed seed plays
 * a board the same way every time. Relative imports keep it loadable by
 * `node --test`.
 */
import { type BotProfile, VERSUS } from "../../config/game.ts";
import type { Side } from "../../game/types.ts";
import { shuffle } from "../../lib/random.ts";
import type { Seat } from "../versus/versus.ts";
import { claimPair, type Claims } from "../versus/versusPairs.ts";

/** One pair the bot makes, `atMs` after the board is dealt: a right one claims a pair, a wrong one holds it off the board. */
export interface BotPairMove {
  atMs: number;
  right: boolean;
}

export interface BotBoardPlan {
  /** Its moves in order, every one before the board's fuse runs out. */
  moves: BotPairMove[];
  /** The board's pairs (word ids) in the order it takes them. */
  order: string[];
}

type Random = () => number;

/** How `bot` plays a board of these pairs under this fuse, from `random`. */
export function planBotBoard({
  bot,
  itemIds,
  fuseMs,
  random,
}: {
  bot: BotProfile;
  itemIds: readonly string[];
  fuseMs: number;
  random: Random;
}): BotBoardPlan {
  const [low, high] = bot.pairSeconds;
  const gap = () => Math.round((low + random() * (high - low)) * 1000);
  const moves: BotPairMove[] = [];
  let atMs = gap();

  while (atMs < fuseMs) {
    const right = random() >= bot.pairWrong;

    moves.push({ atMs, right });
    // A wrong pair holds it off the board, as it does a player.
    atMs += (right ? 0 : VERSUS.pairLockoutMs) + gap();
  }

  return { moves, order: shuffle(itemIds, random) };
}

/** On a bot game's board the player holds PLAYER 1's claims and the bot PLAYER 2's, so versus's board rules apply as they are. */
export const BOT_SEAT = "p2" satisfies Seat;

/** The side whose heart a board's result breaks: the bot is the rival; null at a draw. */
export const boardLoser = (winner: Seat | null): Side | null =>
  winner == null ? null : winner === BOT_SEAT ? "you" : "rival";

/** The pair the bot takes next: the first in its order that neither side holds; undefined once all are claimed. */
export const botPairPick = (
  order: readonly string[],
  claims: Claims,
): string | undefined =>
  order.find((id) => !claims.p1.includes(id) && !claims.p2.includes(id));

/** The bot's bubble on a board: its X while a wrong pair holds it off, typing dots otherwise. */
export type BotBoardMoment = { kind: "dots" } | { kind: "missed" };

/** The bubble `elapsedMs` after the board is dealt. */
export function botBoardMoment(
  moves: readonly BotPairMove[],
  elapsedMs: number,
): BotBoardMoment {
  const missed = moves.some(
    (m) =>
      !m.right &&
      elapsedMs >= m.atMs &&
      elapsedMs < m.atMs + VERSUS.pairLockoutMs,
  );

  return missed ? { kind: "missed" } : { kind: "dots" };
}

/** The board as the bot's moves leave it: the claims, how many of its moves are made, and whether the board ended (and who took it). */
interface BoardPlay {
  claims: Claims;
  moved: number;
}

/**
 * The bot's moves due by `elapsedMs` after the board is dealt, from `moved`
 * on: each right one claims the next free pair in its order. Stops once a
 * claim ends the board.
 */
export function playBotMoves(
  plan: BotBoardPlan,
  { claims, moved }: BoardPlay,
  elapsedMs: number,
): BoardPlay & { ended: boolean; winner: Seat | null } {
  let play = { claims, moved };

  for (const move of plan.moves.slice(moved)) {
    if (move.atMs > elapsedMs) {
      break;
    }

    play = { ...play, moved: play.moved + 1 };

    const pick = move.right ? botPairPick(plan.order, play.claims) : undefined;
    const claim =
      pick === undefined
        ? null
        : claimPair(play.claims, BOT_SEAT, pick, plan.order.length);

    if (claim) {
      play = { ...play, claims: claim.claims };

      if (claim.ended) {
        return { ...play, ended: true, winner: claim.winner };
      }
    }
  }

  return { ...play, ended: false, winner: null };
}
