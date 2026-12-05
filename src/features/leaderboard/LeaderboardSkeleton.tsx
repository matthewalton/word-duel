import { GAUNTLET, GAUNTLET_MODES } from "@/config/game";
import { type Period, PERIODS } from "@/features/leaderboard/leaderboard";
import { getShellTranslations } from "@/i18n/shellTranslations";
import type { Translator } from "@/i18n/translator";

import { Bar, Skeleton } from "../../components/Skeleton";
import { HeartRow } from "../../components/ui/PixelHeart";

import u from "../../components/ui/ui.module.css";
import g from "../gauntlet/gauntlet.module.css";
import lb from "./leaderboard.module.css";

/** Rows on a full board. */
const TOP = 10;

/** Name and score widths in `ch`, cycled so the rows don't look ruled. */
const BARS = [
  [6, 2],
  [8, 2],
  [5, 2],
  [7, 2],
] as const;

/** One board as `LeaderboardBoard` lays it out: its heading, ten row shapes and the pinned row as a guest sees it. */
function BoardSkeleton({ t, period }: { t: Translator; period: Period }) {
  return (
    <div
      className={`${u.tabPanel} ${lb.board} ${period === "week" ? lb.boardWeek : ""}`}
      data-state={period === "week" ? "active" : "inactive"}
    >
      <div className={lb.head}>
        <h2 className={lb.title}>{t(`leaderboard.periods.${period}`)}</h2>
        {period === "week" && (
          <span className={lb.reset}>
            <Bar width={12} />
          </span>
        )}
        <span className={lb.language}>
          <Bar width={4} />
        </span>
        <span className={lb.roundsLabel}>{t("leaderboard.rounds")}</span>
      </div>
      <ol className={lb.list}>
        {Array.from({ length: TOP }, (_, i) => {
          const [name, score] = BARS[i % BARS.length];
          const rank = i + 1;

          return (
            <li key={rank} className={lb.row}>
              <span
                className={`${lb.rank} ${rank === 1 ? lb.rankFirst : rank <= 3 ? lb.rankTop : ""}`}
              >
                {rank}
              </span>
              <span className={lb.name}>
                <Bar width={name} />
              </span>
              <span className={lb.score}>
                <Bar width={score} />
              </span>
            </li>
          );
        })}
      </ol>
      <span className={lb.dots} />
      <div className={lb.you}>
        <span className={lb.rank}>{t("leaderboard.noRank")}</span>
        <span className={`${lb.name} ${lb.youName} ${lb.youGuest}`}>
          {t("leaderboard.you")}
        </span>
        <span
          className={`${u.button} ${u.outlined} ${lb.rowButton} ${lb.signIn}`}
        >
          {t("leaderboard.signIn")}
        </span>
      </div>
    </div>
  );
}

/**
 * The leaderboards while their page loads (round 39, option C), in
 * `LeaderboardScreen`'s classes: the mode switch with its hearts, a block
 * for the language, PLAY GAUNTLET, THIS WEEK | ALL TIME over two boards of
 * row shapes. The mode comes from the URL, which the static shell can't
 * read, so neither mode is lit; THIS WEEK is the tab a visit opens on.
 */
export async function LeaderboardSkeleton() {
  const t = await getShellTranslations();

  return (
    <Skeleton status={t("nav.loading")}>
      <div className={lb.screen}>
        <div className={`${u.toggleGroup} ${lb.modes}`}>
          {GAUNTLET_MODES.map((m) => (
            <button
              key={m}
              type="button"
              className={`${u.toggleItem} ${lb.mode}`}
            >
              <span className={`${g.hearts} ${g.optionHearts}`}>
                <HeartRow
                  count={GAUNTLET.hearts[m]}
                  max={GAUNTLET.hearts[m]}
                  color="var(--rival)"
                  breakingIndex={null}
                  fxKey={0}
                  label=""
                />
              </span>
              {t(`gauntlet.modes.${m}`)}
            </button>
          ))}
        </div>
        <span className={lb.screenLanguage}>
          <Bar width={4} dim />
        </span>
        <span className={`${u.button} ${u.primary} ${lb.play}`}>
          {t("leaderboard.play")}
        </span>
        <div className={lb.boards}>
          <div className={`${u.tabList} ${lb.tabs}`}>
            {PERIODS.map((p) => (
              <button
                key={p}
                type="button"
                className={`${u.tab} ${lb.tab}`}
                data-state={p === "week" ? "active" : "inactive"}
              >
                {t(`leaderboard.periods.${p}`)}
                {p === "week" && (
                  <span className={lb.tabReset}>
                    <Bar width={5} dim />
                  </span>
                )}
              </button>
            ))}
          </div>
          {PERIODS.map((p) => (
            <BoardSkeleton key={p} t={t} period={p} />
          ))}
        </div>
      </div>
    </Skeleton>
  );
}
