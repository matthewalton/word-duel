# Fluency Arcade

Fluency Arcade (`GAME_NAME` in `src/config/game.ts`; the repo and code keep the old name, Word Duel) is a pixel-art vocabulary game in which the player fights a rival by answering prompts in a language they are learning.

## The duel

**Duel**:
One game from START to game over, made of rounds against a single rival.
_Avoid_: Match, session

**Ready screen**:
The duel board before the first round: hearts and score are shown, the prompt is hidden, and a START button sits in the middle. Shown when a duel is opened from the Single player area; play again after game over skips it.
_Avoid_: Lobby, start screen

**Countdown**:
The 3, 2, 1, GO! after START and before the first round. It runs once per duel, not after a stage clear.

**Rival**:
The opponent whose hearts the player breaks. In solo play the rival is the CPU, and its hearts are drawn as stage progress rather than as hearts; in versus it is the other player, whose hearts are drawn as hearts; in a **bot game** it is the **bot**.
_Avoid_: Enemy, opponent, mascot

**Stik**:
The joystick character (a red ball head with a visor face on a teal base). In solo games Stik stands on the board's top edge beside the sound button: idling during a round, cheering when the rival's heart breaks and wincing when the player's does. At game over Stik leaves the ledge for the coach row. Elsewhere Stik is the stats coach, and appears only where it coaches (see Coach) and above the message on error pages. Never the rival.
_Avoid_: Mascot, avatar

**Coach**:
Stik's speech bubble holding one tip worked out from the player's stats (on the hub, for example "You've missed 이기다 4 times this week."; at game over and on the daily result, one tip about the game just played, such as "이기다 tripped you up again.") and at most one button into what the tip suggests. It loads like a chat message: dots, the bubble opens, the tip types in, then the button.
_Avoid_: Hint, advice, mascot message

**Heart**:
One unit of life in a heart row. A right answer breaks one of the rival's hearts; a wrong answer or timeout breaks one of the player's.
_Avoid_: Life, HP

**Stage progress**:
How many right answers are left before the next stage, drawn in solo play as a thin bar of chunks under the header. Each chunk is one of the CPU rival's hearts.
_Avoid_: Level bar, XP

**Round**:
One prompt and its outcome.
_Avoid_: Question, turn

**Outcome**:
The result of a round, expressed as whose heart broke and why (correct, wrong or timeout).

**Fuse**:
The time limit on a round, shown as a shrinking bar. Each minigame has its own, fitted to how long its rounds take to answer (Sentence building's is the longest, Multiple choice's the shortest): a solo duel starts at its game's fuse and loses a second each stage down to the game's floor; a Gauntlet round takes its game's fuse for the ladder's step (Easy, Normal, Difficult), still shortening slowly through Difficult down to the same floor; versus keeps one fuse for every game (ADR 0012). The values are one table, `FUSE` in `src/config/game.ts`. A code term only: interface text never says "fuse", it says time.
_Avoid_: Timer, countdown (the countdown is the 3, 2, 1 before the first round)

**Stage**:
A level of the duel. Clearing all of the rival's hearts advances the stage and shortens the fuse.
_Avoid_: Level, wave

**Combo**:
The number of right answers in a row; it multiplies points up to a cap.

**Difficulty**:
Easy, Normal or Hard, picked in the Single player area (in the side column on a desktop, in the settings dialog on a phone or tablet; ↑ ↓ change it too); one setting shared by every minigame, remembered in this browser, and also picked in the Versus area and the room settings dialog, which change the same setting. It decides which tiers the duel draws items from: Easy tier 1, Normal tiers 1–2, Hard every tier. A gap sentence counts as the tier of the item it tests. It does not change the fuse.
_Avoid_: Level (a stage is a level of the duel), mode
_Avoid_: Streak

**Sound effects**:
The duel's short chiptune sounds (the countdown beeps, a right answer, a heart breaking, the last ticks of the fuse, a stage clear, a comeback, winning or losing, and in versus the rival joining and the rival striking first), synthesised in code when they play. On by default, switched by the sound button and remembered in this browser. No music. The shared controls' quieter UI sounds are a separate term.
_Avoid_: SFX, audio, music

**UI sounds**:
The click, toggle, open and close sounds of the shared controls: a button press or menu pick clicks, switching a toggle group or tab toggles, and a dialog opening or closing plays open or close. Shorter and quieter than every sound effect; switched by the sound button.
_Avoid_: SFX, button sounds

**Sound button**:
The speaker button that turns sound effects and UI sounds on or off: first in the top bar's corner, and at the end of the duel's and the versus room's bar beside BACK.
_Avoid_: Mute button, volume

**Best score**:
The highest score reached, kept per language pack and per minigame. Only an account has one; a guest has no best score, even for the page.
_Avoid_: High score

## Versus

**Versus**:
Two players racing each other on the same Word Strike, Gap Guard, Multiple choice, Sentence building, Matching pairs, Typing race or Listening prompts in a private room. The first right answer (or pick) the server receives breaks the other player's heart; a wrong one locks that player out of the round, and if nobody is right in time no heart breaks. Matching pairs is raced on one shared board instead, and Typing race as one 60-second race (see **Room**). The last player with hearts wins; a Typing race match goes to more words right, and a tie is a **draw**, which the versus record counts as neither won nor lost. Guests and accounts both play; only an account keeps a versus record, and its rounds count in its word history as solo's do (ADR 0008, ADR 0012).
_Avoid_: Multiplayer, PvP, online mode

**Room**:
Where one versus duel is played: two seats, PLAYER 1 who made it and PLAYER 2 who joined, with the maker's language pack, minigame, difficulty and (for Word Strike) direction, or (for Typing race) text, WORDS or SENTENCES. A Multiple choice room picks each round's way round itself, the same for both players. A Sentence building room gives both players the same tiles in the same place. A Matching pairs room deals one **board** a round, the same tiles in the same places for both, and both race on that one shared board under its one fuse: a right pair is **claimed** by whoever's pair the server receives first, and its two tiles take a muted shade of that player's colour (the rival's with a dashed border) and are blocked for both; a wrong pair shakes and locks that player off the board for 2 seconds, with no heart broken. The board ends as soon as a player has 4 of its 6 pairs, when all 6 are claimed, or when its fuse runs out; the player with more pairs takes it and the other loses a heart, and equal pairs is a draw that breaks no heart. A Typing race room plays one race per match, with no hearts: the server deals one text, the same for both, starts both clocks together after the countdown and ends the race at 0:00. Each player's finished words go to the server, which judges every one against the dealt text with solo's exact rule and tells both players; each sees the rival's words right, a progress lane and a mark in the text where the rival has reached, moving word by word. A Listening room gives each round a fixed lead for the word to be said before its fuse runs. A RANDOM room has ticked games (at least two) instead of one minigame, and draws a new game from those that can deal for each match: the first when the room is made, the next as soon as a match ends, never the one just played. PLAYER 1 may CHANGE the minigame, difficulty, direction and text in the room settings dialog until PLAYER 2 joins, and again at game over while both players are in; each change deals the room's draw again. The language pack never changes. A room nobody joins expires after 30 minutes. Each account seat's rounds count in its word history, written by the server as each round's answers land: right or wrong for its own answer, too slow when nobody took the round and it never answered, nothing when the rival took it first; on a board each pair it made, on a race each piece of text it finished. A guest seat keeps nothing.
_Avoid_: Lobby, match, game

**Rematch**:
The next versus duel in the same room, with the room's settings as the NEXT line at game over shows them, started from REMATCH once both players have pressed it (a settings change cancels both presses): fresh hearts, a fresh shuffle and the countdown again. In a RANDOM room it plays the game drawn when the last match ended, which the NEXT line shows. A room closes when both players have left it, or 10 minutes after its last duel ended.
_Avoid_: Play again (that is solo), replay

**Leaving**:
A player leaves a room by pressing BACK, or by being gone (tab closed, connection lost) for 15 seconds. Leaving before a versus duel is won loses it: the other player sees "Rival left: you win". A player who has left can't come back to the room.
_Avoid_: Quitting, forfeiting, disconnecting

**Bot**:
A rival with a name, a pixel face and a personality that a player can play versus against without a second person: PIP (Easy), DASH (Normal), SAGE (Hard) and BLITZ (Expert). A bot's level is also the difficulty its games deal from, so the player picks a bot instead of a difficulty. Its face shows one of four expressions (idle or thinking, pleased, annoyed, out). Bots are tuned in one table (`BOTS` in `src/config/game.ts`): when in the round's fuse each answers, how often it is right, and how many pretend guesses it makes; in Matching pairs, the seconds between its pairs and how often one is wrong; in Typing race, its words per minute and how often a word is mistyped. Stik is never a bot.
_Avoid_: CPU (that is solo's rival), AI, computer player

**Bot game**:
A versus-style match against a **bot**, set up from the Versus area's BOT mode and played at `/versus/bot`: versus rules (3 hearts each, the versus fuse, the first right answer breaks the other side's heart, a wrong answer puts that side out of the round, no heart breaks if nobody is right in time) and the versus duel screen and game over, with PLAY AGAIN and BACK. While a round runs the bot's bubble shows typing dots; in Word Strike it also types **pretend guesses** (wrong words of the round's tier, held a moment then erased, never counted). A right answer shows how long it took ("DASH GOT IT IN 1.8s"); a wrong one shows in its bubble with a red X and MISSED by its name. Matching pairs plays a room's shared board: the bot claims a right pair every few seconds (its two tiles take the rival's muted colour with a dashed border and are blocked for the player), and a wrong pair shows only an X in its bubble, never which tiles, and keeps it off the board for 2 seconds, with typing dots between its moves. Typing race plays a room's race, always on WORDS: one 60-second race on one text, more words right wins and a tie is a **draw**; the bot's words go through the text at its pace, with its mark in the text and its progress lane, and a mistyped word shows in its bubble with a red X and doesn't count. It runs entirely in the browser and keeps nothing: no server, no versus record, no word history (ADR 0021). Every versus game can be played against a bot.
_Avoid_: CPU game, practice versus, offline versus

**Versus record**:
An account's versus duels, read from the account menu's VERSUS RECORD: played, won, lost (and win rate from 5 played), head-to-head against each rival account, and the 10 most recent. A rival who leaves loses; duels against guests count in the totals only. Only duels won after it shipped are in it. Interface text says "match" here, as in "Recent matches".
_Avoid_: Stats, versus history, ladder

**Open room**:
A room made by FIND OPPONENT, waiting for a stranger learning the same language pack: PLAYER 1 waits with FINDING AN OPPONENT… and CANCEL instead of the room code, and can't CHANGE its settings. The next player to press FIND OPPONENT in that pack takes PLAYER 2 (one with the same game and difficulty first, oldest first), and from then on it is an ordinary room whose code is never shown. Two players who each made an open room are put in the older one within about 10 seconds. An open room nobody joins expires as any room does, with "Nobody turned up" and SEARCH AGAIN.
_Avoid_: Lobby, queue

**Room code**:
The four letters that name a room, from consonants that can't be misread (no I, O, L, Y or vowels, so they never spell a word). Typed into the Versus area, or opened as the link `/versus/<code>`.
_Avoid_: Room ID, PIN, invite code

## Content

**Language pack**:
A self-contained set of data for one target language learned from one base language: words, gap sentences, fonts, feedback phrases and matching settings.
_Avoid_: Language, course, deck

**Language step**:
The screen for choosing a language: WHAT ARE YOU LEARNING?, one tile per language pack and CONTINUE, which remembers the language on this device and opens the hub. It is the first screen at `/` until a language is chosen, and the only place to choose another one: the hub's logo links to it (`/language`, with `< BACK` to the hub). There is no language chip in the top bar.
_Avoid_: Onboarding, language picker, language chip, language switcher

**Target language**:
The language being learned.
_Avoid_: Foreign language, L2

**Base language**:
The language the player already knows, used for translations and answers in the reverse direction.
_Avoid_: Native language, L1

**Interface language**:
The language the game's own text (buttons, titles, the coach, dates) is shown in: the chosen language pack's base language, so the language step is the only choice. English before a language is chosen and on pages outside a pack (privacy, terms, credits, `/learn`, error pages). A pack is listed on the language step only once its base language has interface text. In code it is next-intl's **locale**, read from the chosen pack (ADR 0001); say interface language everywhere else.
_Avoid_: UI language, app language

**Direction**:
Which way a Word Strike round is translated: base → target or target → base.

**Item**:
One thing the player learns in a language pack: a word, or a grammar point such as the object particle 을/를. Word history is kept per item, whichever minigame asked it.
_Avoid_: Card, entry, vocab

**Reading**:
How a word written in characters learners may not read yet is pronounced: the kana under a Japanese word's kanji (食べる, たべる), the pinyin under a Chinese word (猫, māo). Shown in small text under the word wherever it appears. A reading in the script learners type (kana) is accepted as an answer like the written form; pinyin isn't, since Chinese is typed as characters. Words already written in that script have none.
_Avoid_: Furigana, romanisation, pronunciation

**Tier**:
How hard an item is, from 1 (easiest) to 3, set in the language pack: a word's comes from its grade or frequency band in the source list, a grammar point's is set by hand in the order a course teaches it. A right answer is worth more points the higher its item's tier.
_Avoid_: Grade (that is the source list's word for it), level

**Prompt**:
One way of asking about an item, which the player must answer: a word to translate or a gap sentence. Each prompt tests exactly one item.
_Avoid_: Card, question

**Prompt kind**:
How a prompt asks about its item: translate to the target language, translate to the base language, fill a gap, pair it on a board (Matching pairs), or type it as shown (Typing race's `typing` kind, kept apart so copying shown text never counts as a recall miss in another game's stats). An item's stats are kept separately for each prompt kind.
_Avoid_: Mode (that word is avoided for minigames), skill

**Accepted answer**:
Any answer that counts as right for a prompt. Matching is strictly right or wrong.
_Avoid_: Correct answer (when more than one form is valid)

**Feedback band**:
The strip shown over the bottom of the prompt after an outcome: one short label and one target-language word (the feedback phrase or the answer).
_Avoid_: Toast, message bar

**Stage band**:
The feedback band shown instead of CORRECT on the right answer that clears a stage: STAGE and the new stage number, with the pack's stage-clear phrase.

**Comeback**:
A right answer, by an account, to an item whose last outcome in this prompt kind was a miss before the duel began. It shows the comeback band in place of CORRECT (the stage band still wins), sparks burst off the prompt and the breaking stage chunk glints. Each item makes one comeback per duel; guests never see one.
_Avoid_: Redemption, revenge, fixed

**Missed item**:
An item whose last outcome in a prompt kind, for an account, was a miss (wrong or too slow). Comebacks use it, and every duel's draw order works missed items in early, about one round in three, until they have all been dealt (ADR 0010).
_Avoid_: Weak word, mistake

**Comeback band**:
The feedback band shown on a comeback: COMEBACK and the pack's comeback phrase.

**Practice duel**:
A duel, for an account, that asks only its missed items for one prompt kind, any tier, started from PRACTISE MISSED WORDS in the Wordbook. Its rounds go into word history, but it never keeps a best score; the HUD and game over show PRACTICE instead. A prompt kind needs at least 5 missed items (ADR 0010).
_Avoid_: Training, review mode, missed mode

**Daily challenge**:
A duel, for an account, over a fixed set of 10 Word Strike items per language pack (Normal tiers, target to base), the same for every player on a UTC day and in the same order. It counts as done once all 10 have been asked, win or lose; losing all hearts early ends it as not done and it can be tried again. Its rounds go into word history, but it never keeps a best score; the HUD and game over show DAILY. Started from the DAILY card on the hub; guests see the card with a sign-in prompt.
_Avoid_: Daily duel, daily quiz

**Streak**:
The run of consecutive UTC days an account has completed the daily challenge in one language pack, kept per pack in the `daily_streak` table. Completing the day after the last one adds 1, a missed day starts again at 1, and a second completion the same day changes nothing.
_Avoid_: Daily count

**Review list**:
The rounds the player lost in a duel, each with its accepted answer and what they gave (or "too slow"), shown at game over as one list on the board, under the score and START (versus has its own game over and no list). Kept in memory for the duel only.
_Avoid_: Missed-words list, mistakes

**Feedback phrase**:
A short target-language exclamation shown by effects, so feedback also teaches.

## Minigames

**Minigame**:
A way of producing rounds and taking answers that shares the duel's hearts, scoring and effects.
_Avoid_: Mode, game type

**Word Strike**:
The minigame in which the player types the translation of a word.

**Hub**:
The home screen at `/` once a language is chosen: the top bar over link cards (SINGLE PLAYER and VERSUS, one per area, then STUDY, which opens the Wordbook), each with its icon, name and one short line. The hub starts no duel itself; V opens the Versus area.
_Avoid_: Title screen, menu, home page

**Area**:
One of the two screens the hub's cards open, Single player and Versus, each with its own screen headed by BACK (`< BACK`, on a phone just `<`), which goes to the hub as Escape does, and a title strip in its colour beside it (on a phone, on its own row under the top bar).
_Avoid_: Mode, section, tab

**Single player area**:
The area screen at `/play` where the player chooses a minigame, its direction and difficulty, and plays against the CPU rival.
_Avoid_: Title screen, solo menu

**Versus area**:
The area screen at `/versus`: the game grid (a card per versus minigame, then RANDOM; picking RANDOM shows a tick box on each game card for the games it draws from) and beside it the settings panel (the Single player area's difficulty switch and, for Word Strike, its direction switch, on the same remembered settings, then FIND OPPONENT over CREATE ROOM); under the panel, JOIN by room code and the versus record: for an account, the record in short with FULL RECORD; for a guest, a line and SIGN IN. A PLAYER | BOT switch sits on top of the panel (remembered in this browser, PLAYER first): BOT turns the panel teal, swaps the difficulty switch for the row of **bots** with the picked one's personality, hides JOIN and the record, and has one PLAY that starts a **bot game**. The room settings dialog shows the same grid and panel, with DONE. Side by side on a tablet in landscape and a desktop, one column on a phone and a tablet in portrait.
_Avoid_: Versus panel, versus dialog, lobby

**Study card**:
The hub's STUDY card ("Your Wordbook"): it opens the Wordbook directly. The Study area that once sat between them is gone (#434); `/study` permanently redirects to the Wordbook.
_Avoid_: Study area, Study page, review area

**Top bar**:
The row on top of the hub, the area screens and the Wordbook: the brand, or BACK and an area's (or the Wordbook's) title strip, on the left; the sound button and the account corner on the right. The account corner is SIGN IN or the account chip with the name; on a phone it is one square button, a person icon for a guest or the account's initial.

**Active card**:
The minigame card in the Single player area that Enter or PLAY will start: its preview, name, description and PLAY, nothing else. On a desktop it is the one chosen in the side column and fills the rest of the screen; on a phone or tablet it is the middle card of a carousel, with the other minigames peeking dark at its sides, their names written down the edge. ← →, the number keys, a swipe or a tap on a peeking card choose another.
_Avoid_: Selected mode

**Swipe**:
A horizontal touch drag on the minigame carousel in the Single player area; swipe left for the next card, right for the previous, like ← →. It stops at the first and last card. Touch only: on touch there are no < > buttons, which show beside the dots only with a mouse.

**Preview**:
A static picture of one round of a minigame, built from the language pack, shown on its card (not on a phone).

**How-to panel**:
The illustrated steps and the rules for one minigame, under HOW TO PLAY: in the side column on a desktop, in the settings dialog on a phone or tablet.
_Avoid_: Help, tutorial

**Settings dialog**:
On a phone or tablet, the dialog the SETTINGS button opens: titled with the active card's minigame, it holds the difficulty switch, the direction switch (Word Strike only) and the how-to panel, and no PLAY. The SETTINGS button sits above the carousel, as wide as a card, and shows the current difficulty. A desktop shows the same settings in the side column instead.
_Avoid_: Options, settings page, menu

**Gap Guard**:
The minigame in which the player picks the missing piece of a target-language sentence from three options.

**Multiple choice**:
The minigame in which the player is shown a word (or its meaning) and picks the right answer from four options, by tap or the keys 1 to 4. Which way round it asks is random per round, so it has no direction switch; the wrong options are other words of the pack, nearest tier first, never another accepted answer of the same item or a second option with the same meaning. Rounds count in word history under the existing prompt kinds (to target, to base). In a versus room both players get the same way round and the same four options in the same order, fixed by the server.

**Listening**:
The minigame in which the browser speaks a target-language word (its own built-in speech: the best female or the best male voice the pack names for its target language, at random per word, and never a novelty voice when another speaks it) and the player picks its meaning from four options, dealt as Multiple choice deals them, by tap or the keys 1 to 4. The word is not written until the round is over, when the outcome shows it (and its meaning after a miss). REPLAY (or Space) says it again as often as the player likes; the fuse waits, drawn outlined, until the word has been said once. No direction switch: always hear the target word, pick the base meaning. Rounds count in word history under the to-base prompt kind. Its card is last in the Single player area and appears only once the browser's voices are known and one speaks the language; with none it never appears. Also played in versus, where both browsers say the word as the round's prompt shows and the fuse waits a fixed lead instead of each browser's own saying (ADR 0012). No practice duel or daily challenge yet.

**Sentence building**:
The minigame in which the player is shown a sentence in their own language and taps the shuffled words of its translation (**tiles**) into order to build the sentence on the board, then presses CHECK (Enter too). A placed tile leaves a dashed space where it was, and nothing on the board moves as the sentence is built. It reuses each pack's gap sentences of 3 to 8 words: the gap filled with its answer, split on spaces, or into the gap's hand-split **tiles** for a sentence written without spaces. Tiles show bare words so none gives itself away as the first or last: the sentence's opening and final punctuation (¿ ¡ . ? !) sit fixed on the board, and the first word's tile is lower-case unless its gap has `keepCapital` (a sentence starting with a name); the board capitalises whichever word is placed first. Punctuation inside the sentence stays on its word. Any order whose board sentence reads as the sentence or one of its listed orders is right, so identical words are interchangeable; a wrong order is a miss that shows the correct sentence. Tapping a placed tile returns it; by keyboard, Enter or Space places a tile, 1 to 9 place the word bank's tiles by position, and Backspace takes the last back. No direction switch (the base language is always the prompt); difficulty picks the tiers of the item each sentence tests. Rounds count in word history as gap prompts, under the item the sentence tests, so a missed sentence also feeds Gap Guard's practice. Also played in versus, where both players get the same tiles in the same order, the first right CHECK the server receives wins the round, and a wrong CHECK puts that player out of it with their tiles frozen.

**Tile**:
One word of a Sentence building sentence, tapped into order on the board. A gap sentence is split into tiles on its spaces, or, for a sentence written without spaces, by the `tiles` its gap lists, split by hand (`["私", "は", "学生", "です。"]`); those tiles join without spaces on the board. `pnpm check:packs` checks that a gap's tiles join to its filled sentence and that each of its orders is made of the same tiles. Matching pairs' words and meanings are tiles on its board too.
_Avoid_: Chip, block

**Typing race**:
The minigame in which the player types target-language text shown ahead of the caret, as fast and accurately as they can, against one 60-second clock (the same at every difficulty), in the duel frame with no hearts, stages or rival. Before START a WORDS / SENTENCES switch, remembered in this browser, picks the text: a stream of pack words (each word item's target form) or the pack's gap sentences with the gap filled in, from the difficulty's tiers, shuffled with missed items worked in early. Space or Enter finishes the current word, even with mistakes; Backspace works within it. A word is right only when it matches the shown word exactly, accents, capitals and punctuation included; a syllable the keyboard is still composing is shown but not judged. The score is the **WPM**: whole words typed right per minute (not characters / 5, so every pack scores alike); accuracy is words right of words finished. Game over shows TIME'S UP, the WPM, accuracy, words typed, an account's best, Stik's tip and the mistyped words to review. Rounds count in word history under the `typing` prompt kind: a word, or a whole sentence under the item it tests. Its card sits before Listening in the Single player area; no direction switch, practice duel, Gauntlet or daily challenge.

**WPM**:
Typing race's score: words typed right in the run's minute.

**Matching pairs**:
The minigame in which the player pairs words with their meanings on a **board** of 12 mixed, all white tiles: 6 pack words and their 6 meanings, tapped in either order. No two words on a board are the same answer (answer matching accepts a meaning or target form of one for the other), so every tile has exactly one partner; a word left off for that leads the next board. The whole board has one **fuse**, running edge to edge along its top from when the board is dealt; it does not refill when a pair locks in. A right pair leaves the board and scores; a wrong pair breaks one of the player's **hearts** and the miss is kept for the word tile of the pair made. Each pair is scored as it is made and animates on its own: only its two tiles wait, and every other tile can be picked straight away. A cleared board is one **stage** (STAGE band, next board); when the fuse runs out the board ends as TIME UP, a heart breaks, the miss is kept for the board's first pair still on it, and the next board is dealt. There are no rival hearts and no stage bar. The words are always in the base language and their meanings in the target language, so there is no **direction switch** (#323). In versus a board is one round, raced by both players on one shared board (see **Room**).

## Accounts

**Guest**:
A player who has not signed in. Guests can play everything, but nothing they do is kept after the page closes.
_Avoid_: Anonymous user, logged-out user

**Account**:
A signed-in player's record, reached through one or more OAuth providers; more providers are linked from the account menu. Progress kept in an account follows the player across devices.
_Avoid_: Profile, user (in interface text)

**Username**:
The name an account goes by on the leaderboards: 3 to 16 Latin letters, digits, spaces, `-` and `_`, unique ignoring case. Every account gets one at first, made from its sign-in name's first word and 4 digits (`Matt4821`), and changes it from the account menu's USERNAME row. Guests have none.
_Avoid_: Display name, nickname, leaderboard name

**Leaderboard**:
The Gauntlet best runs in one language pack and mode (NORMAL or ULTRA), opened from the hub's LEADERBOARD card: two boards, THIS WEEK (runs since Monday 00:00 UTC) and ALL TIME, each the top 10 by rounds survived (one best run per account, ties sharing a rank and ordered by who reached it first) and the viewer's own row pinned under it. Guests see the boards but have no row.
_Avoid_: Ranking, high scores, scoreboard

**Word history**:
An account's record of every round it played (solo, daily, practice, Gauntlet and versus), kept as the round log and item stats. Each recorded game has a mode: solo, versus or bot.
_Avoid_: Mistakes, missed words

**Round log**:
Every round an account played, in order: the item and prompt, the outcome, what the player gave and how long they took.
_Avoid_: Answer history, events

**Item stats**:
An account's running totals for one item and prompt kind: right, wrong and too slow, right answers in a row, and when it was last seen and last missed.
_Avoid_: Word score, mastery

**Run**:
An item's misses in a row in one prompt kind: its most recent outcomes that were a miss (wrong or too slow), ending at its latest answer, counted from the round log. A right answer resets it to 0. Kept per item and prompt kind, as item stats are; the Wordbook's Run filter and opened rows read it.
_Avoid_: Streak (that is the daily challenge's days in a row), losing streak

**Wordbook**:
The page where an account reads its word history one item at a time, in two tabs: MISSED (ORDER: NEWEST, OLDEST, MOST MISSED, SLOWEST by average answer time, or TOO SLOW by most too-slow rounds; ties fall back to the item id) and BEST (most accurate, once answered enough times, every such item). Each tab shows 20 items a page, each page loaded from the server, with `<` `2 / 7` `>` under the list; the number on each tab is the full count, not the page's. Switching tab or ORDER goes back to page 1. Each row opens like an accordion to show the item's stats by prompt kind, its **run** (MISSED IN A ROW: the longest of its prompt kinds), right answers in a row, too slow count, average answer time and wrong answers. Reached from the hub's Study card, the account menu and game over; its BACK (and Escape) goes to the hub however it was opened. A guest who opens it is asked to sign in. Above each tab's list sit a **search** box and filters, **Game** (All, Word Strike, Gap Guard) and **Difficulty** (All, then the pack's tiers), plus **When** (ALL, 7 DAYS, 30 DAYS: items last missed since local midnight 7 or 30 days ago) and **Run** (ANY, 2+, 3+: items on a run at least that long) on MISSED only. Search matches the item's target word and any accepted answer or meaning, ignoring case and accents; a row stays when the item has history in the chosen game, sits in the chosen tier and was last missed within the When window and, in the chosen game, has a run at least as long as Run in one prompt kind (runs in different prompt kinds never add up). While any is set the tab's whole list is loaded and filtered in the browser, the tab count reads `12/40` (matches of all), and the matches are paged 20 at a time; no matches shows NO MATCHES with CLEAR FILTERS. The search, filters and ORDER are remembered per language and per tab in this browser (`localStorage`, never on the account, no setting for it): reopening the Wordbook or switching back to a tab or language restores them, and CLEAR FILTERS forgets them. Without usable storage the Wordbook starts fresh each time. Both tabs have EXPORT TO ANKI (which saves the tab's items as an Anki export). It and MISSED's PRACTISE MISSED WORDS follow the filtered list, all matches and not just the loaded page: the export holds only the matches in the chosen ORDER, and the chooser counts and the practice duel's draw use only them. With no filter they use the whole list. No matches disables both buttons, and fewer than 5 matches in every way disables PRACTISE MISSED WORDS, each with an aria label saying why and no hint text.
_Avoid_: Word history page (word history is the data), mistakes, review list (that is game over's list)

**Anki export**:
A ready-made Anki deck (`.apkg`) of every item on the Wordbook's MISSED or BEST tab (all its pages, not just the page on screen; only the matches while the Wordbook is filtered), in the tab's current order, that opens straight into Anki (double-click, or File › Import) as the deck `<game name>::<target language>`. It carries its own two note types: one **item card** per item on `<game name>` (front the target, back every accepted answer or the grammar description) and, for an item missed in Gap Guard (from BEST: any item answered in Gap Guard), one **gap card** per gap sentence testing it on `<game name> Cloze` (the sentence with its blank as a cloze, `{{c1::answer}}`, its translation on the front, and the tested item on the back). Both tabs save into the same deck. Ids are stable: a note's guid comes from the item or prompt id, and the note types and deck have fixed ids, so an item on both tabs is one note and importing a later export updates the same notes and keeps their review history. Built in the browser, for accounts only, with its deck writer loaded on tap (ADR 0015). Known limit: notes imported earlier from #73's text file sit on the player's own Basic note type, and Anki skips an incoming note whose guid matches but whose note type differs, so those stay as they were until the player deletes them and imports again.
_Avoid_: Deck, flashcard export, download

## Development

**E2E test**:
A browser test in `e2e/` that plays the app the way a player does, through the real pages, on a desktop (Chromium) and a phone (WebKit), against a production build and the throwaway test database (ADR 0021). It waits on what the page shows (roles, text, URLs), never on fixed delays. A PR that adds or changes a player-facing flow adds or updates its E2E test.
_Avoid_: Integration test, UI test, Playwright test (the tool, not the kind of test)
