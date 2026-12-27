import { routing } from "@bibi/i18n/routing";
import type { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { bookingFrameHeader } from "./features/guest-booking/server/frame-header";
import { setCurrentPathHeader } from "./server/current-path-header";
import { syncActiveOrganization } from "./server/sync-active-organization";

type CreateProxyInput = { intl: ReturnType<typeof createMiddleware> };

/** Next calls the proxy with the request alone, so the handler is built here. */
function createProxy({ intl }: CreateProxyInput) {
  return async (request: NextRequest) => {
    setCurrentPathHeader({ request });
    const response = intl(request);
    await syncActiveOrganization({ request, response });
    // Guest booking pages may be framed by the organization's own sites (ADR 0119).
    const frame = await bookingFrameHeader({ pathname: request.nextUrl.pathname });
    if (frame) response.headers.set("content-security-policy", frame);
    return response;
  };
}

/**
 * Next-intl locale routing (`/` → `/sv`, `/en/...`), then the active organization follows the slug in
 * the URL (ADR 0062). Host redirects (apex, other domains) live in the reverse proxy, not here
 * (ADR 0128). Next 16 calls this file `proxy`; it runs on the Node.js runtime.
 */
export const proxy = createProxy({ intl: createMiddleware(routing) });

export const config = {
  // Everything except API routes, MCP (`/mcp`, `/health`, ADR 0104), a booking page's images
  // (`/book/<slug>/logo|cover`, linked from mails, ADR 0119), the brand's images (`/brand/<id>/logo|cover`,
  // ADR 0124), Next internals and files with an
  // extension (incl. .well-known).
  matcher: ["/((?!api|_next|_vercel|mcp$|health$|(?:book|brand)/[^/]+/(?:logo|cover)$|.*\\..*).*)"],
};
