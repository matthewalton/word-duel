"use client";

import { useTranslations } from "next-intl";

import type { Account } from "@/features/account/useAccount";
import { missedIds } from "@/features/coach/gameOverReads";
import { usePrefetchGameOverReads } from "@/features/coach/usePrefetchGameOverReads";
import { useDailyStatus } from "@/features/daily/useDailyStatus";
import { missesOf } from "@/game/duel";
import type {
  Difficulty,
  Direction,
  Minigame,
  MinigameOptions,
} from "@/game/types";
import { type DailyRun, useDuel } from "@/game/useDuel";
import { modeName } from "@/i18n/translator";
import { leavesOnEscape } from "@/lib/keys";
import { useEscape } from "@/lib/useEscape";
import type { LanguagePack } from "@/packs/types";

import { useSoloDuelSounds } from "../sound/useSoloDuelSounds";
import { DuelBoard } from "./DuelBoard";
import { duelCoachGame } from "./duelCoachGame";
import { DuelGameOver } from "./DuelGameOver";
import { DuelModeBar } from "./DuelModeBar";
import { Hud } from "./Hud";
import { KeyboardTip } from "./KeyboardTip.tsx";
import { NamePlate } from "./NamePlate";
import { useKeyboardTip } from "./useKeyboardTip";

import styles from "./game.module.css";

interface DuelProps {
  pack: LanguagePack;
  minigame: Minigame;
  direction: Direction;
  difficulty: Difficulty;
  practice: boolean;
  /** A practice duel's filtered items: only these are drawn; null draws every missed item. */
  practiceOnly?: readonly string[] | null;
  /** Set for the daily challenge: the day whose set is asked. Keep it stable between renders. */
  daily?: DailyRun | null;
  onMenu: () => void;
  account: Account;
  /** Opens the sign-in dialog for a guest's coach tip; absent where guests never play (the daily challenge). */
  onOpenSignIn?: () => void;
}

/** One duel: the ready screen, the rounds and game over; Escape is BACK outside a live round. A daily challenge is the day's fixed set. */
export function Duel({
  pack,
  minigame,
  direction,
  difficulty,
  practice,
  practiceOnly = null,
  daily = null,
  onMenu,
  account,
  onOpenSignIn,
}: DuelProps) {
  const t = useTranslations();

  const opts: MinigameOptions = { direction, difficulty };
  const { state, fuseLit, settled, start, submit, spoken } = useDuel(
    pack,
    minigame,
    opts,
    practice,
    daily,
    practiceOnly,
  );

  const tip = useKeyboardTip(minigame, state.round.answerLang, start);

  useSoloDuelSounds(state, fuseLit);
  // Game over's tip is read while the last answer's band plays.
  const lastBand = state.phase === "resolving" && state.outcome?.gameOver;

  usePrefetchGameOverReads(
    pack.meta.id,
    lastBand ? missedIds(duelCoachGame(state).rounds) : null,
    state.startedAt,
  );
  useEscape(onMenu, { enabled: leavesOnEscape(state.phase) });
  const lost = state.hurtKey > 0;
  const dailyLoad = useDailyStatus(pack.meta.id, daily != null && settled);

  return (
    <main className={styles.screen}>
      {lost && (
        <div
          key={state.hurtKey}
          className={styles.hurtFlash}
          aria-hidden="true"
        />
      )}
      <DuelModeBar state={state} onMenu={onMenu} />
      {/* The two jolts are alike; taking turns on each miss replays it back to back, in every mode (a daily challenge breaks no heart of yours). */}
      <div
        className={`${styles.board} ${lost ? (missesOf(state.rounds).length % 2 ? styles.boardJolt : styles.boardJoltAgain) : ""}`}
      >
        <NamePlate
          name={daily ? t("daily.tag") : modeName(t, minigame.id).toUpperCase()}
        />
        <Hud state={state} />
        {state.phase === "gameOver" ? (
          <DuelGameOver
            state={state}
            pack={pack}
            signedIn={account.user != null}
            daily={daily != null}
            dailyLoad={dailyLoad}
            onStart={tip.onStart}
            onMenu={onMenu}
            onOpenSignIn={onOpenSignIn}
          />
        ) : (
          <DuelBoard
            state={state}
            pack={pack}
            minigame={minigame}
            fuseLit={fuseLit}
            onStart={tip.onStart}
            onSubmit={submit}
            onSpoken={spoken}
          />
        )}
      </div>
      <KeyboardTip language={tip.language} onDone={tip.close} />
    </main>
  );
}
