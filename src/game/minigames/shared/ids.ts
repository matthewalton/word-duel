import type { Direction, PromptKind } from "../../types.ts";

/**
 * Every minigame's id and the prompt kinds it may ask. Plain data, so the
 * server can check a duel without loading the minigames' components.
 */
export const MINIGAME_PROMPT_KINDS = {
  "word-strike": ["toTarget", "toBase"],
  "gap-guard": ["gap"],
  "multiple-choice": ["toTarget", "toBase"],
  "matching-pairs": ["matchToTarget", "matchToBase"],
  // Rounds count under the gap sentence they build, so Gap Guard and Sentence building share missed items.
  "sentence-building": ["gap"],
  // A shown word or sentence typed out: its own kind, so copying text never counts as a recall miss elsewhere.
  "typing-race": ["typing"],
  // Always hear the target word and pick its meaning: Word Strike's target → base kind, as Multiple choice counts.
  listening: ["toBase"],
} as const satisfies Record<string, readonly PromptKind[]>;

export type MinigameId = keyof typeof MINIGAME_PROMPT_KINDS;

/** The minigames dealt in rounds under a fuse: every one but Typing race, which runs one clock for the whole run. */
export type RoundMinigameId = Exclude<MinigameId, "typing-race">;

/**
 * The minigames whose duel asks every round the duel's one direction. Multiple
 * choice picks a direction per round instead, so its duel has none, and
 * Matching pairs shows both languages either way. Keep in step with
 * `usesDirection` on each minigame module (components stay out of this file
 * so the server can load it).
 */
const FIXED_DIRECTION_MINIGAMES: readonly MinigameId[] = ["word-strike"];

/** What a versus room can run, Word Strike first as its default. */
export const VERSUS_MINIGAME_IDS = [
  "word-strike",
  "gap-guard",
  "multiple-choice",
  "sentence-building",
  "matching-pairs",
  "typing-race",
  "listening",
] as const satisfies readonly MinigameId[];

export type VersusMinigameId = (typeof VERSUS_MINIGAME_IDS)[number];

/** The versus minigames dealt in rounds, each judged as it is answered: every one but Typing race, one race per match. */
export type RoundVersusMinigameId = Extract<VersusMinigameId, RoundMinigameId>;

/**
 * The prompt kind a duel of this minigame asks: its direction, or gaps. Multiple
 * choice asks either direction per round, so it takes the direction given.
 */
export function promptKindFor(
  minigame: MinigameId,
  direction: Direction,
): PromptKind {
  switch (minigame) {
    case "word-strike":
    case "multiple-choice":
      return direction;
    case "listening":
      return "toBase";
    case "gap-guard":
    case "sentence-building":
      return "gap";
    case "typing-race":
      return "typing";
    // One way only; older duels also have matchToBase rounds.
    case "matching-pairs":
      return "matchToTarget";

    default: {
      const unhandled: never = minigame;

      throw new Error(`Unknown minigame ${String(unhandled)}`);
    }
  }
}

/**
 * Whether a duel's prompt kind is one this minigame asks with this duel
 * direction. A minigame with a fixed direction asks that one way; one without
 * (Gap Guard, Multiple choice, Matching pairs, Sentence building, Listening) has no direction and may ask any of its kinds.
 */
export function isKindOf(
  minigame: MinigameId,
  direction: Direction | null,
  kind: PromptKind,
): boolean {
  const fixed = FIXED_DIRECTION_MINIGAMES.includes(minigame);

  if (fixed !== (direction !== null)) {
    return false;
  }

  if (direction !== null) {
    return kind === promptKindFor(minigame, direction);
  }

  return (MINIGAME_PROMPT_KINDS[minigame] as readonly PromptKind[]).includes(
    kind,
  );
}

/** The direction a duel of this minigame keeps, as solo sends it: the minigame's fixed one, or none. */
export const duelDirection = (
  minigame: MinigameId,
  direction: Direction,
): Direction | null =>
  FIXED_DIRECTION_MINIGAMES.includes(minigame) ? direction : null;

/**
 * A duel's direction as the server keeps it. Matching pairs had a direction
 * until #323, and a tab still on an older bundle sends one: its rounds are
 * either match kind, so the duel is kept with no direction, like a new one.
 */
export function recordedDirection(
  minigame: MinigameId,
  direction: Direction | null,
): Direction | null {
  return minigame === "matching-pairs" ? null : direction;
}

/** The minigame and direction a prompt kind belongs to; the way back from `promptKindFor` (Multiple choice's rounds count under Word Strike's kinds). */
export function wayOf(kind: PromptKind): {
  minigame: MinigameId;
  direction: Direction | null;
} {
  switch (kind) {
    case "toTarget":
    case "toBase":
      return { minigame: "word-strike", direction: kind };
    case "gap":
      return { minigame: "gap-guard", direction: null };
    case "matchToTarget":
    case "matchToBase":
      return { minigame: "matching-pairs", direction: null };
    case "typing":
      return { minigame: "typing-race", direction: null };

    default: {
      const unhandled: never = kind;

      throw new Error(`Unknown prompt kind ${String(unhandled)}`);
    }
  }
}

/** The minigame and direction a practice way means: a prompt kind, or a minigame's id when it has no direction of its own. */
export function practiceWayOf(way: PromptKind | MinigameId): {
  minigame: MinigameId;
  direction: Direction | null;
} {
  return way in MINIGAME_PROMPT_KINDS
    ? { minigame: way as MinigameId, direction: null }
    : wayOf(way as PromptKind);
}
