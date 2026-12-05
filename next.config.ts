import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  cacheComponents: true,
  reactCompiler: true,
  partialPrefetching: true,
  experimental: {
    // The browser's router reuses a page it navigated to for a day, so the hub
    // (and each area) shows at once on the way back (#471). What a page shows
    // changing clears it sooner: a pack chosen (its cookie), a game or daily
    // recorded (`updateTag`), signing in or out, and the hub's daily card
    // refreshes it when the UTC day turns over. Also the `default` cache
    // profile's browser life.
    staleTimes: { static: 86_400 },
  },
  // The Study page was removed (#434): old links and search results land on the Wordbook.
  redirects() {
    return [{ source: "/study", destination: "/wordbook", permanent: true }];
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

export default withSentryConfig(withNextIntl(nextConfig), {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  // Source maps are made and uploaded only with the token (production builds); they are deleted after upload, never served to players.
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
  // No tracing or replay (ADR 0020), so their code stays out of the bundle.
  bundleSizeOptimizations: {
    excludeTracing: true,
    excludeReplayIframe: true,
    excludeReplayShadowDom: true,
    excludeReplayWorker: true,
    excludeDebugStatements: true,
  },
  silent: !process.env.CI,
  telemetry: false,
});
