"use client";

import { useTranslations } from "next-intl";

import { BOTS } from "@/config/game";
import { FuseBar } from "@/features/duel/FuseBar";
import { NamePlate } from "@/features/duel/NamePlate";
import { RaceBoard } from "@/game/minigames/typing-race/RaceBoard";
import { type AnswerLang, answerLang } from "@/game/types";
import type { LanguagePack } from "@/packs/types";

import type { RacePlayer } from "../versus/RaceResults";
import { VersusModeBar } from "../versus/VersusModeBar";
import { VersusRaceHud } from "../versus/VersusRaceHud";
import { BotBubble } from "./BotBubble";
import { BotFace } from "./BotFace";
import type { BotMatch, BotSetup } from "./botGame";
import { BotOverBar } from "./BotGameOver";
import { BotRaceOver } from "./BotRaceOver";
import { useBotRace } from "./useBotRace";

import r from "@/game/minigames/typing-race/race.module.css";

import styles from "../duel/game.module.css";
import vr from "../versus/versusRace.module.css";
import b from "./bot.module.css";

/**
 * A bot match in Typing race: the versus race screen (board TrVsDesk), with
 * the bot's face, bubble, mark in the text and progress lane in the other
 * player's places; at game over, both results and PLAY AGAIN.
 */
export function BotTypingRace({
  pack,
  setup,
  match,
  playAgain,
}: {
  pack: LanguagePack;
  setup: BotSetup;
  match: BotMatch;
  playAgain: () => void;
}) {
  const t = useTranslations();
  const race = useBotRace(pack, setup, match);
  const { state, over, bot } = race;
  const { name } = BOTS[setup.bot];
  const players = racePlayers(race, t("you"), name);

  return (
    <main className={`${styles.screen} ${r.screen}`}>
      <VersusModeBar code={null} />
      <div className={`${styles.board} ${r.board}`}>
        <NamePlate
          name={t("bots.plate", {
            rival: name,
            game: t("modes.typing-race").toUpperCase(),
          })}
        />
        <VersusRaceHud
          you={race.you}
          rival={bot.progress}
          rivalName={name}
          secondsLeft={race.secondsLeft}
          rivalFace={
            <BotFace
              bot={setup.bot}
              expression={race.face}
              className={b.hudFace}
            />
          }
          rivalBubble={
            <RaceBubble
              name={name}
              lang={answerLang(pack.meta.target)}
              typing={state.phase === "playing" && !over}
              wrong={over ? null : bot.wrong}
            />
          }
        />
        <FuseBar lit={race.lit} active={!over} className={r.timeBar} />
        {over ? (
          <BotRaceOver
            bot={setup.bot}
            pack={pack}
            pieces={race.pieces}
            players={players}
            result={race.result ?? "draw"}
          />
        ) : (
          <RaceBoard
            state={state}
            pack={pack}
            text="words"
            onType={race.type}
            onEnter={race.enter}
            rivalAt={bot.progress.finished}
          />
        )}
        {over && (
          <div className={styles.controlStrip}>
            <BotOverBar playAgain={playAgain} />
          </div>
        )}
      </div>
    </main>
  );
}

/** Both sides' lines at game over: YOU, then the bot. */
function racePlayers(
  race: ReturnType<typeof useBotRace>,
  you: string,
  botName: string,
): RacePlayer[] {
  return [
    {
      id: "you",
      name: you,
      className: vr.youName,
      progress: race.you,
      typed: race.state.done.map((d) => d.typed),
    },
    {
      id: "bot",
      name: botName,
      className: vr.rivalName,
      progress: race.bot.progress,
      typed: race.bot.typed,
    },
  ];
}

/** The bot's bubble in a race: typing dots while it runs, a mistyped word with its X for a moment. */
function RaceBubble({
  name,
  lang,
  typing,
  wrong,
}: {
  name: string;
  lang: AnswerLang;
  typing: boolean;
  wrong: string | null;
}) {
  return (
    <BotBubble
      name={name}
      moment={typing ? { kind: "dots" } : null}
      wrong={wrong}
      lang={lang}
    />
  );
}
