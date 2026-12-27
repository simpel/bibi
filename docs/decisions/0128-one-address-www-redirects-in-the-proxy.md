# 0128 – One address, www, with host redirects in the proxy

- **Date:** 2026-12-27
- **Status:** Accepted
- **Related:** 0013, 0062, 0073, 0104
- **Supersedes:** 0125

## Context
- ADR 0125 moved the app to the apex and had the app itself 308 a list of hosts (`REDIRECT_HOSTS`: `app.`, `www.`, the redirect domain) to `WEB_ORIGIN`.
- Every host still had to be a Coolify domain on the web container, with its own certificate, only so the app could redirect it.
- The reverse proxy (Traefik, run by Coolify and configured in `simpel/infra`) already terminates every host and can redirect without reaching the app.

## Decision
1. Bibi has one web address: `https://www.heybibi.se`. `WEB_ORIGIN` and `BETTER_AUTH_URL` are set to it. `mcp.heybibi.se` stays the MCP host (`MCP_ORIGIN`, ADR 0104).
2. Host redirects live in the proxy, not the app: Traefik 308s `heybibi.se`, `heybibi.tech` and `www.heybibi.tech` to the same path on `https://www.heybibi.se` (`server/traefik/heybibi-redirects.yaml` in `simpel/infra`).
3. The app does no host routing. `REDIRECT_HOSTS` and the host check in `proxy.ts` are gone; robots and the sitemap still serve only on `WEB_ORIGIN`'s host.
4. `app.heybibi.se` is retired: no DNS record, no Coolify domain, no redirect.

## Rejected
- **Keep `REDIRECT_HOSTS` in the app.** Two places would own redirects, and every alias host would need to reach the container.
- **Keep redirecting `app.`.** It costs a DNS record, a certificate and a rule; it is retired instead.

## Consequences
- Session cookies are host-only, so users signed in on the apex sign in once more on `www.`.
- The OAuth issuer moves with `BETTER_AUTH_URL`: MCP clients and the assistant authorize again; the worker re-provisions the assistant's client on start.
- Fortnox, Visma and Stripe redirect and webhook URLs must point at `www.heybibi.se`.
- Old links on `app.heybibi.se` stop working.
- A new alias domain is a change in `simpel/infra`, not in this repo.
