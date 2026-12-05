import {
  type Dispatch,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";

import { boardFuseMs, FUSE_SEGMENTS, RULES, VERSUS } from "@/config/game";

import { type BoardClock, boardClockId, clockFor } from "./boardClock";
import type { DuelAction, DuelState } from "./duel";
import type { Side } from "./types";

/**
 * A solo duel's clock, shared by every solo controller (`useDuel`,
 * `useGauntlet`): the countdown, the fuse while a round is live, Matching
 * pairs' animations, and holding each outcome on screen before the next
 * round or game over. A bot game (`state.versus`) plays by versus rules: time
 * running out breaks no heart, and every outcome holds as long as a room's. `begin` runs on GO and deals the first round;
 * `advance` deals the next one. `timeoutLoser`: a bot game's shared Matching
 * pairs board, whose fuse running out breaks the heart of the side with fewer pairs.
 */
export function useRoundClock({
  state,
  dispatch,
  begin,
  advance,
  timeoutLoser,
}: {
  state: DuelState;
  dispatch: Dispatch<DuelAction>;
  begin: () => void;
  advance: () => void;
  timeoutLoser?: () => Side | null;
}) {
  const [fuseLit, setFuseLit] = useState(FUSE_SEGMENTS);

  // A Matching pairs board has one fuse, started when the board is dealt. Each pair
  // made moves on to a new round, so the deadline outlives the round.
  const boardClockRef = useRef<BoardClock | null>(null);

  // Fuse timer while a prompt is live; Listening's waits until its word has
  // been said once, and a Gauntlet round's until its start band has shown.
  const { board } = state.round;
  const waiting = !state.promptSpoken || state.gauntlet?.intro === true;
  const gauntletRound = state.gauntlet?.round ?? null;
  const { versus } = state;
  const loserOnTimeout = useEffectEvent((): Side | null =>
    timeoutLoser ? timeoutLoser() : versus ? null : "you",
  );

  useEffect(() => {
    if (state.phase !== "playing" || waiting) {
      return;
    }

    const total = board
      ? boardFuseMs(state.fuseMs, board.pairs.length)
      : state.fuseMs;
    let deadline = performance.now() + total;

    if (board) {
      boardClockRef.current = clockFor(
        boardClockRef.current,
        boardClockId(board.id, gauntletRound),
        performance.now(),
        total,
      );
      deadline = boardClockRef.current.deadline;
    }

    const id = window.setInterval(() => {
      const left = (deadline - performance.now()) / total;

      if (left <= 0) {
        window.clearInterval(id);
        setFuseLit(0);
        dispatch({
          type: "resolve",
          loser: loserOnTimeout(),
          reason: "timeout",
          at: performance.now(),
        });
      } else {
        setFuseLit(Math.ceil(left * FUSE_SEGMENTS));
      }
    }, 50);

    return () => window.clearInterval(id);
  }, [
    state.phase,
    state.round,
    state.fuseMs,
    board,
    waiting,
    gauntletRound,
    versus,
    dispatch,
  ]);

  // Matching pairs: each pair's animation ends on its own time, however many are running.
  const { animating } = state;

  useEffect(() => {
    const timers = animating.map((a) =>
      window.setTimeout(
        () => dispatch({ type: "pairDone", key: a.key }),
        Math.max(0, a.doneAt - performance.now()),
      ),
    );

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [animating, dispatch]);

  // The hold and countdown timeouts below run on the duel's state, not on these functions' identity.
  const beginFromEffect = useEffectEvent(begin);
  const advanceFromEffect = useEffectEvent(advance);

  // After an outcome: hold it on screen, then the next prompt or game over.
  const { phase, outcome, fxKey } = state;

  useEffect(() => {
    if (phase !== "resolving" || !outcome) {
      return;
    }

    // A wrong Matching pairs pair has no answer to reveal: its tiles just shake.
    const reveal =
      outcome.reason === "timeout" ||
      (outcome.reason === "wrong" && !state.round.board);
    const delay = versus
      ? VERSUS.roundPauseMs
      : reveal
        ? RULES.revealMs
        : outcome.stageCleared
          ? RULES.stageClearMs
          : RULES.hitPauseMs;
    const t = window.setTimeout(() => {
      if (outcome.gameOver) {
        dispatch({ type: "gameOver" });
      } else {
        setFuseLit(FUSE_SEGMENTS);
        advanceFromEffect();
      }
    }, delay);

    return () => window.clearTimeout(t);
  }, [phase, outcome, fxKey, state.round.board, versus, dispatch]);

  // Countdown: one beat per number, a shorter one on GO, then the first round.
  const { count } = state;

  useEffect(() => {
    if (phase !== "countdown") {
      return;
    }

    const t = window.setTimeout(
      () => {
        if (count > 0) {
          dispatch({ type: "tick" });
        } else {
          setFuseLit(FUSE_SEGMENTS);
          boardClockRef.current = null;
          beginFromEffect();
        }
      },
      count > 0 ? RULES.countdownBeatMs : RULES.countdownGoMs,
    );

    return () => window.clearTimeout(t);
  }, [phase, count, dispatch]);

  return fuseLit;
}
