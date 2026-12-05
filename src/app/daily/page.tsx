import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { ScreenProvider } from "@/components/ScreenAccount";
import { DailyScreen } from "@/features/daily/DailyScreen";
import { DailySkeleton } from "@/features/daily/DailySkeleton";
import { loadDailyStatus } from "@/features/daily/server/data/daily";
import { shownPackId } from "@/features/language/packCookie";
import { hasDailySet } from "@/features/language/server/chosenPack";
import { PackInterfaceText } from "@/i18n/PackInterfaceText";
import { getShellTranslations } from "@/i18n/shellTranslations";
import { loadScreen } from "@/server/data/screen";

import styles from "@/features/duel/game.module.css";

/** Accounts only, so it is not indexed. */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getShellTranslations();

  return {
    title: t("daily.title"),
    robots: { index: false },
  };
}

/** The shell is static; the screen streams in once the chosen pack and the account are read (ADR 0011). */
export default function DailyPage() {
  return (
    <Suspense fallback={<Fallback />}>
      <Daily />
    </Suspense>
  );
}

/** The static shell's skeleton of the daily duel, its words unseen until the interface language is known. */
async function Fallback() {
  const t = await getShellTranslations();

  return (
    <div className={styles.page}>
      <DailySkeleton t={t} />
    </div>
  );
}

/**
 * Only an account that hasn't completed today's challenge comes in; a guest,
 * a finished account, or a pack with no set today goes back to the hub. The
 * gate is for arriving: when the run's own recording re-renders the page in
 * its server action's response, the finished run stays on its game over.
 */
async function Daily() {
  const screen = await loadScreen();
  const { user } = screen.account;

  if (!user) {
    redirect("/");
  }

  const packId = shownPackId(screen.packId);
  const status = await loadDailyStatus(user.id, packId);

  // Next sends this header with a server action, whose response re-renders the page.
  const arriving = !(await headers()).has("next-action");

  if (
    (arriving && status.doneToday) ||
    !(await hasDailySet(packId, status.day))
  ) {
    redirect("/");
  }

  return (
    <ScreenProvider {...screen}>
      <PackInterfaceText>
        <DailyScreen day={status.day} />
      </PackInterfaceText>
    </ScreenProvider>
  );
}
