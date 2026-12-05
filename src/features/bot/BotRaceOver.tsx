"use client";

import { useTranslations } from "next-intl";

import type { BotId } from "@/config/game";
import type { RacePiece } from "@/game/minigames/typing-race/raceText";
import type { LanguagePack } from "@/packs/types";

import {
  type RacePlayer,
  RacePlayerMisses,
  RaceResultTable,
} from "../versus/RaceResults";
import { BotFace } from "./BotFace";

import go from "../duel/gameOver.module.css";
import v from "../versus/versus.module.css";
import vr from "../versus/versusRace.module.css";
import b from "./bot.module.css";

/**
 * The bot race's game over (board TrVsOverDesk): who won (or DRAW) with
 * both words-right counts, each side's words, WPM and accuracy, the bot's
 * line for the win or the loss, and each side's mistyped words.
 */
export function BotRaceOver({
  bot,
  pack,
  pieces,
  players,
  result,
}: {
  bot: BotId;
  pack: LanguagePack;
  pieces: RacePiece[];
  players: RacePlayer[];
  result: "win" | "lose" | "draw";
}) {
  const t = useTranslations();
  const [you, rival] = players;
  const titles = {
    win: t("versus.youWin"),
    lose: t("versus.youLose"),
    draw: t("race.draw"),
  };
  const tags = { win: v.overTagWin, lose: v.overTagLose, draw: "" };

  return (
    <div className={`${go.panel} ${vr.over}`} role="status">
      <div className={vr.overColumn}>
        <div className={vr.overHead}>
          <span className={v.overTitle}>{titles[result]}</span>
          <span className={`${vr.overTag} ${tags[result]}`}>
            {t("race.score", {
              mine: you.progress.right,
              theirs: rival.progress.right,
            })}
          </span>
        </div>
        <RaceResultTable players={players} />
        <div className={vr.next}>
          <span className={b.overBot}>
            <BotFace
              bot={bot}
              expression={result === "win" ? "out" : "pleased"}
              className={b.overFace}
            />
            {result !== "draw" && (
              <span className={b.overLine}>
                {t(result === "win" ? `bots.loses.${bot}` : `bots.wins.${bot}`)}
              </span>
            )}
          </span>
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
