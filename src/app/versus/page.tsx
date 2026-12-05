import type { Metadata } from "next";
import { Suspense } from "react";

import { ScreenProvider } from "@/components/ScreenAccount";
import { AreaFallback } from "@/components/ScreenFallbacks";
import { siteCopy } from "@/config/site";
import { AreaScreen } from "@/features/hub/AreaScreen";
import { loadVersusSlot } from "@/features/versus/server/data/versusRecord";
import { VersusArea } from "@/features/versus/VersusArea";
import { VersusSkeleton } from "@/features/versus/VersusSkeleton";
import { PackInterfaceText } from "@/i18n/PackInterfaceText";
import { getShellTranslations } from "@/i18n/shellTranslations";
import { indexedMetadata } from "@/lib/seo";
import { loadScreen } from "@/server/data/screen";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getShellTranslations();

  return indexedMetadata(await siteCopy(), "/versus", t("versusArea.title"));
}

/** The shell is static; the screen streams in once the chosen pack and the account are read (ADR 0011). */
export default function VersusPage() {
  return (
    <Suspense
      fallback={
        <AreaFallback screen="versus">
          <VersusSkeleton />
        </AreaFallback>
      }
    >
      <Area />
    </Suspense>
  );
}

/** The Versus area, with the account's versus record read alongside the account. */
async function Area() {
  const [screen, record] = await Promise.all([loadScreen(), loadVersusSlot()]);

  return (
    <ScreenProvider {...screen}>
      <PackInterfaceText>
        <AreaScreen screen="versus">
          <VersusArea record={record} />
        </AreaScreen>
      </PackInterfaceText>
    </ScreenProvider>
  );
}
