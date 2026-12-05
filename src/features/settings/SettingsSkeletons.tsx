import { DIFFICULTIES, RACE_TEXTS } from "@/config/game";
import type { Translator } from "@/i18n/translator";

import { Bar } from "../../components/Skeleton";

import tm from "../../components/title.module.css";
import u from "../../components/ui/ui.module.css";

/** `DifficultySwitch` in a page's skeleton: its three options and signal bars, none lit, as the player's choice isn't known yet. */
export function DifficultySkeleton({ t }: { t: Translator }) {
  return (
    <div className={`${u.toggleGroup} ${tm.difficultySwitch}`}>
      {DIFFICULTIES.map((d, level) => (
        <button
          key={d}
          type="button"
          className={`${u.toggleItem} ${tm.difficultyOption}`}
        >
          <span className={tm.difficultyBars}>
            {DIFFICULTIES.map((b, n) => (
              <span
                key={b}
                className={`${tm.difficultyBar} ${n <= level ? tm.difficultyBarOn : ""}`}
              />
            ))}
          </span>
          {t(`difficulty.names.${d}`)}
        </button>
      ))}
    </div>
  );
}

/** `DirectionSwitch` in a page's skeleton: a block where the languages go, and the switch off. */
export function DirectionSkeleton() {
  return (
    <button type="button" className={`${u.button} ${tm.directionSwitch}`}>
      <span className={tm.directionLabel}>
        <Bar width={14} dim />
      </span>
      <span className={tm.switchTrack}>
        <span className={tm.switchKnob} />
      </span>
    </button>
  );
}

/** `RaceTextSwitch` in a page's skeleton: WORDS and SENTENCES, neither lit. */
export function RaceTextSkeleton({ t }: { t: Translator }) {
  return (
    <div className={u.toggleGroup}>
      {RACE_TEXTS.map((text) => (
        <button
          key={text}
          type="button"
          className={`${u.toggleItem} ${tm.difficultyOption} ${tm.raceTextOption}`}
        >
          {t(`race.texts.${text}`)}
        </button>
      ))}
    </div>
  );
}
