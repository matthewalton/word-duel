"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect } from "react";

import { type DailyStatus, utcDay } from "@/features/daily/daily";
import type { Translator } from "@/i18n/translator";
import { timeLeftText } from "@/lib/dates";
import { useUtcDay } from "@/lib/useUtcDay";

import { FlameIcon } from "../../components/icons/FlameIcon";
import { useMenuScreen } from "../../components/MenuScreen";
import { Button } from "../../components/ui/Button";

import n from "../../components/nav.module.css";

/** The card's chevron, there in every state so the card never changes shape. */
function Chevron() {
  return (
    <svg
      viewBox="0 0 3 5"
      className={n.cardChevron}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M0 0h1v1h-1zM1 1h1v1h-1zM2 2h1v1h-1zM1 3h1v1h-1zM0 4h1v1h-1z"
      />
    </svg>
  );
}

/** The card's name and its one line. */
const cardText = (line: string, t: Translator) => (
  <span className={n.cardText}>
    <span className={n.cardName}>{t("daily.tag")}</span>
    <span className={n.cardLine}>{line}</span>
  </span>
);

/**
 * The daily card in the hub's fallback: its flame, name and chevron as they
 * stand once loaded, and its line's height kept empty (a no-break space), so
 * only the line fills in. The line depends on the account, so it is never
 * guessed: an account never sees a wrong count, nor a guest's line first.
 */
export function DailyCardFrame() {
  const t = useTranslations();

  return (
    <div
      className={`${n.card} ${n.cardDaily} ${n.cardIdle}`}
      aria-hidden="true"
    >
      <FlameIcon className={n.cardIcon} />
      {cardText("\u00a0", t)}
      <Chevron />
    </div>
  );
}

/**
 * The hub's fourth card: the daily challenge, and its streak, or the wait for
 * the next one once today's is done. `status` is read with the page, at
 * `serverNow` by the server's clock; null for a guest.
 */
export function DailyCard({
  status,
  serverNow,
}: {
  status: DailyStatus | null;
  serverNow: number;
}) {
  const t = useTranslations();

  const { openSignIn } = useMenuScreen();

  const { day, msLeft } = useUtcDay(serverNow);
  const router = useRouter();
  const stale = utcDay(new Date(serverNow)) !== day;

  // A new UTC day started since the server rendered the hub (left open, or
  // kept in the router's cache, #471): read today's hub, for a guest too.
  useEffect(() => {
    if (stale) {
      router.refresh();
    }
  }, [stale, router]);

  // A guest sees the card with a sign-in prompt (ADR 0008).
  if (!status) {
    return (
      <Button className={`${n.card} ${n.cardDaily}`} onClick={openSignIn}>
        <FlameIcon className={n.cardIcon} />
        {cardText(t("daily.guestLine"), t)}
        <Chevron />
      </Button>
    );
  }

  const streak =
    status.streak === 1
      ? t("daily.streakOne")
      : t("daily.streak", { n: status.streak });

  // Once done, the card is muted and has nothing to open until tomorrow's
  // challenge. The chevron stays, as in every state, so the card never changes
  // shape; the muted colours alone say done.
  if (status.doneToday) {
    return (
      <div className={`${n.card} ${n.cardDaily} ${n.cardIdle} ${n.cardDone}`}>
        <FlameIcon className={n.cardIcon} />
        {cardText(
          t("daily.next", { streak, time: timeLeftText(msLeft, t) }),
          t,
        )}
        <Chevron />
      </div>
    );
  }

  return (
    <Link href="/daily" className={`${n.card} ${n.cardDaily}`}>
      <FlameIcon className={n.cardIcon} />
      {cardText(streak, t)}
      <Chevron />
    </Link>
  );
}
