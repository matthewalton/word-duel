import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { RACE } from "@/config/game";
import { clockText } from "@/game/minigames/typing-race/race";
import { ClockIcon } from "@/game/minigames/typing-race/RaceHud";

import type { RaceProgress } from "./versusRace";

import r from "@/game/minigames/typing-race/race.module.css";

import vr from "./versusRace.module.css";

/** How full a progress lane is, in percent: full at `RACE.laneWords` words finished. */
const laneFill = (finished: number) =>
  Math.min(100, Math.round((finished / RACE.laneWords) * 100));

/**
 * The versus race's HUD (board TrVsDesk): YOU and your words right, the
 * time left, the rival's words right and name; under it a progress lane per
 * seat in the seat colours, the rival's dashed. A bot game adds the bot's
 * face before its name and its bubble on a line of its own under it.
 */
export function VersusRaceHud({
  you,
  rival,
  rivalName,
  secondsLeft,
  rivalFace,
  rivalBubble,
}: {
  you: RaceProgress;
  rival: RaceProgress;
  rivalName: string;
  secondsLeft: number;
  /** A bot game: the bot's face and its bubble. */
  rivalFace?: ReactNode;
  rivalBubble?: ReactNode;
}) {
  const t = useTranslations();

  return (
    <>
      <div className={vr.hud}>
        <span className={vr.who}>
          <span className={vr.youName}>{t("you")}</span>
          <span
            role="img"
            className={`${vr.chip} ${vr.youChip}`}
            aria-label={t("race.wordsRightAria", {
              name: t("you"),
              n: you.right,
            })}
          >
            {you.right}
          </span>
        </span>
        <span
          role="timer"
          className={r.stat}
          aria-label={t("race.timeLeftAria", { n: secondsLeft })}
        >
          <ClockIcon />
          <span className={r.value}>{clockText(secondsLeft)}</span>
        </span>
        <span className={`${vr.who} ${vr.rivalSide}`}>
          <span
            role="img"
            className={`${vr.chip} ${vr.rivalChip}`}
            aria-label={t("race.wordsRightAria", {
              name: rivalName,
              n: rival.right,
            })}
          >
            {rival.right}
          </span>
          {rivalFace}
          <span className={vr.rivalName}>{rivalName}</span>
        </span>
        {rivalBubble && <div className={vr.bubbleRow}>{rivalBubble}</div>}
      </div>
      <RaceLanes you={you} rival={rival} rivalName={rivalName} />
    </>
  );
}

/** A progress lane per seat in the seat colours, the rival's dashed. */
function RaceLanes({
  you,
  rival,
  rivalName,
}: {
  you: RaceProgress;
  rival: RaceProgress;
  rivalName: string;
}) {
  const t = useTranslations();

  return (
    <div
      role="img"
      className={vr.lanes}
      aria-label={t("race.lanesAria", {
        you: you.finished,
        rival: rivalName,
        theirs: rival.finished,
      })}
    >
      <span className={vr.lane}>
        <span
          className={`${vr.fill} ${vr.youFill}`}
          style={{ width: `${laneFill(you.finished)}%` }}
        />
      </span>
      <span className={vr.lane}>
        <span
          className={`${vr.fill} ${vr.rivalFill}`}
          style={{ width: `${laneFill(rival.finished)}%` }}
        />
      </span>
    </div>
  );
}
