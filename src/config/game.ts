import type { RoundMinigameId } from "../game/minigames/shared/ids.ts";
import type { Difficulty } from "../game/types.ts";

/** Display name of the game. Rename here. */
export const GAME_NAME = "Fluency Arcade";

/** Language pack on a first visit, and whenever the remembered choice is missing or unknown (ADR 0011). */
export const DEFAULT_PACK_ID = "ko-en";

/**
 * Browser storage keys for the settings (ADR 0011): the difficulty and
 * direction the Single player area and a new versus room use, and whether
 * sound effects play.
 */
export const SETTING_KEYS = {
  difficulty: "word-duel:difficulty",
  direction: "word-duel:direction",
  /** The games a RANDOM versus room draws from. */
  randomGames: "word-duel:random-games",
  /** Sound effects on or off (ADR 0016). */
  sound: "word-duel:sound",
  /** The Gauntlet mode last picked: NORMAL or ULTRA. */
  gauntletMode: "word-duel:gauntlet-mode",
  /** Typing race's text: WORDS or SENTENCES. */
  raceText: "word-duel:race-text",
  /** Whom the Versus area plays: PLAYER (a room) or BOT. */
  versusOpponent: "word-duel:versus-opponent",
  /** The bot last picked in the Versus area. */
  bot: "word-duel:bot",
} as const;

/** Solo duel rules. */
export const RULES = {
  startHearts: 3,
  /** A solo duel's fuse shortens by this much each stage, from its game's start (`FUSE`) down to its floor. */
  fuseStepMs: 1_000,
  /** Options in a Multiple choice round: the right one and the wrong ones. */
  choiceOptions: 4,
  /** Sentence building uses gap sentences of this many words, so rounds stay quick and tiles fit on a phone. */
  sentenceWords: { min: 3, max: 8 },
  pointsPerHit: 10,
  comboCap: 5,
  stageBonus: 50,
  /** How long the correct answer is shown after a miss or timeout. */
  revealMs: 1_500,
  /** Short pause after a right answer so the effects can play. */
  hitPauseMs: 650,
  /** How long the STAGE band is held after the right answer that clears a stage. */
  stageClearMs: 1_300,
  /** Countdown before the first round: 3, 2, 1, then GO. */
  countdownFrom: 3,
  countdownBeatMs: 700,
  countdownGoMs: 500,
} as const;

/** Number of segments in the fuse bar (5% steps). */
export const FUSE_SEGMENTS = 20;

/** The fuse ticks once for each segment lost from this many left down to the last (a quarter of the fuse). */
export const FUSE_TICK_FROM = 5;

/**
 * Each minigame's fuse, fitted to how long its rounds take to answer:
 * `soloStartMs` starts a solo duel (one `RULES.fuseStepMs` shorter each
 * stage), and is a Gauntlet round's at Easy; `gauntletMs` is a Gauntlet
 * round's at Normal and Difficult (shortening on through Difficult, see
 * `GAUNTLET.hardStepMs`); and neither goes below `floorMs`. Matching
 * pairs' times are per pair: its board's one fuse is worked out from them
 * (`boardFuseMs`). Versus keeps its own (`VERSUS`).
 */
export const FUSE = {
  "word-strike": {
    soloStartMs: 9_000,
    gauntletMs: { normal: 8_000, hard: 7_000 },
    floorMs: 4_000,
  },
  "gap-guard": {
    soloStartMs: 10_000,
    gauntletMs: { normal: 9_000, hard: 8_000 },
    floorMs: 5_000,
  },
  "multiple-choice": {
    soloStartMs: 7_000,
    gauntletMs: { normal: 6_000, hard: 5_000 },
    floorMs: 3_000,
  },
  "matching-pairs": {
    soloStartMs: 10_000,
    gauntletMs: { normal: 9_000, hard: 8_000 },
    floorMs: 4_000,
  },
  "sentence-building": {
    soloStartMs: 15_000,
    gauntletMs: { normal: 13_000, hard: 11_000 },
    floorMs: 8_000,
  },
  listening: {
    soloStartMs: 11_000,
    gauntletMs: { normal: 10_000, hard: 9_000 },
    floorMs: 5_000,
  },
} as const satisfies Record<
  RoundMinigameId,
  {
    soloStartMs: number;
    gauntletMs: Record<"normal" | "hard", number>;
    floorMs: number;
  }
>;

/** A solo duel's fuse at this stage: its game's start, one step shorter each stage, down to its floor. */
export function fuseForStage(game: RoundMinigameId, stage: number): number {
  const { soloStartMs, floorMs } = FUSE[game];

  return Math.max(floorMs, soloStartMs - (stage - 1) * RULES.fuseStepMs);
}

/** Versus rules (ADR 0012). Hearts and the fuse's step are the solo ones. */
export const VERSUS = {
  /** A round's fuse with no heart broken yet, and the floor it shortens to (one game for all, unlike solo's `FUSE`). */
  fuseStartMs: 10_000,
  fuseMinMs: 4_000,
  /** Room code letters: consonants that can't be misread (no I, O, L, Y or vowels, so no words). */
  codeLetters: "BCDFGHJKMNPQRSTVWXZ",
  codeLength: 4,
  /** A room nobody has joined expires after this long. */
  waitMs: 30 * 60_000,
  /** An open room younger than this isn't closed for its maker missing from presence: their browser may still be connecting. */
  openGraceMs: 15_000,
  /** While waiting in an open room, the browser asks the server this often to pair it with an older one. */
  searchRetryMs: 10_000,
  /** A joined room's code stays taken for this long while a match is on. */
  matchMs: 3 * 60 * 60_000,
  /** A room closes this long after its last match ended, unless a rematch starts. */
  closeMs: 10 * 60_000,
  /** A rematch's first prompt shows this long after the countdown is dealt, so both browsers hear of it first. */
  rematchLeadMs: 800,
  /** The joined player card shows this long before the countdown starts. */
  getReadyMs: 1_200,
  /** How long a round's outcome stays on screen before the next prompt. */
  roundPauseMs: 1_800,
  /** A round a poll ends this long after its time ran out is reported as late: polls come every few seconds, so rounds aren't advancing. */
  lateRoundMs: 10_000,
  /** Matching pairs: a wrong pair holds that player off the shared board this long. */
  pairLockoutMs: 2_000,
  /** Longest player name shown; longer names are cut. */
  maxNameLength: 24,
  /** Most rounds dealt in one room, far more than a duel can last. */
  maxRounds: 200,
  /** The versus record shows a win rate once this many matches are played, so one win doesn't read as 100%. */
  recordWinRateFrom: 5,
  /** Rival accounts shown in the versus record's head-to-head. */
  recordHeadToHead: 10,
  /** Recent matches shown in the versus record. */
  recordRecent: 10,
} as const;

/** The versus fuse: its start, 1 s shorter for every heart broken so far, down to its floor. */
export function versusFuse(heartsBroken: number): number {
  return Math.max(
    VERSUS.fuseMinMs,
    VERSUS.fuseStartMs - heartsBroken * RULES.fuseStepMs,
  );
}

/** The bots, easiest first (the Versus area's bot row in this order). */
export const BOT_IDS = ["pip", "dash", "sage", "blitz"] as const;
export type BotId = (typeof BOT_IDS)[number];

/** How a bot plays a round; each round draws its numbers from these ranges. */
export interface BotProfile {
  /** Shown the same in every interface language. */
  name: string;
  /** Its level's name in the interface text (`bots.levels`). */
  level: "easy" | "normal" | "hard" | "expert";
  /** The tiers its games deal from (ADR 0009): a bot picks the words too. */
  difficulty: Difficulty;
  /** Its face's colour. */
  color: string;
  /** When it gives its final answer: the lowest and highest share of the round's fuse. */
  answerAt: readonly [number, number];
  /** Chance its final answer is right. */
  right: number;
  /** Word Strike: the fewest and most pretend guesses it types before its final answer. */
  guesses: readonly [number, number];
  /** Matching pairs: the fewest and most seconds between its pairs on a shared board. */
  pairSeconds: readonly [number, number];
  /** Matching pairs: chance a pair it makes is wrong. */
  pairWrong: number;
  /** Typing race: words it finishes per minute. */
  raceWpm: number;
  /** Typing race: chance a word it finishes is mistyped. */
  raceWrong: number;
}

/**
 * Bot games (ADR 0021): the starting tuning, kept here so it changes without
 * touching the bot controller. Rules are versus's (`VERSUS`, `versusFuse`).
 */
export const BOTS = {
  pip: {
    name: "PIP",
    level: "easy",
    difficulty: "easy",
    color: "#3dd6c0",
    answerAt: [0.7, 1],
    right: 0.65,
    guesses: [0, 1],
    pairSeconds: [4.5, 6.5],
    pairWrong: 0.25,
    raceWpm: 14,
    raceWrong: 0.1,
  },
  dash: {
    name: "DASH",
    level: "normal",
    difficulty: "normal",
    color: "#ff4d6d",
    answerAt: [0.25, 0.55],
    right: 0.55,
    guesses: [1, 2],
    pairSeconds: [1.8, 3.2],
    pairWrong: 0.4,
    raceWpm: 34,
    raceWrong: 0.22,
  },
  sage: {
    name: "SAGE",
    level: "hard",
    difficulty: "hard",
    color: "#b48cff",
    answerAt: [0.55, 0.85],
    right: 0.92,
    guesses: [0, 0],
    pairSeconds: [3, 4.5],
    pairWrong: 0.05,
    raceWpm: 24,
    raceWrong: 0.03,
  },
  blitz: {
    name: "BLITZ",
    level: "expert",
    difficulty: "hard",
    color: "#ffd23f",
    answerAt: [0.2, 0.45],
    right: 0.9,
    guesses: [0, 1],
    pairSeconds: [1.6, 2.6],
    pairWrong: 0.08,
    raceWpm: 42,
    raceWrong: 0.05,
  },
} as const satisfies Record<BotId, BotProfile>;

/** The bot first picked in BOT mode. */
export const DEFAULT_BOT: BotId = "dash";

/** Bot timing that is the same for every bot. */
export const BOT_TIMING = {
  /** How long a pretend guess stays in the bubble before it is erased. */
  guessHoldMs: 500,
  /** The shortest gap of dots before, between and after pretend guesses. */
  guessGapMs: 250,
  /** A final answer due at the very end of the fuse comes this much before it, so it always lands in time. */
  lastAnswerMs: 150,
  /** Typing race: how long a mistyped word stays in the bubble with its X. */
  wrongWordHoldMs: 1_000,
} as const;

/** The countdown's length, 3, 2, 1 and GO. */
export const COUNTDOWN_MS =
  RULES.countdownFrom * RULES.countdownBeatMs + RULES.countdownGoMs;

/** Difficulties in switch order, and the highest item tier each draws (ADR 0009). */
export const DIFFICULTIES = ["easy", "normal", "hard"] as const;
export const DEFAULT_DIFFICULTY = "normal";
export const MAX_TIER = { easy: 1, normal: 2, hard: 3 } as const;

/** Gauntlet's modes in switch order: NORMAL first, the one a first visit gets. */
export const GAUNTLET_MODES = ["normal", "ultra"] as const;

/**
 * Gauntlet runs: a random minigame each round until the hearts run out.
 * Everyone climbs the same difficulty ladder in the same direction, at the same
 * fuse for each round, so runs compare fairly.
 */
export const GAUNTLET = {
  /** Hearts a run starts with; none come back. */
  hearts: { normal: 3, ultra: 1 },
  /** Rounds played at Easy, and up to the end of Normal; Difficult after that. */
  easyRounds: 10,
  normalRounds: 20,
  /** Through Difficult, each game's fuse (`FUSE`) shortens by this much every this many rounds, down to its floor. */
  hardStepMs: 500,
  hardStepRounds: 10,
  /** How long a round's start band (its number and game) shows before the round. */
  introMs: 1_300,
  /** Every round asks this way: Word Strike's solo default. */
  direction: "toTarget",
} as const;

/** Typing race runs. */
export const RACE = {
  /** One clock for the whole run, the same at every difficulty, so WPM compares between runs. */
  runMs: 60_000,
  /** The longest the board holds at 0:00 while game over's tip is still being read (a slow network), so Stik's strip has its size when the board appears. */
  tipHoldMs: 1_500,
  /** Words dealt ahead of the caret; more are dealt whenever fewer are left. */
  wordsAhead: 60,
  /** Versus: the words dealt for a race, more than anyone can type in a run, since both play the same text. */
  versusWords: 300,
  /** Versus: a player's progress lane is full at this many words finished. */
  laneWords: 60,
} as const;

/** Typing race's texts, in switch order: WORDS (a first visit's) or SENTENCES. */
export const RACE_TEXTS = ["words", "sentences"] as const;

/** Matching pairs boards. */
export const MATCH = {
  /** Pairs on a full board: 12 tiles. */
  pairsPerBoard: 6,
  /** Versus: a board ends once a player has this many of its pairs, since the other can't catch up. */
  pairsToWin: 4,
  /** A board's one fuse is this share of Matching pairs' round fuse for each pair on it. */
  fuseShare: 0.5,
} as const;

/** Listening's speech (the browser's own voices). */
export const LISTENING = {
  /** With no voice reported by then, the browser has none and the Listening card stays away. */
  voicesWaitMs: 1000,
  /** The fuse starts by then if the browser never reports the first saying finished. */
  firstSayingMaxMs: 2000,
} as const;

/** The fuse for a whole Matching pairs board, from the stage's round fuse (it shortens by stage like any fuse). */
export function boardFuseMs(roundFuseMs: number, pairs: number): number {
  return Math.round(roundFuseMs * pairs * MATCH.fuseShare);
}

/** Missed items an account needs before it can start a practice duel. */
export const PRACTICE_MIN_MISSED = 5;

/** The wordbook page. */
export const WORDBOOK = {
  /** Answers an item needs before it can show under BEST. */
  bestMinAnswers: 5,
  /** Items on one page of MISSED or BEST. */
  pageSize: 20,
  /** Most distinct wrong answers shown for one item. */
  wrongAnswersShown: 6,
  /** Newest rounds read for one item's details. */
  roundsRead: 2_000,
  /** Longest search the Wordbook's search box and URL take. */
  searchMax: 100,
  /** How long the browser keeps an opened row's stats before asking again. */
  statsFreshMs: 5 * 60_000,
} as const;

/** Caps on a duel sent to word history; the server rejects anything larger. */
export const HISTORY_LIMITS = {
  maxRounds: 1_000,
  /** Longest answer kept; longer answers are cut before sending. */
  maxGivenLength: 200,
} as const;

/** Items in each pack's daily challenge: the same list for every player on a UTC day. */
export const DAILY_ITEMS = 10;

/** Stik the stats coach: the hub tip's window, and the coach bubble's timings (design round 33). */
export const COACH = {
  /**
   * On a phone, a hub tip this many characters or shorter keeps its button
   * beside it: about three lines, Stik's height in the strip. A longer one
   * puts the button under the text.
   */
  besideChars: 48,
  /** Misses count toward "this week" over this many days back. */
  weekDays: 7,
  /** Got it down: a once-missed word right this many times in a row, the last of them this week. */
  gotDownStreak: 3,
  /** Weaker direction: rounds of each direction counted over this many days... */
  directionDays: 30,
  /** ...at least this many of each... */
  directionRounds: 20,
  /** ...with one direction's right-answer rate this many points lower. */
  directionGap: 15,
  /** Slow word: right answers counted over this many days... */
  slowDays: 14,
  /** ...at least this many of them... */
  slowRights: 3,
  /** ...with a median answer time of this many ms or more. */
  slowMs: 4000,
  /** The loading dots stay up at least this long, so they never flash. */
  dotsMinMs: 500,
  /** The bubble opens from the dots to full size. */
  openMs: 300,
  /** The tip types in at this many ms a character... */
  charMs: 32,
  /** ...but never takes longer than this for the whole tip. */
  typeMaxMs: 1200,
  /** The button fades up this long after the last character... */
  buttonDelayMs: 120,
  /** ...over this long. */
  buttonMs: 240,
} as const;

/** How long a username may be, in characters (#364). */
export const USERNAME = { min: 3, max: 16 } as const;
