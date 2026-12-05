import * as Sentry from "@sentry/nextjs";
import { eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { headers } from "next/headers";
import { cache } from "react";

import { linkedProviders, type ProviderId } from "@/features/account/providers";
import { untilNextDay } from "@/features/daily/daily";

import { giveUsername } from "../../features/account/server/usernameStore";
import { getAuth } from "../auth";
import { getDb } from "../db";
import { account, user } from "../schema";

import "server-only";

/** The signed-in player, as much of the account as the screens show. */
export type AccountUser = {
  id: string;
  name: string;
  /** The account's username, shown in the account menu (#364). */
  username: string;
  /** The sign-in methods linked to the account, in the sign-in panel's order. */
  providers: ProviderId[];
};

/** Updated when the player changes their username. */
export const USER_TAG = "user";

/**
 * The signed-in player, or null for a guest. Better Auth's cookie cache
 * spares the database the session read (#238); the linked sign-in methods
 * are one more read, so the account menu opens fully drawn. Private, so a
 * page's prefetch can include it (a prerender may not wait on the database
 * outside a cache scope), kept by this browser's router until the UTC day
 * turns over (#471); signing out renders the page again. An account made
 * before usernames is given one here, on its first read (#364).
 */
async function readCurrentUser(): Promise<AccountUser | null> {
  "use cache: private";
  cacheLife(untilNextDay(new Date()));
  cacheTag(USER_TAG);

  const session = await getAuth().api.getSession({ headers: await headers() });

  if (!session) {
    return null;
  }

  const { id, name } = session.user;
  const db = getDb();
  const [rows, users] = await Promise.all([
    db
      .select({ providerId: account.providerId })
      .from(account)
      .where(eq(account.userId, id)),
    db.select({ username: user.username }).from(user).where(eq(user.id, id)),
  ]);

  return {
    id,
    name,
    username: users.at(0)?.username ?? (await giveUsername(id, name)),
    providers: linkedProviders(rows.map((r) => r.providerId)),
  };
}

/**
 * The signed-in player for this request, read once per render. A request
 * read, so it sits behind a page's `<Suspense>`. The request's Sentry events
 * carry the account id, nothing else about the player (ADR 0020).
 */
export const getCurrentUser = cache(async () => {
  const current = await readCurrentUser();

  Sentry.setUser(current && { id: current.id });

  return current;
});
