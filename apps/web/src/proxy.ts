import { getEnv } from "@bibi/config";
import { routing } from "@bibi/i18n/routing";
import { type NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { bookingFrameHeader } from "./features/guest-booking/server/frame-header";
import { setCurrentPathHeader } from "./server/current-path-header";
import { resolveHostAction } from "./server/host-routing";
import { syncActiveOrganization } from "./server/sync-active-organization";

type CreateProxyInput = { intl: ReturnType<typeof createMiddleware> };
type HostRoutingInput = { request: NextRequest };

/** The public site and the app live on different hosts (ADR 0073); null = no host rule applies. */
function routeByHost({ request }: HostRoutingInput): NextResponse | null {
  const { PUBLIC_ORIGIN, WEB_ORIGIN } = getEnv();
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  const { pathname, search } = request.nextUrl;
  const action = resolveHostAction({
    host,
    pathname,
    search,
    publicUrl: PUBLIC_ORIGIN,
    webUrl: WEB_ORIGIN,
  });
  if (action.type === "redirect") return NextResponse.redirect(action.url, 308);
  if (action.type === "rewrite") return NextResponse.rewrite(new URL(action.pathname, request.url));
  return null;
}

/** Next calls the proxy with the request alone, so the handler is built here. */
function createProxy({ intl }: CreateProxyInput) {
  return async (request: NextRequest) => {
    const hostResponse = routeByHost({ request });
    if (hostResponse) return hostResponse;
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
 * Host routing first (ADR 0073), then next-intl locale routing (`/` → `/sv`, `/en/...`), then the
 * active organization follows the slug in the URL (ADR 0062). Next 16 calls this file `proxy`; it runs on the Node.js runtime.
 */
export const proxy = createProxy({ intl: createMiddleware(routing) });

export const config = {
  // Everything except API routes, MCP (`/mcp`, `/health`, ADR 0104), a booking page's images
  // (`/book/<slug>/logo|cover`, linked from mails, ADR 0119), the brand's images (`/brand/<id>/logo|cover`,
  // ADR 0124), Next internals and files with an
  // extension (incl. .well-known).
  matcher: ["/((?!api|_next|_vercel|mcp$|health$|(?:book|brand)/[^/]+/(?:logo|cover)$|.*\\..*).*)"],
};
