import { RULES } from "@/config/game";
import type { Translator } from "@/i18n/translator";

import { HeartRow } from "../../components/ui/PixelHeart";
import { DuelSkeleton } from "../duel/DuelSkeleton";

import styles from "../duel/game.module.css";

/**
 * The daily challenge while its page or the pack's words load: the duel's
 * frame under DAILY, with the HUD a run starts on (YOUR full hearts, DAILY
 * over a zero score, the stage's empty chunks). The page's fallback and
 * `DailyScreen` show the same one, so it stays until the words arrive.
 */
export function DailySkeleton({ t }: { t: Translator }) {
  const max = RULES.startHearts;

  return (
    <DuelSkeleton
      t={t}
      plate={t("daily.tag")}
      hud={
        <>
          <div className={styles.hud}>
            <div className={styles.hudSide}>
              <span className={styles.hudLabel}>{t("you")}</span>
              <HeartRow
                count={max}
                max={max}
                color="var(--player)"
                breakingIndex={null}
                fxKey={0}
                label=""
              />
            </div>
            <div className={styles.scoreBox}>
              <span className={styles.best}>{t("daily.tag")}</span>
              <span className={styles.scoreRow}>
                <span className={styles.score}>
                  {String(0).padStart(4, "0")}
                </span>
              </span>
            </div>
          </div>
          <div className={styles.stageProgress}>
            {Array.from({ length: max }, (_, i) => (
              <span key={i} />
            ))}
          </div>
        </>
      }
    />
  );
}
