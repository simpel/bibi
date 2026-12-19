# 0126 – Platform reports over MCP

- **Date:** 2026-12-20
- **Status:** Proposed
- **Related:** 0003, 0007, 0014, 0104
- **Amends:** 0015 (points 2 and 4: one read-only report reaches MCP)

## Context
- Those who run Bibi want a daily report of new signups, activity, revenue and errors, built by Claude from Bibi's MCP server, without opening `/admin`.
- ADR 0015 kept every platform operation in `/admin` behind a session cookie, so that a leaked key or the in-app assistant can never read data across organizations.

## Decision
1. A platform operation may be marked `mcp: true`. Only queries may be marked; commands stay web-only. The first set: `signup.list` (new users with their organizations and billing state), `organizationActivity.list` (members, last sign-in, orders and changes per organization in a window), billing organizations, subscriptions and stats, Stripe financials, and the system log.
2. Marked operations are MCP tools for a caller resolved by `resolvePlatformMcpContext`: an OAuth access token for the MCP resource whose user holds `superadmin`, read live, not banned, and whose grant is not revoked. API keys, session cookies, the assistant's client and any `x-bibi-actor: ai` request are refused.
3. The tools are listed in `tools/list` only for such a caller. Every call is logged like any platform operation (ADR 0014) with surface `mcp`.
4. Organization-scoped tools are unchanged: the same token still acts only in the organization it was granted for.

## Rejected
- **A static report key in env.** A shared secret with no user, no live role and no revocation per client.
- **All platform operations on MCP.** Commands (billing, AI models) stay behind the browser session.
- **A daily email from the worker.** Gives counts, but not a report Claude can build on and ask follow-up questions of.

## Consequences
- A leaked superadmin OAuth token reads signups across every organization until it expires or the grant is revoked; access tokens are short-lived and revoking the grant in Bibi ends it.
- `organizationActivity.list` reads tenant tables (orders, audit rows) across organizations, but returns counts only, never their content.
- Signups include names and email addresses of new users, so marking an operation `mcp: true` needs the same care as adding a superadmin.
- The parity test still excludes platform operations; MCP tests cover the allowlist.
