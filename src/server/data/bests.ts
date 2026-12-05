import { and, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import { untilNextDay } from "@/features/daily/daily";

import { getDb } from "../db";
import { bestScore } from "../schema";

import "server-only";

/** The tag on an account's cached best scores; a best saved updates it. */
export const BESTS_TAG = "bests";

/**
 * An account's best scores in one pack, by minigame id. Private: kept only
 * by this browser's router, until a best saved updates `BESTS_TAG` or the
 * UTC day turns over (#471).
 */
export async function loadBests(
  userId: string,
  packId: string,
): Promise<Record<string, number>> {
  "use cache: private";
  cacheLife(untilNextDay(new Date()));
  cacheTag(BESTS_TAG);

  const rows = await getDb()
    .select({ minigameId: bestScore.minigameId, score: bestScore.score })
    .from(bestScore)
    .where(and(eq(bestScore.userId, userId), eq(bestScore.packId, packId)));

  return Object.fromEntries(rows.map((r) => [r.minigameId, r.score]));
}
