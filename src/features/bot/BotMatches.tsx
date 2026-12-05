"use client";

import { useState } from "react";

import type { LanguagePack } from "@/packs/types";

import { BotPairsDuel, BotRoundsDuel } from "./BotDuel";
import { type BotSetup, newBotMatch } from "./botGame";
import { BotTypingRace } from "./BotTypingRace";

/**
 * A bot game's matches: the first from the setup, then one per PLAY AGAIN
 * (RANDOM drawing its next game). Each match mounts afresh in its game's
 * screen, from the countdown.
 */
export function BotMatches({
  pack,
  setup,
}: {
  pack: LanguagePack;
  setup: BotSetup;
}) {
  const [match, setMatch] = useState(() => newBotMatch(pack, setup, null));
  const playAgain = () => setMatch(newBotMatch(pack, setup, match.game));
  const props = { pack, setup, match, playAgain };

  switch (match.game) {
    case "typing-race":
      return <BotTypingRace key={match.seed} {...props} />;
    case "matching-pairs":
      return <BotPairsDuel key={match.seed} {...props} />;
    default:
      return <BotRoundsDuel key={match.seed} {...props} game={match.game} />;
  }
}
