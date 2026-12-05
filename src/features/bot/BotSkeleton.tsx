import { type BotId, BOTS, RULES } from "@/config/game";
import type { Translator } from "@/i18n/translator";

import { Bar } from "../../components/Skeleton";
import { HeartRow } from "../../components/ui/PixelHeart";
import { DuelSkeleton } from "../duel/DuelSkeleton";
import { BotFace } from "./BotFace";

import styles from "../duel/game.module.css";
import v from "../versus/versus.module.css";
import b from "./bot.module.css";

/**
 * A bot game while its page or the pack's words load: the duel's frame with
 * the versus HUD (both rows of hearts full, YOU, the bot's face and name,
 * its empty bubble). `bot` and `plate` come from the game's setup once the
 * screen has read it; the page's static shell can't read the URL, so blocks
 * hold the face, the name and the plate until then.
 */
export function BotSkeleton({
  t,
  bot,
  plate,
}: {
  t: Translator;
  bot?: BotId;
  plate?: string;
}) {
  const max = RULES.startHearts;
  const hearts = (color: string) => (
    <HeartRow
      count={max}
      max={max}
      color={color}
      breakingIndex={null}
      fxKey={0}
      label=""
    />
  );

  return (
    <DuelSkeleton
      t={t}
      plate={plate}
      versus
      hud={
        <div className={`${styles.hud} ${v.hud} ${v.hudBubbled}`}>
          <div className={`${styles.hudSide} ${v.hudSide}`}>
            {hearts("var(--player)")}
            <span className={v.hudWho}>
              <span className={styles.hudLabel}>{t("you")}</span>
            </span>
          </div>
          <div className={`${styles.hudSide} ${v.hudSide} ${v.rivalSide}`}>
            <span className={v.hudWho}>
              {bot ? (
                <BotFace bot={bot} expression="idle" className={b.hudFace} />
              ) : (
                <span className={b.hudFace} />
              )}
              <span className={v.rivalName}>
                {bot ? BOTS[bot].name : <Bar width={4} />}
              </span>
            </span>
            {hearts("var(--rival)")}
          </div>
          <div className={v.hudBubbleRow}>
            <span className={`${b.bubble} ${b.bubbleEmpty}`} />
          </div>
        </div>
      }
    />
  );
}
