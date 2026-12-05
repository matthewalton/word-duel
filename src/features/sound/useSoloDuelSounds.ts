import { soloResult } from "@/features/sound/duelSounds";
import { useDuelSounds } from "@/features/sound/useDuelSounds";
import type { DuelState } from "@/game/duel";

/** A solo duel's sounds; only versus has a lockout. */
export function useSoloDuelSounds(state: DuelState, fuseLit: number) {
  useDuelSounds({
    versus: false,
    phase: state.phase,
    count: state.count,
    fxKey: state.fxKey,
    outcome: state.outcome,
    fuseLit,
    lockedOut: false,
    result: soloResult(state),
  });
}
