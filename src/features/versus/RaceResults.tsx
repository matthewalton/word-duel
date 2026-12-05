"use client";

import { useTranslations } from "next-intl";

import { RACE } from "@/config/game";
import { RaceReview } from "@/game/minigames/typing-race/RaceReview";
import type { RacePiece } from "@/game/minigames/typing-race/raceText";
import type { LanguagePack } from "@/packs/types";

import { raceMissesOf, type RaceProgress } from "./versusRace";

import game from "../duel/game.module.css";
import go from "../duel/gameOver.module.css";
import vr from "./versusRace.module.css";

/** One player's line at a race's game over: YOU or the rival's name, in the seat's colour, with where they finished. */
export interface RacePlayer {
  /** Tells the players apart: a seat, or the bot. */
  id: string;
  name: string;
  className: string;
  progress: RaceProgress;
  /** Their finished words as typed. */
  typed: readonly string[];
}

/**
 * Each player's words right, WPM and accuracy. WPM counts whole words right
 * over the one-minute run, as solo scores it; accuracy is right of finished.
 */
export function RaceResultTable({ players }: { players: RacePlayer[] }) {
  const t = useTranslations();

  return (
    <table className={vr.table}>
      <thead>
        <tr>
          <th scope="col">
            <span className={game.srOnly}>{t("race.player")}</span>
          </th>
          <th scope="col">{t("race.wordsRight")}</th>
          <th scope="col">{t("race.wpm")}</th>
          <th scope="col">{t("race.accuracyHeading")}</th>
        </tr>
      </thead>
      <tbody>
        {players.map((player) => {
          const { right, finished } = player.progress;
          const accuracy = finished
            ? Math.round((right / finished) * 100)
            : 100;

          return (
            <tr key={player.id}>
              <th scope="row" className={player.className}>
                {player.name}
              </th>
              <td className={vr.words}>{right}</td>
              <td>{Math.round((right * 60_000) / RACE.runMs)}</td>
              <td>{t("race.accuracy", { n: accuracy })}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** One player's mistyped words, under TO REVIEW and their name. */
export function RacePlayerMisses({
  player,
  pack,
  pieces,
}: {
  player: RacePlayer;
  pack: LanguagePack;
  pieces: RacePiece[];
}) {
  const t = useTranslations();
  const misses = raceMissesOf(pieces, player.typed);
  const heading = `${t("toReview")} · ${player.name}`;

  return misses.length > 0 ? (
    <RaceReview
      misses={misses}
      pack={pack}
      heading={heading}
      headingId={`race-review-${player.id}`}
      listClassName={vr.reviewList}
    />
  ) : (
    <div className={go.review}>
      <span className={go.heading}>{heading}</span>
      <span className={vr.noMisses}>{t("race.noMisses")}</span>
    </div>
  );
}
