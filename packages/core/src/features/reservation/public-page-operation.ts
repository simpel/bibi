import { ok } from "../../errors/result";
import { defineOperation } from "../../operations/define-operation";
import { notFound } from "../../shared/errors";
import { PAGE_INCLUDE, toPageDto } from "../booking-page/operations";
import { loadBrand } from "../organization-profile/brand";
import { loadGuestLists } from "./guest-lists";
import { PublicBookingPageSchema, PublicPageInputSchema } from "./public-schema";

/**
 * The published booking page as guests see it (ADR 0119): the brand (ADR 0124), texts and the dining rooms
 * that have a sitting. Run by the public page as SYSTEM after the slug pinned the organization.
 */
export const publicBookingPage = defineOperation({
  name: "bookingPage.publicGet",
  kind: "query",
  description: "The organization's published booking page for guests.",
  input: PublicPageInputSchema,
  output: PublicBookingPageSchema,
  permission: "diningSetup:read",
  systemOnly: true,
  approval: false,
  handler: async ({ context }) => {
    const row = await context.db.bookingPage.findFirst({
      where: { published: true },
      include: PAGE_INCLUDE,
    });
    if (!row) return notFound({ entity: "Booking page" });
    const page = toPageDto({ row });
    const [brand, rooms, sittings] = await Promise.all([
      loadBrand({ context }),
      context.db.diningRoom.findMany({
        select: { itemId: true, slug: true, item: { select: { name: true } } },
      }),
      context.db.diningService.findMany({ select: { roomItemId: true, maxOnlineParty: true } }),
    ]);
    const needLists = await loadGuestLists({ context, ids: page.guestListIds });
    const largest = new Map<string, number>();
    for (const s of sittings)
      largest.set(s.roomItemId, Math.max(largest.get(s.roomItemId) ?? 0, s.maxOnlineParty));
    return ok({
      value: {
        organizationName: brand.organizationName,
        slug: row.slug,
        hasLogo: brand.logoKey !== null,
        hasCover: brand.coverKey !== null,
        ...{ accentColor: brand.accentColor, intro: page.intro, policy: page.policy },
        ...{ contactPhone: brand.contactPhone, contactEmail: brand.contactEmail },
        embedOrigins: page.embedOrigins,
        needLists,
        rooms: rooms
          .filter((room) => largest.has(room.itemId))
          .map((room) => ({
            slug: room.slug,
            name: room.item.name,
            maxOnlineParty: largest.get(room.itemId) ?? 0,
          })),
      },
    });
  },
});
