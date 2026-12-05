import { useEffect, useEffectEvent, useReducer, useRef, useState } from "react";

import { BOTS, COUNTDOWN_MS, FUSE_SEGMENTS, RACE, RULES } from "@/config/game";
import { useDuelSounds } from "@/features/sound/useDuelSounds";
import {
  initialRace,
  raceReducer,
  raceScore,
  timeBarLit,
} from "@/game/minigames/typing-race/race";
import { splitTyped } from "@/game/minigames/typing-race/raceWord";
import { seededRandom } from "@/lib/random";
import type { LanguagePack } from "@/packs/types";

import { racePiecesOf, raceWinner } from "../versus/versusRace";
import { BOT_SEAT } from "./botBoard";
import type { BotExpression } from "./botExpression";
import type { BotMatch, BotSetup } from "./botGame";
import { botRaceAt, planBotRace } from "./botRace";

/** How often the race's clock is read: the HUD's seconds, the countdown's beats and the bot's words. */
const FRAME_MS = 100;

/**
 * A bot match in Typing race, by versus rules: one 60-second race on one
 * text, more words right wins and a tie is a draw. Solo's pure reducer runs
 * the player's typing; the bot's words go through the same text at its
 * profile's pace, mistyped ones not counting. Nothing leaves the browser.
 */
export function useBotRace(
  pack: LanguagePack,
  setup: BotSetup,
  match: BotMatch,
) {
  const [state, dispatch] = useReducer(raceReducer, undefined, initialRace);
  // Whole seconds left: the HUD changes once a second, not every frame.
  const [secondsLeft, setSecondsLeft] = useState(RACE.runMs / 1000);
  const [pieces] = useState(() => racePiecesOf(pack, match.draw[0]));
  const [plan] = useState(() =>
    planBotRace({
      bot: BOTS[setup.bot],
      words: pieces.flatMap((p) => p.words),
      random: seededRandom(match.seed),
    }),
  );
  const [botAt, setBotAt] = useState(() => botRaceAt(plan, 0));
  /** When the race starts (performance.now), set as the countdown starts. */
  const startsAt = useRef(0);
  const over = state.phase === "gameOver";

  const frame = useEffectEvent(() => {
    const now = performance.now();

    if (state.phase === "idle") {
      startsAt.current = now + COUNTDOWN_MS;
      dispatch({ type: "countdown" });

      return;
    }

    if (state.phase === "countdown") {
      const left = startsAt.current - now;

      if (left <= 0) {
        dispatch({ type: "start", pieces, at: startsAt.current });
      } else if (
        state.count > 0 &&
        left <= RULES.countdownGoMs + (state.count - 1) * RULES.countdownBeatMs
      ) {
        dispatch({ type: "tick" });
      }

      return;
    }

    if (over) {
      return;
    }

    const elapsed = Math.min(RACE.runMs, now - startsAt.current);
    const next = botRaceAt(plan, elapsed);

    if (
      next.progress.finished !== botAt.progress.finished ||
      next.wrong !== botAt.wrong
    ) {
      setBotAt(next);
    }

    setSecondsLeft(Math.ceil((RACE.runMs - elapsed) / 1000));

    if (elapsed >= RACE.runMs) {
      dispatch({ type: "timeUp" });
    }
  });

  useEffect(() => {
    const id = window.setInterval(frame, FRAME_MS);

    return () => window.clearInterval(id);
  }, []);

  /** What the input holds now; returns the word still being typed. */
  const type = (value: string, composing: string): string => {
    dispatch({ type: "input", value, composing, at: performance.now() });

    return splitTyped(value, composing).rest;
  };

  /** Enter finishes the word typed so far, as Space does. */
  const enter = () => dispatch({ type: "enter", at: performance.now() });

  const you = raceScore(state);
  // The player runs as PLAYER 1, the bot as PLAYER 2, so versus's rule picks the winner.
  const winner = over
    ? raceWinner({ p1: you, [BOT_SEAT]: botAt.progress })
    : null;
  /** The race's result once it is over: won, lost or a draw; null while it runs. */
  const result: "win" | "lose" | "draw" | null = !over
    ? null
    : winner == null
      ? "draw"
      : winner === BOT_SEAT
        ? "lose"
        : "win";
  const lit = over
    ? 0
    : state.phase === "playing"
      ? timeBarLit(secondsLeft * 1000)
      : FUSE_SEGMENTS;
  const face: BotExpression =
    result === "win"
      ? "out"
      : result === "lose"
        ? "pleased"
        : botAt.wrong != null && !over
          ? "annoyed"
          : "idle";

  useDuelSounds({
    versus: true,
    phase: state.phase,
    count: state.count,
    fxKey: 0,
    outcome: null,
    fuseLit: lit,
    lockedOut: false,
    // A draw ends with no jingle.
    result: result === "draw" ? null : result,
  });

  return {
    state,
    secondsLeft: over ? 0 : secondsLeft,
    lit,
    pieces,
    over,
    you,
    bot: botAt,
    result,
    face,
    type,
    enter,
  };
}
