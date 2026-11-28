import type { BookingPage } from "@bibi/db";
import { ok, type Result } from "../../errors/result";
import { defineOperation } from "../../operations/define-operation";
import type { OperationContext } from "../../operations/types";
import { invalid } from "../../shared/errors";
import { checkReadable } from "../order/order-rules";
import {
  type BookingPageDto,
  BookingPageGetInputSchema,
  BookingPageSchema,
  BookingPageUpdateInputSchema,
} from "./schema";

const texts = ({ value }: { value: unknown }): BookingPageDto["intro"] => {
  const parsed = BookingPageSchema.shape.intro.safeParse(value);
  return parsed.success ? parsed.data : {};
};

const EMPTY: BookingPageDto = {
  slug: null,
  intro: {},
  policy: {},
  embedOrigins: [],
  published: false,
  guestListIds: [],
};

/** Reads the page with its guest lists in order. */
export const PAGE_INCLUDE = {
  guestLists: { select: { vocabularyId: true }, orderBy: { position: "asc" } },
} as const;

type PageRow = BookingPage & { guestLists?: { vocabularyId: string }[] };

export const toPageDto = ({ row }: { row: PageRow | null }): BookingPageDto =>
  row
    ? {
        slug: row.slug,
        intro: texts({ value: row.intro }),
        policy: texts({ value: row.policy }),
        embedOrigins: row.embedOrigins,
        published: row.published,
        guestListIds: (row.guestLists ?? []).map((list) => list.vocabularyId),
      }
    : EMPTY;

/** A saved page has an address. */
function checkSlug({ slug }: { slug: string | null }): Result<true> {
  if (!slug) {
    const message = "Give the page an address (slug) first";
    return invalid({ message, issues: [{ path: "slug", message }] });
  }
  return ok({ value: true });
}

type ListsInput = {
  context: Pick<OperationContext, "db" | "permissions">;
  ids: string[] | undefined;
};

/** Guest lists are the organization's active lists, and the caller may read lists. */
async function checkGuestLists({ context, ids }: ListsInput): Promise<Result<true>> {
  if (!ids || ids.length === 0) return ok({ value: true });
  const readable = checkReadable({
    context,
    permission: "configuration:read",
    path: "guestListIds",
  });
  if (!readable.ok) return readable;
  const found = await context.db.vocabulary.count({ where: { id: { in: ids } } });
  if (found === ids.length) return ok({ value: true });
  const message = "Unknown list";
  return invalid({ message, issues: [{ path: "guestListIds", message }] });
}

type ReplaceListsInput = {
  context: Pick<OperationContext, "db" | "organizationId">;
  bookingPageId: string;
  ids: string[];
};

/** Replaces the page's guest lists, in the given order. */
async function replaceGuestLists({ context, bookingPageId, ids }: ReplaceListsInput) {
  await context.db.bookingPageList.deleteMany({ where: { bookingPageId } });
  if (ids.length === 0) return;
  await context.db.bookingPageList.createMany({
    data: ids.map((vocabularyId, position) => ({
      ...{ bookingPageId, vocabularyId, position },
      organizationId: context.organizationId,
    })),
  });
}

export const getBookingPage = defineOperation({
  name: "bookingPage.get",
  kind: "query",
  description:
    "The organization's public booking page (ADR 0119): address, texts in sv and en, sites " +
    "allowed to embed it, guest lists and whether it is published. Its logo, cover, accent " +
    "colour and contact details are the organization's brand (organizationProfile.get).",
  input: BookingPageGetInputSchema,
  output: BookingPageSchema,
  permission: "diningSetup:read",
  handler: async ({ context }) =>
    ok({
      value: toPageDto({ row: await context.db.bookingPage.findFirst({ include: PAGE_INCLUDE }) }),
    }),
});

export const updateBookingPage = defineOperation({
  name: "bookingPage.update",
  kind: "command",
  description:
    "Edit the booking page: address (slug, unique across Bibi, required on the first save; a " +
    "slug in use is CONFLICT), texts, embed origins, published and guestListIds (the lists " +
    "whose values guests count, e.g. Allergens). Logo, cover, accent colour and contact " +
    "details are the brand: organizationProfile.update. Omitted fields are unchanged.",
  input: BookingPageUpdateInputSchema,
  output: BookingPageSchema,
  permission: "diningSetup:write",
  handler: async ({ input, context }) => {
    const row = await context.db.bookingPage.findFirst({ include: PAGE_INCLUDE });
    const before = toPageDto({ row });
    const slug = input.slug ?? before.slug;
    const checked = checkSlug({ slug });
    if (!checked.ok) return checked;
    const { guestListIds, ...fields } = input;
    const lists = await checkGuestLists({ context, ids: guestListIds });
    if (!lists.ok) return lists;
    const data = Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined));
    // A slug another organization uses fails the unique index: CONFLICT.
    const saved = row
      ? await context.db.bookingPage.update({ where: { id: row.id }, data })
      : await context.db.bookingPage.create({
          data: { ...data, slug: input.slug ?? "", organizationId: context.organizationId },
        });
    if (guestListIds)
      await replaceGuestLists({ context, bookingPageId: saved.id, ids: guestListIds });
    const reread = await context.db.bookingPage.findFirst({
      where: { id: saved.id },
      include: PAGE_INCLUDE,
    });
    const after = toPageDto({ row: reread });
    context.recordChange({ entityId: saved.id, before, after });
    return ok({ value: after });
  },
});

export const bookingPageOperations = [getBookingPage, updateBookingPage];
