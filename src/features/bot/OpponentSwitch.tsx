"use client";

import { useTranslations } from "next-intl";

import { ToggleGroup } from "../../components/ui/ToggleGroup";
import { type Opponent, OPPONENTS } from "./opponents";

import b from "./bot.module.css";

/** PLAYER | BOT over the Versus area's settings panel (round 43, option B). `locked`: a room is being found or made, so the other side can't be picked until it is. */
export function OpponentSwitch({
  value,
  onChange,
  locked,
}: {
  value: Opponent;
  onChange: (o: Opponent) => void;
  locked: boolean;
}) {
  const t = useTranslations();

  return (
    <ToggleGroup
      label={t("bots.opponentAria")}
      options={OPPONENTS}
      value={value}
      onValueChange={onChange}
      isDisabled={(o) => locked && o !== value}
      className={b.opponents}
      optionClassName={(o) => `${b.opponent} ${b[`opponent_${o}`]}`}
      renderOption={(o) => t(`bots.${o}`)}
    />
  );
}
