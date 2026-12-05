"use client";

import { useViewportHeight, viewportVars } from "@/lib/useViewportHeight";

import { MenuScreenProvider, useMenuScreen } from "../../components/MenuScreen";
import { packVars } from "../../components/packVars";
import { botSearch, type BotSetup } from "./botGame";
import { BotMatches } from "./BotMatches";

import styles from "../duel/game.module.css";

/** `/versus/bot`: the bot game in the chosen pack, once its words and gaps have loaded. */
export function BotScreen({ setup }: { setup: BotSetup }) {
  return (
    <MenuScreenProvider>
      <BotView setup={setup} />
    </MenuScreenProvider>
  );
}

function BotView({ setup }: { setup: BotSetup }) {
  const { pack, content } = useMenuScreen();
  // The duel fits the visible height, so a phone keyboard doesn't push it off screen.
  const visible = useViewportHeight();

  return (
    <div
      className={styles.page}
      style={{ ...packVars(pack), ...viewportVars(visible) }}
    >
      {content && (
        <BotMatches
          key={`${content.meta.id}?${botSearch(setup)}`}
          pack={content}
          setup={setup}
        />
      )}
    </div>
  );
}
