# 0125 – The app moves to the apex

- **Date:** 2026-12-14
- **Status:** Superseded by 0128
- **Related:** 0013, 0062, 0073, 0104
- **Amends:** 0073 (points 2, 3 and 5: the app leaves `app.`; the front page and the reserved `site` slug stay)

## Context
- ADR 0073 put the public front page on the apex and the app on `app.`. Every other apex path redirected to `app.`, so the apex served one page.
- Product analytics should count one site, and onboarding already shows organizations as `heybibi.se/<slug>` (ADR 0062).
- Pay, quote and booking links, mails and provider redirect URIs on `app.` are already out in the world.

## Decision
1. `WEB_ORIGIN` and `BETTER_AUTH_URL` are the apex. One host serves the front page (`/`, `/<locale>`), sign-in, the app, `/pay`, OAuth and webhooks. `mcp.` stays (ADR 0104).
2. `REDIRECT_HOSTS` lists hosts that answer every page with a 308 to the same path on `WEB_ORIGIN`: `app.`, `www.`, the redirect domain and `mcp.`. A host not listed is left alone, so internal and local hosts never redirect. `PUBLIC_ORIGIN` is gone.
3. API, webhook, MCP and `.well-known` paths are never redirected: the proxy does not run on them, so a provider still calling `app.` keeps working until its dashboard is changed.
4. Robots allow only the front pages, on `WEB_ORIGIN`'s host.

## Rejected
- **Redirect every host that is not `WEB_ORIGIN`.** Breaks local, e2e and internal container hosts unless gated by another flag.
- **Drop `app.` outright.** Links already sent to customers would break.

## Consequences
- Session cookies are host-only, so every user signs in once more after the switch.
- The OAuth issuer moves with `BETTER_AUTH_URL`: MCP clients and the assistant authorize again; the assistant's client is re-provisioned by the worker on start.
- Fortnox, Visma and Stripe redirect and webhook URLs are updated in their dashboards; Coolify keeps `app.` with its certificate for as long as old links matter.
- Org slugs and app routes now share the apex's top level, which ADR 0062's reserved list already covers.
