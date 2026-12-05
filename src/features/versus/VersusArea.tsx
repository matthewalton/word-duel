"use client";

import { useTranslations } from "next-intl";

import { BOTS } from "@/config/game";
import { useBotChoice } from "@/features/bot/botChoice";
import { botSearch } from "@/features/bot/botGame";
import { useSoloSettings } from "@/features/single-player/soloSettings";
import { useRoomActions } from "@/features/versus/useRoomActions";
import { raceTextSetting } from "@/game/minigames/typing-race/raceTextSetting";

import { useMenuScreen } from "../../components/MenuScreen";
import { BotPanel } from "../bot/BotPanel";
import { OpponentSwitch } from "../bot/OpponentSwitch";
import { GameCards } from "./GameCards";
import { useVersusPick } from "./useVersusPick";
import { VersusPlayerSide } from "./VersusPlayerSide";
import type { SlotRecord } from "./VersusRecordSlot";

import g from "./versusPick.module.css";

/**
 * The Versus area (round 37, VsPickD*; round 43, CpuB*): the game grid, and
 * beside it PLAYER | BOT over the settings panel. PLAYER makes a room with
 * the game, difficulty and direction picked (the difficulty and direction
 * are the Single player area's remembered ones), or RANDOM with the games
 * ticked on the grid (remembered in this browser), with JOIN and the versus
 * record under it. BOT plays a bot game instead: the bot's level is the
 * difficulty. A minigame with
 * nothing to deal is greyed. `record`: the account's versus record, read with the page.
 */
export function VersusArea({ record }: { record: SlotRecord }) {
  const t = useTranslations();

  const { pack, content } = useMenuScreen();
  const settings = useSoloSettings();
  const { direction, setDirection } = settings;
  const raceText = raceTextSetting.useValue();
  const { opponent, setOpponent, bot, setBot } = useBotChoice();
  const vsBot = opponent === "bot";
  const { game, random, ticked, dealable, speaks, plays, pick, tick } =
    useVersusPick({
      pack,
      content,
      settings: {
        direction,
        difficulty: vsBot ? BOTS[bot].difficulty : settings.difficulty,
        // A bot race always runs on WORDS (`botSettings`).
        raceText: vsBot ? "words" : raceText,
      },
    });
  const room = useRoomActions({
    pack,
    // RANDOM's game is drawn by the server; Word Strike stands in for it here.
    minigame: random ? "word-strike" : game,
    random: random ? ticked : null,
    direction,
    difficulty: settings.difficulty,
    raceText,
  });

  return (
    <main className={g.area}>
      <section className={g.games} aria-labelledby="versus-game">
        <h2 id="versus-game" className={g.gamesTitle}>
          {t("versus.game")}
        </h2>
        <div className={g.scroll}>
          <GameCards
            value={random ? "random" : game}
            ticked={ticked}
            dealable={dealable}
            speaks={speaks}
            onPick={pick}
            onTick={tick}
          />
        </div>
      </section>

      <div className={g.side}>
        <OpponentSwitch
          value={opponent}
          onChange={setOpponent}
          locked={room.busy != null}
        />
        {vsBot ? (
          <BotPanel
            pack={pack}
            bot={bot}
            onBot={setBot}
            direction={direction}
            onDirection={setDirection}
            showDirection={plays("word-strike")}
            href={`/versus/bot?${botSearch({
              bot,
              game,
              random: random ? ticked : null,
              direction,
            })}`}
          />
        ) : (
          <VersusPlayerSide
            record={record}
            settings={settings}
            raceText={raceText}
            plays={plays}
            room={room}
          />
        )}
      </div>
    </main>
  );
}
