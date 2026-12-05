import type { MinigameId } from "../game/minigames/shared/ids.ts";
import type { PromptKind } from "../game/types.ts";

/**
 * The English interface text: the default interface language, and the shape
 * every other language's messages are checked against (each declared
 * `satisfies InterfaceText` in its own file, `src/i18n/<code>.ts`), so a
 * missing or extra key fails the type check. Messages use ICU syntax
 * ({name} arguments). Read through next-intl (`useTranslations`,
 * `getTranslations`), never directly; `request.ts` loads only the current
 * interface language's set.
 */

export const en = {
  modes: {
    "word-strike": "Word Strike",
    "gap-guard": "Gap Guard",
    "multiple-choice": "Multiple choice",
    "sentence-building": "Sentence building",
    "matching-pairs": "Matching pairs",
    "typing-race": "Typing race",
    listening: "Listening",
  } satisfies Record<MinigameId, string>,
  modesLabel: "Minigame",
  /** Gauntlet: a random minigame every round until the hearts run out. */
  gauntlet: {
    name: "Gauntlet",
    description:
      "Round after round of random games, harder as you go. See how far you get.",
    modeLabel: "Mode",
    modes: { normal: "NORMAL", ultra: "ULTRA" },
    heartsAria: "{n} hearts",
    heartAria: "1 heart",
    /** The card's picture: the games around a big question mark. */
    previewAria: "A random game every round",
    steps: [
      "Every round is a different game, picked at random",
      "Wrong or too slow breaks a heart. Hearts don't come back",
      "Rounds get harder after {easy} and after {normal}",
    ],
    rules: [
      "NORMAL gives you {normal} hearts; ULTRA gives you {ultra}, so one miss ends the run.",
      "Your score is the rounds you survive. A Matching pairs board is one round.",
    ],
    /** The band across the board as a round starts, over the game's name. */
    roundStart: "ROUND {n}",
    round: "ROUND",
    roundAria: "Round {n}",
    /** The difficulty ladder under the HUD. */
    ladderAria: "Difficulty: {name}",
    survived: "{n} ROUNDS",
    survivedOne: "1 ROUND",
    startAgain: "START AGAIN",
    /** Stik's game over tip, naming the game missed most this run. */
    tipBroke:
      "broke {n} of your {max} hearts. A few rounds of it on its own would help.",
    tipEnded: "ended your run. A few rounds of it on its own would help.",
  },
  /** The direction switch's name; on means target → base. */
  directionSwitch: "Reverse direction",
  difficulty: {
    label: "Difficulty",
    names: { easy: "EASY", normal: "NORMAL", hard: "HARD" },
  },
  /** The practice duel: only the account's missed items, no best score. */
  practice: {
    button: "PRACTISE MISSED WORDS",
    chooserTitle: "PRACTISE",
    chooserBody:
      "A duel of only the words you last missed, from every difficulty. It keeps no best score.",
    waysLabel: "Which words to practise",
    tooFew: "Miss {n} to practise",
    /** The disabled button's name while the filters match no missed items. */
    filteredNone: "PRACTISE MISSED WORDS: no words match the filters",
    /** The disabled button's name while a Wordbook filter leaves too few items in every way. */
    filteredTooFew:
      "PRACTISE MISSED WORDS: the filtered words are fewer than {n} in every way",
    wayAria: "{way}: {n} missed",
    directionWay: "{from} to {to}",
    tag: "PRACTICE",
  },
  start: "START",
  /** Sentence building: submits the built sentence; the answer row and tile row name the two places a word can be. */
  sentence: {
    check: "CHECK",
    answerRow: "Your sentence",
    tileRow: "Words to place",
  },
  pressEnter: "OR PRESS ENTER",
  countdownGo: "GO!",
  go: "GO",
  you: "YOU",
  best: "BEST {score}",
  score: "Score",
  /** Word Strike's input placeholder: the language the answer is typed in. */
  hintTypeIn: "Type it in {language}",
  /** Listening's duel: the word is spoken, never written, until the round is over. */
  listening: {
    replay: "REPLAY",
    replayAria: "Replay the word",
    meaningsLabel: "Meanings",
  },
  /** Typing race: the text typed against the clock, and its run's result. */
  race: {
    texts: { words: "WORDS", sentences: "SENTENCES" },
    textLabel: "Text to type",
    inputLabel: "Type the text",
    timeLeftAria: "Time left {n} seconds",
    wpm: "WPM",
    wpmAria: "{n} words per minute",
    accuracy: "{n}%",
    accuracyAria: "Accuracy {n} percent",
    best: "BEST {n} WPM",
    timesUp: "TIME'S UP",
    result: "{wpm} WPM · {accuracy}%",
    words: "{n} WORDS",
    oneWord: "1 WORD",
    previewAria: "Words typed against the clock",
    spaceKey: "SPACE",
    /** Versus: each seat's words right in the HUD, and how far through the text each has typed. */
    wordsRightAria: "{name}: {n} words right",
    lanesAria: "Words finished: you {you}, {rival} {theirs}",
    /** Versus game over. */
    draw: "DRAW",
    score: "{mine}–{theirs} WORDS",
    player: "Player",
    wordsRight: "WORDS",
    accuracyHeading: "ACCURACY",
    noMisses: "No mistyped words",
  },
  matchBoardLabel: "Tiles to pair",
  inputLabel: "Your answer",
  /** Under the answer input: the answer was typed with none of its language's letters, so it wasn't sent. */
  switchKeyboard: "Switch to your {language} keyboard",
  /** The one-time tip before the first game typed in a language with a keyboard of its own. */
  keyboardTip: {
    title: "{language} keyboard",
    lead: "Answers here are typed in {language}. Add its keyboard once:",
    iphone: "iPhone / iPad",
    iphoneSteps:
      "Settings > General > Keyboard > Keyboards > Add New Keyboard > {keyboard}",
    android: "Android",
    androidSteps: "Gboard > Settings > Languages > Add keyboard > {keyboard}",
    switchKeys: "Switch with the globe key.",
    close: "Close",
    done: "GOT IT",
  },
  correct: "CORRECT",
  wrong: "THE ANSWER WAS",
  tooSlow: "TOO SLOW · IT WAS",
  stageUp: "STAGE {stage}",
  comeback: "COMEBACK",
  gameOver: "GAME OVER",
  finalScore: "SCORE {score}",
  newBest: "NEW BEST!",
  toReview: "TO REVIEW",
  youAnswered: "You answered",
  tooSlowShort: "TOO SLOW",
  /** Matching pairs: the band when a board's fuse runs out. */
  timeUp: "TIME UP",
  pointsLabel: "+{points}",
  heartsAria: "{who}: {n} of {max} hearts",
  stageProgressAria:
    "Stage {stage}: {n} of {max} right answers to the next stage",
  timeLeftAria: "Time left",
  menuAria: "Back to the menu",
  /** The language step, the hub, the area screens and the top bar they share. */
  nav: {
    languageHeading: "WHAT ARE YOU LEARNING?",
    languagesLabel: "Language",
    continue: "CONTINUE",
    /** The `/language` page's title. */
    languagePageTitle: "Choose a language",
    /** The hub's logo link; starts with the visible name (WCAG 2.5.3). */
    logoAria: "{game}: choose another language",
    /** The top bar's back button, after a "<"; on a phone the "<" alone. */
    back: "BACK",
    backAria: "Back",
    /** The hub's cards, one per area. */
    areasLabel: "Areas",
    single: "SINGLE PLAYER",
    /** The Single player area's page title. */
    singleTitle: "Single player",
    singleLine: "Play solo",
    versus: "VERSUS",
    versusLine: "Race a friend",
    study: "STUDY",
    studyLine: "Your Wordbook",
    leaderboard: "LEADERBOARD",
    leaderboardLine: "Top runs",
  },
  /** The Gauntlet leaderboards (`/leaderboard`): best runs per language and mode, this week and all time. */
  leaderboard: {
    /** The page title of `/leaderboard`. */
    title: "Leaderboard",
    periods: { week: "THIS WEEK", all: "ALL TIME" },
    periodLabel: "Period",
    /** Under THIS WEEK: the time to the Monday 00:00 UTC reset, from `days`, `hours` or `minutes`. */
    resetsIn: "RESETS IN {time}",
    days: "{d}D {h}H",
    hours: "{h}H",
    minutes: "{m}M",
    rounds: "ROUNDS",
    /** A board with no runs yet. */
    empty: "No runs yet. Be the first!",
    play: "PLAY GAUNTLET",
    start: "START GAUNTLET",
    /** The pinned row: the viewer's own place, or a sign-in prompt for a guest. */
    yourRow: "Your best run",
    you: "YOU",
    /** The pinned row's rank with no run on the board. */
    noRank: "–",
    signIn: "SIGN IN",
  },
  /** The daily challenge: its hub card, its duel and its game over. */
  daily: {
    /** The hub card's name, the duel's name and its tag in the HUD. */
    tag: "DAILY",
    /** The page title of `/daily`. */
    title: "Daily challenge",
    guestLine: "Sign in to play",
    streakOne: "1 day",
    streak: "{n} days",
    /** Today's daily is done: the streak, then the wait for the next one. `{time}` is whole hours, like "5h", or minutes under an hour. */
    next: "{streak} · next in {time}",
    hours: "{h}h",
    minutes: "{m}m",
    /** The squares under the HUD: how many of the day's items were asked so far. */
    askedAria: "{n} of {total} asked",
    /** The end of a run, in place of GAME OVER. */
    done: "DAILY DONE",
    /** The end's small squares and their count: items right of the day's set. */
    rightAria: "{n} of {total} right",
    count: "{n}/{total}",
    /** The end: the streak after this run, beside the flame. */
    day: "DAY {n}",
    /** A run that asked every item but ended after the day changed. */
    dayChanged:
      "The day changed before you finished, so this run didn't count.",
  },
  /**
   * Stik the stats coach: the hub and game over tips and their buttons.
   * {word} is a pack word, {n} a count, {game} a minigame's name.
   */
  coach: {
    guest: "Sign in and I'll keep your stats.",
    signIn: "SIGN IN",
    welcome: "Play a duel and I'll start your stats.",
    play: "PLAY",
    missed: "You've missed {word} {n} times this week.",
    missedOnce: "You've missed {word} once this week.",
    streak: "Keep your {n}-day streak: play today's daily.",
    streakOne: "Keep your streak going: play today's daily.",
    playDaily: "PLAY DAILY",
    best: "Your best in {game} is {n}. Can you beat it?",
    nudge: "Play a few rounds and I'll find you something to work on.",
    /** Got it down: {n} is how many words came off the missed list this week. */
    gotDown:
      "You've got {word} down. {n} words off your missed list this week!",
    gotDownOne:
      "You've got {word} down. That's off your missed list this week!",
    untried: "You haven't tried {game} yet.",
    tryIt: "TRY IT",
    /** Weaker direction: {language} is the pack's target language. */
    weakerToTarget:
      "You read {language} well, but recalling it is harder. Try meaning → word.",
    weakerToBase:
      "You recall {language} well, but reading it is harder. Try word → meaning.",
    /** Slow word: {n} is the median seconds the player takes to answer it right. */
    slow: "You know {word}, but it takes you {n} seconds. Quick rounds will speed it up.",
    /** Game over: {n} is the most right answers in a row this game. */
    overBest: "Your best game yet, with {n} right in a row.",
    overBestShort: "Your best game yet!",
    /** A daily challenge that counted: {right} of {total} right, day {n} of the streak. */
    overDaily: "{right} out of {total}. That's day {n} of your streak.",
    overMissedAgain: "{word} tripped you up again. It's in your practice list.",
    overMissed: "{word} got away this time. It's in your practice list now.",
    overGeneral: "Every round you play is saved in your Wordbook.",
    overGuestMissed:
      "{word} got away this time. Sign in and I'll keep it in your practice list.",
    /**
     * The Wordbook's weekly summary: {missed} is the item missed most this
     * week, {improved} the one with the biggest drop in misses, {n} the streak.
     */
    weekBoth:
      "This week {missed} tripped you up most, but you've got {improved} down.",
    weekMissed: "This week {missed} tripped you up most.",
    weekImproved: "This week you've got {improved} down.",
    weekCleanImproved: "No misses this week, and you've got {improved} down.",
    weekClean: "No misses this week: nice work!",
    weekQuiet: "No rounds yet this week, so let's play!",
    weekStreak: "{n} days on your streak!",
    weekStreakOne: "Day 1 of your streak!",
  },
  /** The error page, when a page or an action fails (offline, or the server broke). */
  error: {
    title: "Something went wrong",
    body: "Check your connection and try again.",
  },
  /** The 404 page, for a URL that isn't one of the game's pages. */
  notFound: {
    title: "404",
    body: "This page could not be found.",
  },
  /** The Versus area at `/versus`; its room parts share `versus` below. */
  versusArea: {
    /** The page title. */
    title: "Versus",
    recordGuest: "Sign in to keep your wins and losses.",
    recordFailed:
      "Your versus record didn't load. Come back to this screen to try again.",
    wins: "W {n}",
    losses: "L {n}",
    versusRival: "vs {name}",
    fullRecord: "FULL RECORD",
  },
  title: {
    play: "PLAY",
    choose: "Choose {name}",
    close: "Close",
    previous: "Previous minigame",
    next: "Next minigame",
    pageOf: "Minigame {n} of {total}",
    /** The button over the carousel that opens the settings dialog. */
    settings: "SETTINGS",
    howTo: "HOW TO PLAY",
    credits: "Credits",
    creditsTitle: "CREDITS",
    /** At the foot of the Credits dialog, to the Credits page. */
    allCredits: "All credits",
  },
  minigameInfo: {
    "word-strike": {
      description:
        "See a word, type its translation, hit Enter before time runs out.",
      steps: [
        "A word appears",
        "Type it in {language} and press Enter before time runs out",
        "A right answer fills the stage bar. Wrong or too slow breaks a heart",
      ],
      rule: "Switch the direction to practise both ways.",
    },
    "gap-guard": {
      description:
        "Fill the blank in a {language} sentence. Three choices, one is right.",
      steps: [
        "A sentence is missing one piece",
        "Pick the missing piece, or press 1, 2 or 3",
        "A right answer fills the stage bar. Wrong or too slow breaks a heart",
      ],
      rule: "",
    },
    "multiple-choice": {
      description:
        "See a word or its meaning and pick the right answer from four choices.",
      steps: [
        "A word or its meaning appears",
        "Pick the right answer, or press 1, 2, 3 or 4",
        "A right answer fills the stage bar. Wrong or too slow breaks a heart",
      ],
      rule: "Each round asks one way round or the other, picked at random.",
    },
    "sentence-building": {
      description:
        "See a sentence in your language and put the words of its {language} translation in order.",
      steps: [
        "A sentence appears, with its words shuffled below",
        "Tap the words in order, or press Enter on one. Backspace takes the last back",
        "Press CHECK. A right order fills the stage bar. Wrong or too slow breaks a heart",
      ],
      rule: "Sentences have 3 to 8 words.",
    },
    "matching-pairs": {
      description:
        "Twelve tiles, six words and their meanings. Pair each word with its meaning.",
      steps: [
        "Tap a word, or a meaning",
        "Tap the tile it pairs with",
        "Clear the board before the fuse runs out. A wrong pair or no time breaks a heart",
      ],
      rule: "One fuse burns for the whole board; clearing it is a stage. Switch the direction to practise both ways.",
    },
    "typing-race": {
      description:
        "Type {language} words or whole sentences against the clock, as fast and as accurately as you can.",
      steps: [
        "Type the words as fast as you can",
        "Space moves on to the next word, even with a mistake",
        "Right words before time runs out count",
      ],
      rule: "One minute, the same at every difficulty. Accents, capitals and punctuation must match.",
    },
    listening: {
      description:
        "Hear a word in {language} and pick what it means from four choices. Needs sound.",
      steps: [
        "A word is spoken",
        "Pick its meaning, or press 1, 2, 3 or 4",
        "A right answer fills the stage bar. Wrong or too slow breaks a heart",
      ],
      rule: "Press REPLAY or Space to hear the word again. The fuse starts once it has been spoken.",
    },
  } satisfies Record<
    MinigameId,
    {
      description: string;
      steps: readonly [string, string, string];
      /** The minigame's own rule under the duel's; empty for none. */
      rule: string;
    }
  >,
  /** A duel's rules, under every round minigame's own. */
  sharedRules: {
    combo: "Right answers in a row build a combo: up to {cap}× points.",
    stages:
      "Get {hearts} right to fill the stage bar and reach the next stage. Each stage gives you {step} second less to answer.",
  },
  creditsLabel: "Word data:",
  sound: {
    buttonAria: "Sound effects",
    on: "Sound on",
    off: "Sound off",
  },
  account: {
    signIn: "SIGN IN",
    /** The top bar's SIGN IN, which on a phone is a person icon alone. */
    signInAria: "Sign in",
    panelTitle: "SIGN IN",
    panelBody:
      "Keep your best scores and word history on any device. You don't need an account to play.",
    continueWith: "CONTINUE WITH {provider}",
    providers: { google: "Google", github: "GitHub", discord: "Discord" },
    keepGuest: "KEEP PLAYING AS A GUEST",
    signInFailed: "Sign-in didn't start. Try again, or pick another option.",
    accountAria: "Account: {name}",
    signInMethods: "SIGN-IN METHODS",
    linked: "LINKED",
    linkedAria: "{provider}: linked",
    link: "LINK",
    linkAria: "Link {provider}",
    linkTaken:
      "That {provider} sign-in already has its own account, so it can't be linked to this one.",
    linkFailed: "Linking {provider} didn't work. Try again.",
    savedNote: "Your best scores and Wordbook are saved to your account.",
    signOut: "SIGN OUT",
    signOutFailed: "Signing out didn't work. Try again.",
    /** The account menu's USERNAME row, and the dialog that changes it. */
    username: {
      title: "USERNAME",
      rowAria: "Username: {name}. Change it",
      label: "Username",
      cancel: "CANCEL",
      save: "SAVE",
      saving: "SAVING…",
      problems: {
        short: "At least 3 characters.",
        long: "16 characters at most.",
        characters: "Use only letters A–Z, digits, spaces, - and _.",
        spaces: "No space at the start or end.",
        blocked: "That name isn't allowed. Try another.",
        taken: "Already taken. Try another.",
        failed: "Your username wasn't saved. Try again.",
      },
    },
    /** The account menu's last item, and the dialog it opens. */
    delete: {
      menuItem: "DELETE ACCOUNT",
      title: "DELETE YOUR ACCOUNT?",
      body: "This removes your scores, streak, Wordbook stats and Versus history for good.",
      cancel: "CANCEL",
      confirm: "DELETE ACCOUNT",
      deleting: "DELETING…",
      failed: "Your account wasn't deleted. Try again.",
      /** Better Auth's fresh-session check refused: the session is over a day old. */
      signInAgain:
        "For safety, sign out and sign in again, then delete your account.",
    },
  },
  versusRecord: {
    /** The account menu item, and the dialog's title. */
    title: "VERSUS RECORD",
    loading: "LOADING…",
    failed: "Your versus record didn't load. Close this and try again.",
    empty: "No versus matches yet",
    played: "PLAYED",
    won: "WON",
    lost: "LOST",
    /** Typing race matches that ended level, in the totals once there is one; DRAW on a recent match. */
    drawn: "DRAWN",
    draw: "DRAW",
    winRate: "WIN RATE",
    percent: "{n}%",
    headToHead: "HEAD-TO-HEAD",
    /** Head-to-head when every match so far was against a guest. */
    headToHeadNone: "Matches against other accounts show here.",
    wonLost: "{won} WON · {lost} LOST",
    recent: "RECENT MATCHES",
    /** Hearts left at the end: yours, then the rival's. */
    hearts: "{mine}–{theirs}",
    heartsAria: "Hearts left: you {mine}, rival {theirs}",
    rivalLeft: "RIVAL LEFT",
    youLeft: "YOU LEFT",
  },
  /** Bot games (ADR 0021): the Versus area's BOT mode and a game against a bot. Bot names stay the same in every language (`BOTS`). */
  bots: {
    /** The switch over the Versus area's settings panel: a person in a room, or a bot. */
    opponentAria: "Play against",
    player: "PLAYER",
    bot: "BOT",
    /** The BOT panel's heading, for screen readers. */
    panelTitle: "PLAY A BOT",
    /** Over the row of bots, in place of DIFFICULTY. */
    rival: "RIVAL",
    play: "PLAY",
    levels: {
      easy: "EASY",
      normal: "NORMAL",
      hard: "HARD",
      expert: "EXPERT",
    },
    /** Each bot's one-line personality. */
    lines: {
      pip: "Slow and careful. Takes its time, so you can too.",
      dash: "Fast and sloppy. Answers first, often wrong.",
      sage: "Never in a hurry, almost never wrong.",
      blitz: "Quick and sharp. Beat it and you know your words.",
    },
    /** Game over: what the bot says when it wins. */
    wins: {
      pip: "Slow and steady got there first.",
      dash: "Told you I was fast!",
      sage: "Patience wins again.",
      blitz: "Blink and you miss it.",
    },
    /** Game over: what the bot says when it loses. */
    loses: {
      pip: "Well played! I'll take my time again.",
      dash: "Too fast for my own good, again.",
      sage: "You knew them all. Impressive.",
      blitz: "Beaten! You really know your words.",
    },
    /** The name plate over a bot game: the bot, then the game. */
    plate: "VS {rival} · {game}",
    /** The band when the bot answers right first, in seconds to one decimal. */
    gotIt: "{rival} GOT IT IN {seconds, number, ::.0}s",
    /** The typing dots in the bot's bubble, for screen readers. */
    thinkingAria: "{rival} is answering",
    /** Beside the bot's name once it answered wrong this round. */
    missed: "MISSED",
    /** The bot's wrong answer in its bubble, for screen readers. */
    wrongAria: "{rival} answered {answer}: wrong",
    playAgain: "PLAY AGAIN",
    back: "BACK",
  },
  versus: {
    panelTitle: "VERSUS",
    createTitle: "CREATE A ROOM",
    /** Over the game grid, and over the direction switch beside it. */
    game: "GAME",
    direction: "DIRECTION",
    /** Typing race's WORDS / SENTENCES setting, in the room's settings panel. */
    text: "TEXT",
    /** The game grid's last card: the room draws a new game from the ticked ones for each match. */
    random: "RANDOM",
    /** The game grid's name while RANDOM is picked: its game cards tick the games it draws from. */
    gamesAria: "Games RANDOM draws from",
    createButton: "CREATE ROOM",
    /** Over CREATE ROOM: pairs the player with a stranger in the same language (an open room). */
    findButton: "FIND OPPONENT",
    findFailed: "Couldn't look for an opponent. Try again.",
    /** Beside the room code box, under the create panel. */
    joinTitle: "JOIN",
    codeLabel: "Room code",
    codePlaceholder: "BKTR",
    joinButton: "JOIN",
    working: "…",
    createFailed: "The room couldn't be made. Try again.",
    joinFailed: "Couldn't reach the room. Try again.",
    missing: "No room with that code",
    full: "This room is full",
    errorBody: "Check the code with your friend, or make a room of your own.",
    title: "VERSUS",
    /** The room tag over a versus room; <room> sets the code apart. */
    roomCode: "ROOM <room>{code}</room>",
    player: "PLAYER {n}",
    guest: "GUEST",
    ready: "READY",
    joined: "JOINED",
    waiting: "WAITING…",
    waitingBody: "Your friend joins with the code below.",
    /** The waiting room of an open room, in place of the code; the ellipsis is animated after it. */
    finding: "FINDING AN OPPONENT",
    findingDots: "…",
    findingBody: "Someone learning the same language will join here.",
    cancel: "CANCEL",
    /** An open room nobody joined has expired. */
    nobodyCame: "Nobody turned up",
    nobodyCameBody:
      "Nobody else was looking for a match. Try again in a while.",
    searchAgain: "SEARCH AGAIN",
    emptySlot: "Empty slot",
    vs: "VS",
    codeHeading: "ROOM CODE",
    codeAria: "Room code {letters}",
    copyLink: "COPY LINK",
    shareLink: "SHARE LINK",
    copied: "COPIED!",
    shareTitle: "Race me in {game}",
    getReady: "GET READY",
    settings: "{minigame} · {difficulty}",
    connecting: "CONNECTING…",
    /** Feedback bands. {rival} is the other player's name. */
    youFirst: "FIRST! {rival} LOSES A HEART",
    rivalFirst: "{rival} GOT IT FIRST",
    /** Matching pairs: the band once a shared board ends; the taker's pairs come first. */
    boardWon: "YOU TAKE THE BOARD {mine}–{theirs}",
    boardLost: "{rival} TAKES THE BOARD {theirs}–{mine}",
    boardDraw: "DRAW {mine}–{theirs}",
    boardTimeDraw: "TIME UP · DRAW {mine}–{theirs}",
    /** A wrong pair holds this player off the shared board for a moment; the pips show how long. */
    wrongPair: "WRONG",
    lockoutAria: "Back in a moment",
    /** The pair counts in the HUD. */
    pairsAria: "{who}: {n} pairs",
    /** After a claimed tile's text, for screen readers. */
    yourPair: ", your pair",
    rivalPair: ", {rival}'s pair",
    lockedOut: "WRONG · YOU ARE OUT THIS ROUND",
    bothSlow: "TOO SLOW, BOTH OF YOU · IT WAS",
    bothWrong: "WRONG, BOTH OF YOU · IT WAS",
    youWin: "YOU WIN!",
    youLose: "YOU LOSE",
    heartsLeft: "{n} HEARTS LEFT",
    oneHeartLeft: "1 HEART LEFT",
    rivalWins: "{rival} WINS",
    roundsWon: "ROUNDS WON",
    backToMenu: "BACK TO MENU",
    /** Game over's answer bar. {rival} is the other player's name. */
    rematch: "REMATCH",
    rematchNote: "Same room, fresh hearts.",
    rematchNoteRace: "Same room, a new text.",
    /** The room's settings: CHANGE opens the dialog (PLAYER 1 only); NEXT heads the line at game over. */
    change: "CHANGE",
    changeAria: "Change the room's game, difficulty and direction",
    settingsTitle: "ROOM SETTINGS",
    done: "DONE",
    next: "NEXT",
    /** Over REMATCH for PLAYER 2 after PLAYER 1 ({rival}) changed the settings at game over. */
    changedGame: "{rival} CHANGED THE GAME",
    changedSettings: "{rival} CHANGED THE SETTINGS",
    rivalWantsRematch: "{rival} WANTS A REMATCH",
    waitingForRival: "WAITING FOR {rival}…",
    rivalLeft: "RIVAL LEFT",
    /** Game over's tag when the other player left before the match was won. */
    rivalLeftTag: "RIVAL LEFT",
    /** Shown to a player who comes back after leaving or dropping out. */
    youLeft: "You left this room",
    youLeftBody:
      "Leaving before a match is won loses it. Make a new room to play again.",
  },
  wordbook: {
    title: "WORDBOOK",
    pageTitle: "Wordbook",
    /** Accessible name of the icon-only link on a phone. */
    linkAria: "Wordbook",
    /** The account menu's Wordbook row, which shows the missed count as a bare number. */
    missedRowAria: "Wordbook: {n} missed words",
    missedRowAriaOne: "Wordbook: 1 missed word",
    gameOverLink: "OPEN WORDBOOK",
    tabsLabel: "Wordbook",
    missed: "MISSED",
    best: "BEST",
    order: "ORDER",
    newest: "NEWEST",
    oldest: "OLDEST",
    mostMissed: "MOST MISSED",
    slowest: "SLOWEST",
    /** The ORDER choice for most too-slow rounds first; the row's count follows it. */
    tooSlowOrder: "TOO SLOW",
    tooSlowCount: "{n} TOO SLOW",
    /** Under a SLOWEST row's average answer time. */
    averageShort: "AVERAGE",
    /** The search box and the Game, Difficulty, When and Run filters; each group has a visible label. */
    search: "Search words",
    gameFilter: "Game",
    difficultyFilter: "Difficulty",
    whenFilter: "When",
    runFilter: "Run",
    /** The Run filter's choices: any item, or at least 2 or 3 misses in a row. */
    runAny: "ANY",
    run2: "2+",
    run3: "3+",
    /** The When filter's choices after ALL; they also name the window for screen readers. */
    when7: "7 DAYS",
    when30: "30 DAYS",
    /** The phone's button that opens the order and filters dialog; the count of filters on follows it. */
    filterButton: "FILTER",
    /** FILTER's name for screen readers while filters are on. */
    filterOn: "FILTER: {n} on",
    filtersTitle: "ORDER AND FILTERS",
    /** The side column (or the phone's dialog) holding the search, ORDER and filters. */
    toolsLabel: "Search, order and filters",
    filterAll: "ALL",
    /** The tab count while filtered: how many match, of how many in all. */
    filteredCount: "{n}/{total}",
    noMatchesTitle: "NO MATCHES",
    noMatchesBody: "No word fits these filters.",
    clearFilters: "CLEAR FILTERS",
    /** The icon button that downloads a Wordbook tab as an Anki deck (.apkg): its name and tooltip. */
    ankiExport: "Export to Anki",
    /** The export button's name while the deck is being made. */
    ankiExporting: "Exporting to Anki…",
    /** The disabled export button's name while the filters match no items on the tab. */
    ankiExportNone: "Export to Anki: no words match the filters",
    ankiExportError:
      "Couldn't make the Anki deck. Check your connection and try again.",
    /** Inside the exported deck: the cloze note type's name, and the deck's description in Anki. */
    ankiClozeType: "{game} Cloze",
    ankiDeckDesc: {
      missed: "Missed words from {game}, exported {date}.",
      best: "Best words from {game}, exported {date}.",
    },
    bestIntro:
      "Your most accurate words, once you have answered them {n} times or more.",
    misses: "{n} MISSES",
    oneMiss: "1 MISS",
    lastWhen: "LAST {when}",
    percent: "{n}%",
    rightOf: "{right} OF {total} RIGHT",
    byPrompt: "BY PROMPT",
    promptKinds: {
      toTarget: "Type it in {language}",
      toBase: "Type it in {language}",
      gap: "Gap sentences",
      matchToTarget: "Pair with {language}",
      matchToBase: "Pair with {language}",
      typing: "Typing race",
    } satisfies Record<PromptKind, string>,
    meterAria: "{n}% right",
    rightInARow: "RIGHT IN A ROW",
    /** An opened row's run: its longest misses in a row in one prompt kind of the chosen game. */
    missedInARow: "MISSED IN A ROW",
    tooSlow: "TOO SLOW",
    averageAnswer: "AVERAGE ANSWER",
    firstSeen: "FIRST SEEN",
    seconds: "{n}s",
    none: "-",
    wrongAnswers: "YOUR WRONG ANSWERS",
    times: "×{n}",
    timesAria: "{n} times",
    loading: "LOADING…",
    loadFailed: "The wordbook didn't load.",
    retry: "TRY AGAIN",
    guestTitle: "KEEP A WORDBOOK",
    guestBody:
      "Sign in and every word you answer goes in your Wordbook: the ones you keep missing, and the ones you know best. You can still play as a guest.",
    emptyTitle: "NO WORDS YET",
    emptyBody:
      "Play a duel and the words you answer show up here: the ones to practise, and the ones you know best.",
    play: "PLAY",
    noMissesTitle: "NO MISSES",
    noMissesBody:
      "Every word you've answered, you got right. Your strongest ones are under BEST.",
    noBestTitle: "NOTHING YET",
    noBestBody:
      "Answer a word {n} times and your most accurate ones show up here.",
    /** The page row under MISSED and BEST: arrow buttons and the page, named by aria labels only. */
    previous: "<",
    next: ">",
    previousPage: "Previous page",
    nextPage: "Next page",
    pageNumber: "{page} / {count}",
    pageAria: "Page {page} of {count}",
  },
  /** The public language page (`/learn/korean`). Counts and samples come from the pack. */
  learn: {
    /** The logo link to `/`; starts with the visible name (WCAG 2.5.3). */
    logoAria: "{game} home",
    free: "FREE · NO SIGN-UP",
    /** Above the language's own name; {language} and {base} are English names. */
    eyebrow: "LEARN {language} · FROM {base}",
    /** {counts} is a list of the parts below that the pack has. */
    lead: "Duel a pixel rival with {counts}. Every right answer breaks one of its hearts.",
    words: "{n} {language} words",
    sentences: "{n} sentences",
    grammar: "{n} grammar points",
    play: "PLAY",
    games: "{n} GAMES",
    /** One line per minigame card, under its name. */
    gameLines: {
      "word-strike": "Type the translation",
      "gap-guard": "Pick the missing piece",
      "multiple-choice": "One of four is right",
      "matching-pairs": "Pair words and meanings",
      "sentence-building": "Put the words in order",
    },
    /** The Matching Pairs sample's tiles, as a screen reader hears them. */
    pairsLabel: "Word and meaning tiles",
    wordsHeading: "WORDS BY DIFFICULTY",
    /** A difficulty's count, as a screen reader hears it. */
    wordsCount: "{n} words",
    grammarHeading: "{n} GRAMMAR POINTS, SUCH AS",
    otherLanguages: "Other languages",
  },
  /** The Privacy Policy and Terms of Service: their titles and the links to them. Their prose sits in their pages. */
  legal: {
    privacyTitle: "Privacy Policy",
    termsTitle: "Terms of Service",
    /** The quiet links under the hub cards and the language step. */
    linksLabel: "Legal",
    privacyLink: "Privacy",
    termsLink: "Terms",
    creditsLink: "Credits",
    creditsTitle: "Credits",
    /** The one line at the top of the Credits page; {game} is GAME_NAME. */
    creditsThanks:
      "{game} is built on the work of the people and projects below. Thank you.",
    creditsPacks: "LANGUAGE PACKS",
    creditsLibraries: "LIBRARIES",
    creditsFonts: "FONTS",
    /** A pack source on the Credits page; <link> links to it. */
    creditSource: "{author}, <link>{name}</link> ({licence})",
    /** A library or font on the Credits page; <link> links to it, when it has a page. */
    creditItem: "<link>{name}</link> ({licence})",
    /** The sign-in dialog's consent line; <terms> and <privacy> are links. */
    consent:
      "By signing in you agree to the <terms>Terms</terms> and <privacy>Privacy Policy</privacy>.",
    lastUpdated: "Last updated: {date}",
  },
  /**
   * What search engines and link previews show: page titles, meta
   * descriptions and the share card. `{game}` is GAME_NAME, `{languages}`
   * every pack's target language from the registry. Never shown on a screen.
   */
  seo: {
    homeTitle: "{game} · Vocabulary duels in {languages}",
    homeDescription:
      "{game} is a free pixel-art duel for vocabulary practice in {languages}. Right answers break the rival's hearts. No sign-up needed.",
    playDescription:
      "Duel the CPU rival in {wordStrike} (type the translation) or {gapGuard} (pick the missing piece), at {difficulties} difficulty levels.",
    versusDescription:
      "Race a friend in a private room: share a {n}-letter room code and duel live. Free, no sign-up needed.",
    privacyDescription:
      "What {game} keeps about you, why, who processes it, and how to delete your account and its data.",
    learnTitle: "Learn {language} vocabulary with arcade word games",
    learnDescription:
      "Practise {language} vocabulary free in {game}: duel a pixel rival in arcade word games at {difficulties} difficulty levels. No sign-up needed.",
    creditsDescription:
      "Thanks and licences for the word lists, libraries and fonts {game} is built from.",
    termsDescription:
      "The rules for playing {game}: accounts, fair play in Versus, and what the free service promises.",
    /** The share card's line under the name. */
    tagline: "Vocabulary duels in {languages}",
    cardAlt: "{game}: vocabulary duels in {languages}",
  },
} as const;

/** Literal text widened to `string`, keeping the shape: objects, tuples and keys. */
type Widen<T> = T extends string
  ? string
  : { readonly [K in keyof T]: Widen<T[K]> };

/** One interface language's messages: the English set's shape, with any wording. */
export type InterfaceText = Widen<typeof en>;
