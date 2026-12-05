import type { DailyLoad } from "@/features/daily/useDailyStatus";
import type { DuelState } from "@/game/duel";
import type { LanguagePack } from "@/packs/types";

import { GameOverCoach } from "../coach/GameOverCoach";
import { DailyResult } from "../daily/DailyResult";
import { duelCoachGame } from "./duelCoachGame";
import { GameOverPanel } from "./GameOverPanel";

/** A solo duel's game over: the panel, the daily challenge's result when it is one, and Stik's coach row. */
export function DuelGameOver({
  state,
  pack,
  signedIn,
  daily,
  dailyLoad,
  onStart,
  onMenu,
  onOpenSignIn,
}: {
  state: DuelState;
  pack: LanguagePack;
  signedIn: boolean;
  /** Whether this duel is the daily challenge. */
  daily: boolean;
  dailyLoad: DailyLoad | undefined;
  onStart: () => void;
  onMenu: () => void;
  onOpenSignIn?: () => void;
}) {
  return (
    <GameOverPanel
      state={state}
      pack={pack}
      onStart={onStart}
      onBack={onMenu}
      daily={daily ? <DailyResult state={state} load={dailyLoad} /> : null}
      coach={
        <GameOverCoach
          game={duelCoachGame(state)}
          pack={pack}
          signedIn={signedIn}
          daily={daily ? dailyLoad : null}
          onOpenSignIn={onOpenSignIn}
        />
      }
    />
  );
}
