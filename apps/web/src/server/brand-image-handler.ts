import "server-only";
import { brandImageKey } from "@bibi/core";
import { withRequestLogging } from "@bibi/logger";
import { ensureOperations } from "@/server/operations";
import { type BrandImageKind, brandImageResponse } from "./brand-image-response";

/**
 * `GET /brand/<organizationId>/logo` and `/cover` (ADR 0124): the organization's brand image for
 * the quote and payment pages and for customer emails. The id is not a secret and the image is
 * meant to be public, like the booking page's.
 */
export function brandImageHandler({ kind }: { kind: BrandImageKind }) {
  return withRequestLogging({
    surface: "web",
    handler: async (request) => {
      ensureOperations();
      const organizationId = decodeURIComponent(new URL(request.url).pathname.split("/")[2] ?? "");
      if (!organizationId) return new Response(null, { status: 404 });
      return brandImageResponse({ key: await brandImageKey({ organizationId, kind }) });
    },
  });
}
