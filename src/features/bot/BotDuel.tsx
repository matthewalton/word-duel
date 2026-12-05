"use client";

import { useTranslations } from "next-intl";

import { type BotId, BOTS } from "@/config/game";
import { versusBand } from "@/features/versus/versusBand";
import type { DuelState } from "@/game/duel";
import { getVersusMinigame } from "@/game/minigames";
import type { RoundVersusMinigameId } from "@/game/minigames/shared/ids";
import { modeName } from "@/i18n/translator";
import type { LanguagePack } from "@/packs/types";

import { NamePlate } from "../duel/NamePlate";
import { VersusBoard } from "../versus/VersusBoard";
import { VersusHud } from "../versus/VersusHud";
import { VersusModeBar } from "../versus/VersusModeBar";
import { BotBubble } from "./BotBubble";
import type { BotExpression } from "./botExpression";
import { BotFace } from "./BotFace";
import type { BotMatch, BotSetup } from "./botGame";
import { BotGameOver, BotOverBar } from "./BotGameOver";
import type { BotRoundMinigameId } from "./botPlan";
import { useBotBoard } from "./useBotBoard";
import { useBotDuel } from "./useBotDuel";

import styles from "../duel/game.module.css";
import b from "./bot.module.css";

/** No shared Matching pairs board in a one-answer game. */
const NO_BOARD = { mine: [], theirs: [], pips: 0 };

interface MatchProps {
  pack: LanguagePack;
  setup: BotSetup;
  match: BotMatch;
  playAgain: () => void;
}

/** A bot match in a one-answer game: the bot answers each round, and its wrong answer shows with an X. */
export function BotRoundsDuel({
  game,
  ...props
}: MatchProps & { game: BotRoundMinigameId }) {
  const duel = useBotDuel(props.pack, props.setup, props.match, game);

  return (
    <BotDuelView
      {...props}
      {...duel}
      game={game}
      locked={duel.youOut}
      out={duel.youOut}
      board={NO_BOARD}
      onSpoken={duel.onSpoken}
    />
  );
}

/** A bot match in Matching pairs: one shared board, the bot's pairs in the rival's colour, its wrong ones an X alone. */
export function BotPairsDuel(props: MatchProps) {
  const duel = useBotBoard(props.pack, props.setup, props.match);

  return (
    <BotDuelView
      {...props}
      {...duel}
      game="matching-pairs"
      locked={false}
      out={duel.lockedOut}
      board={duel.tiles}
    />
  );
}

/** What the duel view shows of a bot match, from its controller. */
interface DuelView extends MatchProps {
  game: RoundVersusMinigameId;
  state: DuelState;
  fuseLit: number;
  face: BotExpression;
  bubble: BotBubbleProps;
  locked: boolean;
  /** The player is out of the open round, or held off the board by a wrong pair. */
  out: boolean;
  board: { mine: readonly string[]; theirs: readonly string[]; pips: number };
  pairs?: { you: number; rival: number };
  rivalMs?: number;
  onSubmit: (answer: string) => void;
  onSpoken?: () => void;
}

/** A bot game (ADR 0021): the versus duel screen, with the bot's face, bubble and answers in place of the other player's. */
function BotDuelView({
  pack,
  setup,
  playAgain,
  game,
  state,
  fuseLit,
  face,
  bubble,
  locked,
  out,
  board,
  pairs,
  rivalMs,
  onSubmit,
  onSpoken,
}: DuelView) {
  const t = useTranslations();

  const { name } = BOTS[setup.bot];
  const lost = state.phase === "resolving" && state.outcome?.loser === "you";

  return (
    <main className={styles.screen}>
      {lost && (
        <div
          key={state.fxKey}
          className={styles.hurtFlash}
          aria-hidden="true"
        />
      )}
      <VersusModeBar code={null} />
      <div className={`${styles.board} ${lost ? styles.boardJolt : ""}`}>
        <NamePlate
          name={t("bots.plate", {
            rival: name,
            game: modeName(t, game).toUpperCase(),
          })}
        />
        <BotHud
          state={state}
          bot={setup.bot}
          face={face}
          bubble={bubble}
          pairs={pairs}
        />
        <VersusBoard
          state={state}
          pack={pack}
          minigame={getVersusMinigame(game)}
          fuseLit={fuseLit}
          locked={locked}
          board={board}
          rivalName={name}
          band={versusBand(
            {
              phase: state.phase,
              outcome: state.outcome,
              out,
              rivalName: name,
              rivalMs,
              board: pairs && { ...pairs, pips: board.pips },
            },
            t,
          )}
          onSubmit={(answer) => {
            onSubmit(answer);

            return Promise.resolve();
          }}
          onSpoken={onSpoken}
          gameOverPanel={
            <BotGameOver state={state} bot={setup.bot} pack={pack} />
          }
          overBar={<BotOverBar playAgain={playAgain} />}
        />
      </div>
    </main>
  );
}

/** What the bot's bubble shows: its moment while the round is open, its wrong answer once it is out. */
type BotBubbleProps = Pick<Parameters<typeof BotBubble>[0], "moment" | "wrong">;

/** The versus HUD with the bot's face before its name, MISSED once it answered wrong, and its bubble. */
function BotHud({
  state,
  bot,
  face,
  bubble,
  pairs,
}: {
  state: DuelState;
  bot: BotId;
  face: BotExpression;
  bubble: BotBubbleProps;
  pairs?: { you: number; rival: number };
}) {
  const t = useTranslations();

  const { name } = BOTS[bot];

  return (
    <VersusHud
      state={state}
      rivalName={name}
      pairs={pairs}
      rivalFace={<BotFace bot={bot} expression={face} className={b.hudFace} />}
      rivalTag={
        bubble.wrong != null && (
          <span className={b.missed}>{t("bots.missed")}</span>
        )
      }
      rivalBubble={
        <BotBubble
          name={name}
          moment={bubble.moment}
          wrong={bubble.wrong}
          lang={state.round.answerLang}
        />
      }
    />
  );
}
