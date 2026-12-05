import { useTranslations } from "next-intl";

import type { AnswerLang } from "@/game/types";

import type { BotBoardMoment } from "./botBoard";
import type { BotMoment } from "./botPlan";

import b from "./bot.module.css";

/**
 * The bubble by the bot's face: typing dots while it thinks, a pretend guess
 * while it is held, or its wrong answer with a red X once it is out (on a
 * Matching pairs board, the X alone, never which tiles). Its
 * space stays when it is empty, so the board under the HUD never moves.
 */
export function BotBubble({
  name,
  moment,
  wrong,
  lang,
}: {
  name: string;
  /** Null when the round is not open (countdown, its outcome, game over). */
  moment: BotMoment | BotBoardMoment | null;
  /** Its wrong answer, once it answered wrong this round. */
  wrong: string | null;
  lang: AnswerLang;
}) {
  const t = useTranslations();

  if (wrong != null) {
    return (
      <span
        className={`${b.bubble} ${b.bubbleWrong}`}
        role="img"
        aria-label={t("bots.wrongAria", { rival: name, answer: wrong })}
      >
        <span className={b.bubbleWord} lang={lang.code} dir={lang.dir}>
          {wrong}
        </span>
        <Cross />
      </span>
    );
  }

  if (moment?.kind === "missed") {
    return (
      <span
        className={`${b.bubble} ${b.bubbleWrong}`}
        role="img"
        aria-label={t("bots.wrongPairAria", { rival: name })}
      >
        <Cross />
      </span>
    );
  }

  if (moment?.kind === "guess") {
    return (
      <span className={b.bubble} aria-hidden="true">
        <span className={b.bubbleWord} lang={lang.code} dir={lang.dir}>
          {moment.text}
        </span>
      </span>
    );
  }

  if (moment?.kind === "dots") {
    return (
      <span
        className={b.bubble}
        role="img"
        aria-label={t("bots.thinkingAria", { rival: name })}
      >
        <span className={b.dot} />
        <span className={`${b.dot} ${b.dot2}`} />
        <span className={`${b.dot} ${b.dot3}`} />
      </span>
    );
  }

  return <span className={`${b.bubble} ${b.bubbleEmpty}`} aria-hidden="true" />;
}

/** The red X of a wrong answer or pair. */
function Cross() {
  return (
    <svg className={b.cross} viewBox="0 0 5 5" aria-hidden="true">
      <path
        fill="currentColor"
        d="M0 0h1v1h-1zM4 0h1v1h-1zM1 1h1v1h-1zM3 1h1v1h-1zM2 2h1v1h-1zM1 3h1v1h-1zM3 3h1v1h-1zM0 4h1v1h-1zM4 4h1v1h-1z"
      />
    </svg>
  );
}
