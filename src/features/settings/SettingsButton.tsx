import { useTranslations } from "next-intl";

import { Button } from "../../components/ui/Button";
import { SlidersIcon } from "./SlidersIcon";

import tm from "../../components/title.module.css";

/**
 * The phone and tablet SETTINGS button above the carousel, showing the
 * difficulty for a minigame that has one, or Gauntlet's mode; it opens the
 * settings dialog.
 */
export function SettingsButton({
  value,
  onOpen,
}: {
  /** The setting to show (a difficulty or a mode), or null for a card without one. */
  value: string | null;
  onOpen: () => void;
}) {
  const t = useTranslations();

  return (
    <Button
      className={tm.settingsButton}
      aria-haspopup="dialog"
      onClick={onOpen}
    >
      <SlidersIcon />
      {t("title.settings")}
      {value && <span className={tm.settingsValue}>{value}</span>}
    </Button>
  );
}
