import type { Metadata } from "next";
import { Suspense } from "react";

import { ScreenProvider } from "@/components/ScreenAccount";
import { AreaFallback } from "@/components/ScreenFallbacks";
import { AreaScreen } from "@/features/hub/AreaScreen";
import { LeaderboardScreen } from "@/features/leaderboard/LeaderboardScreen";
import { LeaderboardSkeleton } from "@/features/leaderboard/LeaderboardSkeleton";
import { loadLeaderboards } from "@/features/leaderboard/server/data/leaderboard";
import { PackInterfaceText } from "@/i18n/PackInterfaceText";
import { getShellTranslations } from "@/i18n/shellTranslations";
import { loadScreen } from "@/server/data/screen";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getShellTranslations();

  return {
    title: t("leaderboard.title"),
    // Changes by the minute and by the chosen language: kept out of search.
    robots: { index: false },
  };
}

/** The shell is static; the boards stream in once the chosen pack and the account are read (ADR 0018). */
export default function LeaderboardPage() {
  return (
    <Suspense
      fallback={
        <AreaFallback screen="leaderboard">
          <LeaderboardSkeleton />
        </AreaFallback>
      }
    >
      <Area />
    </Suspense>
  );
}

/** The leaderboards for the chosen pack, read alongside the account so they arrive together. */
async function Area() {
  const [screen, leaderboards] = await Promise.all([
    loadScreen(),
    loadLeaderboards(),
  ]);

  return (
    <ScreenProvider {...screen}>
      <PackInterfaceText>
        <AreaScreen screen="leaderboard">
          <LeaderboardScreen leaderboards={leaderboards} />
        </AreaScreen>
      </PackInterfaceText>
    </ScreenProvider>
  );
}
