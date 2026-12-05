import type { CSSProperties } from "react";

import { getShellTranslations } from "@/i18n/shellTranslations";
import { modeName, type Translator } from "@/i18n/translator";

import { Skeleton } from "../../components/Skeleton";
import { HAS_CONTENT } from "../../game/minigames/shared/content";
import {
  DifficultySkeleton,
  DirectionSkeleton,
} from "../settings/SettingsSkeletons";
import { SlidersIcon } from "../settings/SlidersIcon";
import { singlePlayerCards } from "./singlePlayerCards";

import tm from "../../components/title.module.css";
import u from "../../components/ui/ui.module.css";

/** The card the area opens on after a refresh: the first minigame, after Gauntlet's card. */
const ACTIVE = 1;

/** The desktop side column: the card list, the active card pressed, and its DIFFICULTY, direction and HOW TO PLAY. */
function SideSkeleton({ t, names }: { t: Translator; names: string[] }) {
  return (
    <div className={tm.side}>
      <div className={tm.minigameList}>
        {names.map((name, i) => (
          <button
            key={name}
            type="button"
            className={`${u.button} ${tm.minigameButton} ${i === 0 ? tm.gauntletButton : ""}`}
            aria-pressed={i === ACTIVE}
          >
            {name.toUpperCase()}
          </button>
        ))}
      </div>
      <div className={`${tm.settings} ${tm.settingsSide}`}>
        <div className={tm.difficulty}>
          <span className={tm.difficultyLabel}>
            {t("difficulty.label").toUpperCase()}
          </span>
          <DifficultySkeleton t={t} />
        </div>
        <DirectionSkeleton />
        <div className={tm.howTo}>
          <h2 className={tm.howToTitle}>{t("title.howTo")}</h2>
        </div>
      </div>
    </div>
  );
}

/** Under the phone and tablet carousel: < and >, and a dot per card. */
function CarouselBarSkeleton({ count }: { count: number }) {
  return (
    <div className={tm.carouselBar}>
      <button type="button" className={`${u.button} ${u.icon} ${tm.navButton}`}>
        &lt;
      </button>
      <span className={tm.dots}>
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            className={`${tm.dot} ${i === ACTIVE ? tm.dotOn : ""}`}
          />
        ))}
      </span>
      <button type="button" className={`${u.button} ${u.icon} ${tm.navButton}`}>
        &gt;
      </button>
    </div>
  );
}

/**
 * The Single player area while its page loads (board LayoutSet), in
 * `MinigameCards`' classes: on a desktop the side column's card list and the
 * active card's DIFFICULTY, direction and HOW TO PLAY beside the card; on a
 * phone or tablet SETTINGS over the peeking carousel and its dots; the
 * Credits link. The card list is Gauntlet and every minigame but Listening,
 * which waits for the browser's voices as the real list does; the setting
 * the player chose isn't known yet, so no difficulty is lit.
 */
export async function SingleSkeleton() {
  const t = await getShellTranslations();
  const ids = singlePlayerCards(
    // In the minigame list's order (`MINIGAMES`), as `HAS_CONTENT` keeps it.
    Object.keys(HAS_CONTENT).map((id) => ({ id })),
    null,
    "",
  ).map((m) => m.id);
  const names = [t("gauntlet.name"), ...ids.map((id) => modeName(t, id))];

  return (
    <Skeleton status={t("nav.loading")}>
      <div className={tm.single}>
        <SideSkeleton t={t} names={names} />

        <button type="button" className={`${u.button} ${tm.settingsButton}`}>
          <SlidersIcon />
          {t("title.settings")}
        </button>

        <div className={tm.carousel}>
          <div
            className={tm.track}
            style={{ "--index": ACTIVE } as CSSProperties}
          >
            {names.map((name, i) =>
              i === ACTIVE ? (
                <section key={name} className={`${u.panel} ${tm.card}`}>
                  <div className={tm.previewBox} />
                  <h2 className={tm.cardName}>{name.toUpperCase()}</h2>
                  <p className={tm.description}>
                    {t("minigameInfo.word-strike.description")}
                  </p>
                  <button
                    type="button"
                    className={`${u.button} ${u.primary} ${tm.play}`}
                    disabled
                  >
                    {t("title.play")}
                  </button>
                </section>
              ) : (
                <button
                  key={name}
                  type="button"
                  className={`${u.button} ${tm.peek} ${i > ACTIVE ? tm.peekNext : tm.peekPrev}`}
                >
                  <span className={tm.peekName}>{name.toUpperCase()}</span>
                </button>
              ),
            )}
          </div>
        </div>

        <CarouselBarSkeleton count={names.length} />

        <button
          type="button"
          className={`${u.button} ${tm.creditsLink} ${tm.credits}`}
        >
          {t("title.credits")}
        </button>
      </div>
    </Skeleton>
  );
}
