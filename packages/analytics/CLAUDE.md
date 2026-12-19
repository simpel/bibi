# @bibi/analytics – context for Claude

Product analytics behind one interface (spec: `docs/specs/analytics.md`). Self-hosted Umami in production; the only package that talks to it.

## API
- `AnalyticsProvider.track({ event, organizationId, userId, surface, actorType, props })`: fire and forget. It never rejects and never retries; a failed send is logged as `analytics.failed` (event name only) and dropped.
- `getAnalytics()`: the process-wide provider. `setAnalytics({ provider })` overrides it in tests (`createMemoryProvider()` records events in `.events`); restore with `provider: undefined`.
- Chosen by `UMAMI_ORIGIN` + `UMAMI_WEBSITE_ID` in `@bibi/config`; unset means a no-op.

## Rules
- Props are coarse primitives only: a channel, a provider key, a size bucket. Never a name, email, phone number, free text or a whole DTO. There is no personal data about guests.
- Umami drops events whose User-Agent its bot check flags and still answers 200 `{"beep":"boop"}`. The adapter sends a Chrome string and logs `analytics.failed` (`dropped as bot`) if that ever happens; recheck against a real instance when changing it or upgrading Umami.
- Event names are `<area>.<verb>`, at most 50 characters. The catalogue and the mapping from operations live in `packages/core/src/analytics/`, not here.
- This package must not import `@bibi/core` (core imports it).
- Read env only through `@bibi/config`. Do not call Umami from anywhere else on the server; the browser page tracker lives in `apps/web/src/features/consent/` and loads only after consent.

## Tests
- The Umami adapter with an injected `fetcher`. No network.
