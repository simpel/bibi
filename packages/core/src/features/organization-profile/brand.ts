import { getEnv } from "@bibi/config";
import { getDb } from "@bibi/db";
import { ok, type Result } from "../../errors/result";
import type { OperationContext } from "../../operations/types";
import { invalid } from "../../shared/errors";
import { checkImageKey } from "../file/image-key";
import { contrastOnWhite, MIN_ACCENT_CONTRAST } from "./contrast";
import type { PublicBrand } from "./public-brand-schema";
import type { OrganizationProfileDto, OrganizationProfileUpdateInput } from "./schema";

/**
 * The organization's brand (ADR 0124): what every public page (booking, quote, payment) and
 * customer email shows. Read from `OrganizationProfile`, the one place it lives.
 */
export type Brand = {
  organizationName: string;
  logoKey: string | null;
  coverKey: string | null;
  accentColor: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
};

export type BrandImageKind = "logo" | "cover";

type BrandInput = { context: Pick<OperationContext, "db" | "organizationId"> };

/** The pinned organization's brand; empty fields before a profile exists. */
export async function loadBrand({ context }: BrandInput): Promise<Brand> {
  const [profile, organization] = await Promise.all([
    context.db.organizationProfile.findFirst({
      select: {
        ...{ logoKey: true, coverKey: true, accentColor: true },
        ...{ contactEmail: true, contactPhone: true },
      },
    }),
    // The organization's name is global (Better Auth), read by the pinned id only.
    getDb().organization.findUnique({
      where: { id: context.organizationId },
      select: { name: true },
    }),
  ]);
  return {
    organizationName: organization?.name ?? "",
    logoKey: profile?.logoKey ?? null,
    coverKey: profile?.coverKey ?? null,
    accentColor: profile?.accentColor ?? null,
    contactEmail: profile?.contactEmail ?? null,
    contactPhone: profile?.contactPhone ?? null,
  };
}

export type ToPublicBrandInput = { brand: Brand; organizationId: string };

/** The brand as a public page shows it: image addresses instead of storage keys. */
export function toPublicBrand({ brand, organizationId }: ToPublicBrandInput): PublicBrand {
  return {
    organizationName: brand.organizationName,
    logoUrl: brand.logoKey ? brandImageUrl({ organizationId, kind: "logo" }) : null,
    coverUrl: brand.coverKey ? brandImageUrl({ organizationId, kind: "cover" }) : null,
    accentColor: brand.accentColor,
    contactEmail: brand.contactEmail,
    contactPhone: brand.contactPhone,
  };
}

/** The public address of the brand's logo or cover (`/brand/<organizationId>/<kind>`). */
export function brandImageUrl({
  organizationId,
  kind,
}: {
  organizationId: string;
  kind: BrandImageKind;
}): string {
  return `${getEnv().WEB_ORIGIN}/brand/${organizationId}/${kind}`;
}

/** The stored key of an organization's logo or cover, for the public image route. */
export async function brandImageKey({
  organizationId,
  kind,
}: {
  organizationId: string;
  kind: BrandImageKind;
}): Promise<string | null> {
  const row = await getDb().organizationProfile.findUnique({
    where: { organizationId },
    select: { logoKey: true, coverKey: true },
  });
  if (!row) return null;
  return kind === "logo" ? row.logoKey : row.coverKey;
}

type CheckBrandInput = {
  context: Pick<OperationContext, "actor">;
  input: OrganizationProfileUpdateInput;
  current: Pick<OrganizationProfileDto, "logoKey" | "coverKey"> | null;
};

/** Images are the caller's uploads (ADR 0063) and the accent is readable on white. */
export function checkBrand({ context, input, current }: CheckBrandInput): Result<true> {
  for (const [path, key, was] of [
    ["logoKey", input.logoKey, current?.logoKey],
    ["coverKey", input.coverKey, current?.coverKey],
  ] as const) {
    const image = checkImageKey({ context, key, current: was, path });
    if (!image.ok) return image;
  }
  if (input.accentColor && contrastOnWhite({ hex: input.accentColor }) < MIN_ACCENT_CONTRAST) {
    const message = "The colour is too light to read on white; pick a darker one";
    return invalid({ message, issues: [{ path: "accentColor", message }] });
  }
  return ok({ value: true });
}
