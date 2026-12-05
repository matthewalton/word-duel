import { getShellTranslations } from "@/i18n/shellTranslations";
import type { Translator } from "@/i18n/translator";

import { GameIcon } from "../../components/icons/GameIcon";
import { Skeleton } from "../../components/Skeleton";
import { VERSUS_MINIGAME_IDS } from "../../game/minigames/shared/ids";
import { OPPONENTS } from "../bot/opponents";
import {
  DifficultySkeleton,
  DirectionSkeleton,
  RaceTextSkeleton,
} from "../settings/SettingsSkeletons";

import ar from "../../components/area.module.css";
import tm from "../../components/title.module.css";
import u from "../../components/ui/ui.module.css";
import b from "../bot/bot.module.css";
import g from "./versusPick.module.css";

/** PLAYER's side under the switch: the settings panel with FIND OPPONENT and CREATE ROOM, JOIN, and the versus record as a guest sees it. */
function PlayerSideSkeleton({ t }: { t: Translator }) {
  return (
    <>
      <section className={`${u.panel} ${g.panel}`}>
        <div className={`${tm.settings} ${g.settings}`}>
          <span className={g.label}>{t("difficulty.label").toUpperCase()}</span>
          <div className={g.difficulty}>
            <DifficultySkeleton t={t} />
          </div>
          <span className={`${g.label} ${g.directionLabel}`}>
            {t("versus.direction")}
          </span>
          <div className={g.direction}>
            <DirectionSkeleton />
          </div>
          {/* Typing race's TEXT, kept in its place unseen while another game is picked. */}
          <span className={`${g.label} ${g.textLabel} ${g.hidden}`}>
            {t("versus.text")}
          </span>
          <div className={`${g.raceText} ${g.hidden}`}>
            <RaceTextSkeleton t={t} />
          </div>
          <div className={g.action}>
            <button
              type="button"
              className={`${u.button} ${u.primary} ${g.go}`}
            >
              {t("versus.findButton")}
            </button>
            <button
              type="button"
              className={`${u.button} ${u.primary} ${g.go}`}
            >
              {t("versus.createButton")}
            </button>
          </div>
        </div>
      </section>

      <div className={g.join}>
        <h2 className={g.joinTitle}>{t("versus.joinTitle")}</h2>
        <span className={g.codeField}>
          <input className={g.codeInput} tabIndex={-1} readOnly />
        </span>
        <button type="button" className={`${u.button} ${g.joinButton}`}>
          {t("versus.joinButton")}
        </button>
      </div>

      <section className={`${ar.dark} ${ar.record} ${g.record}`}>
        <div className={ar.guestRow}>
          <h2 className={ar.darkTitle}>{t("versusRecord.title")}</h2>
          <p className={ar.darkBody}>{t("versusArea.recordGuest")}</p>
          <button
            type="button"
            className={`${u.button} ${u.outlined} ${ar.signIn}`}
          >
            {t("account.signIn")}
          </button>
        </div>
      </section>
    </>
  );
}

/**
 * The Versus area while its page loads (round 37, VsPickD), in
 * `VersusArea`'s classes: the game grid (every game but Listening, which
 * waits for the browser's voices, and RANDOM), and beside it PLAYER | BOT
 * over PLAYER's panel (DIFFICULTY, DIRECTION, FIND OPPONENT and CREATE
 * ROOM), JOIN and the versus record as a guest sees it. The game, the
 * opponent and the settings the player chose aren't known yet, so nothing is
 * lit.
 */
export async function VersusSkeleton() {
  const t = await getShellTranslations();
  const picks = [
    ...VERSUS_MINIGAME_IDS.filter((m) => m !== "listening"),
    "random" as const,
  ];

  return (
    <Skeleton status={t("nav.loading")}>
      <div className={g.area}>
        <section className={g.games}>
          <h2 className={g.gamesTitle}>{t("versus.game")}</h2>
          <div className={g.scroll}>
            <div className={g.grid}>
              {picks.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`${u.button} ${g.card}`}
                >
                  <GameIcon pick={p} className={g.icon} />
                  <span className={`${g.tick} ${g.tickHidden}`} />
                  <span className={g.name}>
                    {p === "random"
                      ? t("versus.random")
                      : t(`modes.${p}`).toUpperCase()}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className={g.side}>
          <div className={`${u.toggleGroup} ${b.opponents}`}>
            {OPPONENTS.map((o) => (
              <button
                key={o}
                type="button"
                className={`${u.toggleItem} ${b.opponent}`}
              >
                {t(`bots.${o}`)}
              </button>
            ))}
          </div>

          <PlayerSideSkeleton t={t} />
        </div>
      </div>
    </Skeleton>
  );
}
