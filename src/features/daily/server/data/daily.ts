import { and, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import {
  type DailyStatus,
  dailyStatusOf,
  untilNextDay,
} from "@/features/daily/daily";

import { getDb } from "../../../../server/db";
import { dailyStreak } from "../../../../server/schema";

import "server-only";

/** The tag on an account's cached daily status; a daily run recorded updates it. */
export const DAILY_TAG = "daily";

/** Where an account stands today in one pack's daily challenge, read fresh. */
export async function readDailyStatus(
  userId: string,
  packId: string,
): Promise<DailyStatus> {
  const row = (
    await getDb()
      .select({ lastDay: dailyStreak.lastDay, current: dailyStreak.current })
      .from(dailyStreak)
      .where(
        and(eq(dailyStreak.userId, userId), eq(dailyStreak.packId, packId)),
      )
  ).at(0);

  return dailyStatusOf(row ?? null, new Date());
}

/**
 * `readDailyStatus`, cached in this browser's router until the next UTC day,
 * when a new challenge starts; a daily run recorded updates `DAILY_TAG`.
 */
export async function loadDailyStatus(
  userId: string,
  packId: string,
): Promise<DailyStatus> {
  "use cache: private";
  cacheLife(untilNextDay(new Date()));
  cacheTag(DAILY_TAG);

  return readDailyStatus(userId, packId);
}
