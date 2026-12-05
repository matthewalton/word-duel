import { useTranslations } from "next-intl";

import { type DailySquare, dailySquares } from "@/features/daily/daily";
import type { DuelState } from "@/game/duel";

import styles from "./daily.module.css";

const SQUARE_CLASS: Record<DailySquare, string | undefined> = {
  right: styles.right,
  missed: styles.missed,
  now: styles.now,
  toCome: undefined,
};

/** A daily challenge's squares, one per item (round 45, option A): the strip under the HUD, or small at the end. */
export function DailySquares({
  squares,
  label,
  small = false,
}: {
  squares: DailySquare[];
  label: string;
  small?: boolean;
}) {
  return (
    <span
      role="img"
      aria-label={label}
      className={small ? styles.smallSquares : styles.squares}
    >
      {squares.map((square, i) => (
        // The list is fixed while shown: one square per item of the day's set.
        <span key={i} className={SQUARE_CLASS[square]} />
      ))}
    </span>
  );
}

/** The daily challenge's progress towards its last item, in the stage bar's place. */
export function DailyProgress({ state }: { state: DuelState }) {
  const t = useTranslations();

  const squares = dailySquares(state);

  return (
    <DailySquares
      squares={squares}
      label={t("daily.askedAria", {
        n: state.rounds.length,
        total: squares.length,
      })}
    />
  );
}
