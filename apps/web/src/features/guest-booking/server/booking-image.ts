import "server-only";
import { brandImageKey, getBookingPage, organizationOfPage, runGuest } from "@bibi/core";
import type { BookingPageDto } from "@bibi/core/schemas";
import { withRequestLogging } from "@bibi/logger";
import { type BrandImageKind, brandImageResponse } from "@/server/brand-image-response";
import { ensureOperations } from "@/server/operations";

export type BookingImageKind = BrandImageKind;

/** The brand's logo or cover of a published page's organization, or null (ADR 0124). */
async function imageKey({ slug, kind }: { slug: string; kind: BookingImageKind }) {
  const organizationId = await organizationOfPage({ slug });
  if (!organizationId) return null;
  const result = await runGuest({ organizationId, operation: getBookingPage, input: {} });
  if (!result.ok) return null;
  const page = result.value as BookingPageDto;
  if (!page.published) return null;
  return brandImageKey({ organizationId, kind });
}

/**
 * `GET /book/<slug>/logo` and `/cover` (ADR 0119): a published booking page's image for guests
 * and the booking mails. The image is the organization's brand (ADR 0124), streamed from core's
 * file store. Public, so it may be cached briefly.
 */
export function bookingImageHandler({ kind }: { kind: BookingImageKind }) {
  return withRequestLogging({
    surface: "web",
    handler: async (request) => {
      ensureOperations();
      const slug = decodeURIComponent(new URL(request.url).pathname.split("/")[2] ?? "");
      if (!slug) return new Response(null, { status: 404 });
      return brandImageResponse({ key: await imageKey({ slug, kind }) });
    },
  });
}
