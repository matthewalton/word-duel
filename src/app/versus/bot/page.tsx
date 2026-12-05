import type { Metadata } from "next";
import { Suspense } from "react";

import { ScreenProvider } from "@/components/ScreenAccount";
import { parseBotSetup } from "@/features/bot/botGame";
import { BotScreen } from "@/features/bot/BotScreen";
import { BotSkeleton } from "@/features/bot/BotSkeleton";
import { PackInterfaceText } from "@/i18n/PackInterfaceText";
import { getShellTranslations } from "@/i18n/shellTranslations";
import { loadScreen } from "@/server/data/screen";

import styles from "@/features/duel/game.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getShellTranslations();

  return {
    title: t("versusArea.title"),
    // A bot game is set up from the Versus area; its link isn't a page to find.
    robots: { index: false },
  };
}

/**
 * A bot game (ADR 0021): the bot, game and direction come from the search
 * params, so a reload replays the same setup. It plays in the browser; the
 * pack and the session stream in behind the static shell.
 */
export default function BotGamePage({
  searchParams,
}: PageProps<"/versus/bot">) {
  return (
    <Suspense fallback={<Fallback />}>
      <Game searchParams={searchParams} />
    </Suspense>
  );
}

/** The static shell's skeleton of the bot game; the bot and the game are in the URL, which the shell can't read. */
async function Fallback() {
  const t = await getShellTranslations();

  return (
    <div className={styles.page}>
      <BotSkeleton t={t} />
    </div>
  );
}

async function Game({
  searchParams,
}: Pick<PageProps<"/versus/bot">, "searchParams">) {
  const [screen, params] = await Promise.all([loadScreen(), searchParams]);

  return (
    <ScreenProvider {...screen}>
      <PackInterfaceText>
        <BotScreen setup={parseBotSetup(params)} />
      </PackInterfaceText>
    </ScreenProvider>
  );
}
