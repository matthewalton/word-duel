import { useTranslations } from "next-intl";

import { dailySquares } from "@/features/daily/daily";
import type { DailyLoad } from "@/features/daily/useDailyStatus";
import type { DuelState } from "@/game/duel";

import { DailySquares } from "./DailySquares";

import over from "../duel/gameOver.module.css";
import styles from "./daily.module.css";

/** The streak's pixel flame (round 45, DdKit): orange with a gold core. */
function Flame() {
  return (
    <svg
      viewBox="0 0 7 9"
      className={styles.flame}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M3 0h1v1h-1zM3 1h2v1h-2zM2 2h3v1h-3zM2 3h4v1h-4zM1 4h5v1h-5zM0 5h7v3h-7zM1 8h5v1h-5z"
      />
      <path fill="var(--accent)" d="M3 4h1v1h-1zM2 5h3v3h-3zM2 8h3v1h-3z" />
    </svg>
  );
}

/**
 * The streak under the squares: DAY <n> once the run is in, a row of the
 * same size while it loads, the day-changed note for a run that crossed
 * midnight, and nothing offline.
 */
function StreakRow({ load }: { load: DailyLoad | undefined }) {
  const t = useTranslations();

  const status = load?.status;

  if (status === null) {
    return null;
  }

  if (status && !status.doneToday) {
    return <span className={over.note}>{t("daily.dayChanged")}</span>;
  }

  return (
    <span
      className={`${styles.streak} ${status ? "" : styles.placeholder}`}
      aria-hidden={status ? undefined : true}
    >
      <Flame />
      {t("daily.day", { n: status?.streak ?? 0 })}
    </span>
  );
}

/** A daily challenge's result under DAILY DONE: the items as small squares with the count right, then the streak. */
export function DailyResult({
  state,
  load,
}: {
  state: DuelState;
  /** Undefined while the streak loads; its `status` is null offline. */
  load: DailyLoad | undefined;
}) {
  const t = useTranslations();

  const squares = dailySquares(state);
  const right = squares.filter((s) => s === "right").length;

  return (
    <>
      <span className={styles.count}>
        <DailySquares
          small
          squares={squares}
          label={t("daily.rightAria", { n: right, total: squares.length })}
        />
        <span aria-hidden="true">
          {t("daily.count", { n: right, total: squares.length })}
        </span>
      </span>
      <StreakRow load={load} />
    </>
  );
}
