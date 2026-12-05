"use client";

import { useTranslations } from "next-intl";

import { BOTS } from "@/config/game";
import { modeName } from "@/i18n/translator";
import { useViewportHeight, viewportVars } from "@/lib/useViewportHeight";

import { MenuScreenProvider, useMenuScreen } from "../../components/MenuScreen";
import { packVars } from "../../components/packVars";
import { BotDuel } from "./BotDuel";
import { botSearch, type BotSetup } from "./botGame";
import { BotSkeleton } from "./BotSkeleton";

import styles from "../duel/game.module.css";

/**
 * `/versus/bot`: the bot game in the chosen pack, once its words and gaps
 * have loaded; the page's skeleton until then, with the bot and the game
 * filled in (RANDOM's game is drawn with the words). The match is dealt at
 * random, so it can't be rendered on the server and hydrated, and the
 * skeleton stands in for it instead of suspending.
 */
export function BotScreen({ setup }: { setup: BotSetup }) {
  return (
    <MenuScreenProvider>
      <BotView setup={setup} />
    </MenuScreenProvider>
  );
}

function BotView({ setup }: { setup: BotSetup }) {
  const t = useTranslations();
  const { pack, content } = useMenuScreen();
  // The duel fits the visible height, so a phone keyboard doesn't push it off screen.
  const visible = useViewportHeight();

  return (
    <div
      className={styles.page}
      style={{ ...packVars(pack), ...viewportVars(visible) }}
    >
      {content ? (
        <BotDuel
          key={`${content.meta.id}?${botSearch(setup)}`}
          pack={content}
          setup={setup}
        />
      ) : (
        <BotSkeleton
          t={t}
          bot={setup.bot}
          plate={
            setup.random
              ? undefined
              : t("bots.plate", {
                  rival: BOTS[setup.bot].name,
                  game: modeName(t, setup.game).toUpperCase(),
                })
          }
        />
      )}
    </div>
  );
}
