"use client";

import { useTranslations } from "next-intl";

import type { RacePiece } from "@/game/minigames/typing-race/raceText";
import type { LanguagePack } from "@/packs/types";

import {
  type RacePlayer,
  RacePlayerMisses,
  RaceResultTable,
} from "./RaceResults";
import { RoomSettingsLine } from "./RoomSettings";
import { seatName } from "./seatName";
import {
  matchEnded,
  mayChangeSettings,
  otherSeat,
  type RacePlay,
  type RoomSnapshot,
  type Seat,
} from "./versus";
import type { RoomChoice } from "./versusRounds";

import go from "../duel/gameOver.module.css";
import v from "./versus.module.css";
import vr from "./versusRace.module.css";

const NO_PROGRESS = { finished: 0, right: 0 };

/** A seat's line at game over, from the race as the server kept it. */
const racePlayer = (
  race: RacePlay | undefined,
  seat: Seat,
  name: string,
  className: string,
): RacePlayer => ({
  id: seat,
  name,
  className,
  progress: race?.progress[seat] ?? NO_PROGRESS,
  typed: race?.typed?.[seat] ?? [],
});

/**
 * The versus race's game over (board TrVsOverDesk): who won (or DRAW) with
 * both words-right counts, each player's words, WPM and accuracy, the NEXT
 * line with the settings the rematch plays (PLAYER 1 may CHANGE them), and
 * each player's mistyped words in a column of their own.
 */
export function VersusRaceOver({
  snapshot,
  seat,
  pack,
  pieces,
  race,
  onChange,
}: {
  snapshot: RoomSnapshot;
  seat: Seat;
  pack: LanguagePack;
  pieces: RacePiece[];
  race: RacePlay | undefined;
  onChange: (settings: RoomChoice) => Promise<void>;
}) {
  const t = useTranslations();
  const rival = otherSeat(seat);
  const rivalName = seatName(snapshot, rival, t);
  const players = [
    racePlayer(race, seat, t("you"), vr.youName),
    racePlayer(race, rival, rivalName, vr.rivalName),
  ];
  const [you, them] = players;
  const won = snapshot.winner === seat;
  const tag = snapshot.draw ? "" : won ? v.overTagWin : v.overTagLose;

  return (
    <div className={`${go.panel} ${vr.over}`} role="status">
      <div className={vr.overColumn}>
        <div className={vr.overHead}>
          <span className={v.overTitle}>
            {snapshot.draw
              ? t("race.draw")
              : won
                ? t("versus.youWin")
                : t("versus.youLose")}
          </span>
          <span className={`${vr.overTag} ${tag}`}>
            {won && snapshot.forfeit
              ? t("versus.rivalLeftTag")
              : t("race.score", {
                  mine: you.progress.right,
                  theirs: them.progress.right,
                })}
          </span>
        </div>
        <RaceResultTable players={players} />
        <div className={vr.next}>
          <RoomSettingsLine
            settings={snapshot}
            pack={pack}
            content={pack}
            label={t("versus.next")}
            onChange={
              mayChangeSettings({
                seat,
                joined: true,
                won: matchEnded(snapshot),
                left: snapshot.left,
              })
                ? onChange
                : undefined
            }
          />
        </div>
        <div className={vr.reviews}>
          {players.map((p) => (
            <RacePlayerMisses
              key={p.id}
              player={p}
              pack={pack}
              pieces={pieces}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
