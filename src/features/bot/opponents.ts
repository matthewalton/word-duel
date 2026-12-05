/** Whom the Versus area plays: a person in a room, or a bot (ADR 0021). */
export type Opponent = "player" | "bot";

export const OPPONENTS = [
  "player",
  "bot",
] as const satisfies readonly Opponent[];
