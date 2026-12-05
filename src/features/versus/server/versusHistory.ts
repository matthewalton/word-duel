import { eq, sql } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { after } from "next/server";

import type { Seat } from "@/features/versus/versus";
import { racePiecesOf } from "@/features/versus/versusRace";
import { WORDBOOK_TAG } from "@/features/wordbook/server/wordbookPage";
import { duelDirection } from "@/game/minigames/shared/ids";
import { loadPack } from "@/packs";

import { getDb } from "../../../server/db";
import { addItemStats } from "../../../server/itemStats";
import { duel, roundResult } from "../../../server/schema";
import { reportVersusError } from "./versusHealth";
import {
  answerLog,
  boardTimeoutLog,
  raceLog,
  type SeatRound,
} from "./versusRoundLog";
import {
  playedOf,
  type Room,
  roundFor,
  type RoundRow,
  sha256Hex,
} from "./versusRules";

import "server-only";

/**
 * Versus rounds in each account seat's word history (#425, ADR 0008),
 * written by the server as each write on a round lands, never from the
 * browser. A guest seat keeps nothing.
 */

/** The seat's account; null for a guest. */
const accountOf = (room: Room, seat: Seat) =>
  seat === "p1" ? room.p1UserId : room.p2UserId;

/** The one recorded game an account's match in this room is, fixed by the room, the match and the account. */
function matchDuelId(room: Room, userId: string): string {
  const h = sha256Hex(`versus:${room.id}:${room.match}:${userId}`);

  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}

/** One account's rounds as one write: its match's recorded game, the round log rows and item stats. */
function accountWrite(
  room: Room,
  row: RoundRow,
  userId: string,
  rounds: readonly SeatRound[],
) {
  const db = getDb();
  const id = matchDuelId(room, userId);
  const { minigame, direction } = playedOf(room, row);
  const times = rounds.map((r) => r.at.getTime());

  return [
    db
      .insert(duel)
      .values({
        id,
        userId,
        packId: room.packId,
        minigameId: minigame,
        direction: duelDirection(minigame, direction),
        mode: "versus",
        // Versus never counts as a best score.
        score: 0,
        stageReached: row.n,
        rounds: rounds.length,
        startedAt: new Date(Math.min(...times)),
        endedAt: new Date(Math.max(...times)),
      })
      .onConflictDoUpdate({
        target: duel.id,
        set: {
          stageReached: sql`greatest(${duel.stageReached}, excluded.stage_reached)`,
          rounds: sql`${duel.rounds} + excluded.rounds`,
          startedAt: sql`least(${duel.startedAt}, excluded.started_at)`,
          endedAt: sql`greatest(${duel.endedAt}, excluded.ended_at)`,
        },
      }),
    db.insert(roundResult).values(
      rounds.map((r) => ({
        itemId: r.itemId,
        promptId: r.promptId,
        promptKind: r.promptKind,
        outcome: r.outcome,
        given: r.given,
        answerMs: r.answerMs,
        at: r.at,
        duelId: id,
        userId,
        packId: room.packId,
        stage: row.n,
      })),
    ),
    addItemStats(
      userId,
      room.packId,
      rounds.map((r) => ({ r, at: r.at })),
    ),
  ] as const;
}

/**
 * Adds rounds from one landed write on round `row` to each account seat's
 * word history, in one transaction. A failed write is reported, never
 * thrown: the round itself has already landed.
 */
async function writeRounds(
  room: Room,
  row: RoundRow,
  rounds: readonly SeatRound[],
): Promise<void> {
  const writes = (["p1", "p2"] as const).flatMap((seat) => {
    const userId = accountOf(room, seat);
    const mine = rounds.filter((r) => r.seat === seat);

    return userId && mine.length > 0
      ? accountWrite(room, row, userId, mine)
      : [];
  });

  if (writes.length === 0) {
    return;
  }

  try {
    // neon-http runs a batch as one transaction.
    await getDb().batch([writes[0], ...writes.slice(1)]);
  } catch (error) {
    reportVersusError("history-failed", error, room);

    return;
  }

  // The players' next Wordbook visit reads the new rounds. Only a server
  // action can clear a browser's private copy, so an account whose own
  // request didn't land the write (a rival's answer, the deadline in a
  // poll) keeps its cached pages until it leaves the room (`leaveRoom`).
  revalidateTag(WORDBOOK_TAG, { expire: 0 });
}

async function writeDeadline(room: Room, row: RoundRow): Promise<void> {
  const round = roundFor(await loadPack(room.packId), room, row);

  await writeRounds(
    room,
    row,
    round.board
      ? boardTimeoutLog(round, row, row.deadline)
      : answerLog(row, round, "deadline", row.deadline),
  );
}

async function writeRaceWords(
  room: Room,
  seat: Seat,
  row: RoundRow,
  from: number,
  typed: readonly string[],
  now: Date,
): Promise<void> {
  const userId = accountOf(room, seat);

  if (!userId) {
    return;
  }

  const pack = await loadPack(room.packId);
  const last = await getDb()
    .select({ endedAt: duel.endedAt })
    .from(duel)
    .where(eq(duel.id, matchDuelId(room, userId)));
  const since =
    last.at(0)?.endedAt ?? new Date(row.deadline.getTime() - row.fuseMs);

  await writeRounds(
    room,
    row,
    raceLog(racePiecesOf(pack, row.promptId), seat, from, typed, now, since),
  );
}

/*
 * Each write is made after the response, so the round lands and reaches
 * both players first: word history never changes the round.
 */

/** Adds rounds from one landed write on round `row` to each account seat's word history. */
export function logRounds(
  room: Room,
  row: RoundRow,
  rounds: readonly SeatRound[],
): void {
  after(() => writeRounds(room, row, rounds));
}

/** A round ended at its deadline (`row` as it ended): too slow for whoever it counts against. */
export function logDeadline(room: Room, row: RoundRow): void {
  after(() => writeDeadline(room, row));
}

/**
 * A Typing race seat's words that landed (`row` as it stood then): each
 * piece they finished. A piece is timed from the seat's last one, which
 * its recorded game's end keeps, or from the race's start. Two sends close
 * together can both read before the first is written; the second piece is
 * then timed from the race's start.
 */
export function logRaceWords(
  room: Room,
  seat: Seat,
  row: RoundRow,
  from: number,
  typed: readonly string[],
  now: Date,
): void {
  after(() => writeRaceWords(room, seat, row, from, typed, now));
}
