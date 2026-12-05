import { BOT_IDS, type BotId, DEFAULT_BOT, SETTING_KEYS } from "@/config/game";

import { storedSetting } from "../../lib/storedSetting";
import { type Opponent, OPPONENTS } from "./opponents";

/** The switch's position and the bot last picked, kept in this browser (ADR 0011); a first visit gets PLAYER, and DASH once BOT is switched on. */
const opponentSetting = storedSetting<Opponent>(
  SETTING_KEYS.versusOpponent,
  OPPONENTS,
  "player",
);
const botSetting = storedSetting<BotId>(SETTING_KEYS.bot, BOT_IDS, DEFAULT_BOT);

export function useBotChoice() {
  return {
    opponent: opponentSetting.useValue(),
    setOpponent: opponentSetting.set,
    bot: botSetting.useValue(),
    setBot: botSetting.set,
  };
}
