import { z } from "zod";
import { PhoneSchema } from "../../shared/phone";
import { checkPostalCode } from "../../shared/postal-code";
import { WebsiteSchema } from "../../shared/website";
import { TimeZoneSchema } from "../../time/time-zone";

/** Where the organization is in its first setup (ADR 0061). */
export const SETUP_STATUSES = ["PENDING", "COMPLETED", "SKIPPED"] as const;

export const SetupStatusSchema = z
  .enum(SETUP_STATUSES)
  .describe("PENDING until an admin activates (COMPLETED) or skips (SKIPPED) the first setup");

/** Days an archived record is kept before it is deleted (ADR 0118): 1 to 180, 90 by default. */
export const ArchiveRetentionDaysSchema = z
  .number()
  .int()
  .min(1)
  .max(180)
  .describe(
    "Days an archived record is kept before it is deleted for good (1 to 180). Money records " +
      "and orders with money are never deleted (ADR 0118)",
  );

/** Days a sent quote is valid by default and at most (ADR 0124): 1 to 90, 7 by default. */
export const QuoteValidityDaysSchema = z
  .number()
  .int()
  .min(1)
  .max(90)
  .describe(
    "Days a sent quote stays valid (1 to 90): the default validity when a quote is sent " +
      "without one, and the longest one allowed",
  );

const ImageKeySchema = z.string().trim().min(1).max(512);

/** The organization's own facts (ADR 0061): setup status, legal and contact data, address. */
export const OrganizationProfileSchema = z.object({
  id: z.string().nullable().describe("null until the profile row exists"),
  setupStatus: SetupStatusSchema,
  legalName: z.string().nullable(),
  orgNumber: z.string().nullable(),
  streetAddress: z.string().nullable(),
  postalCode: z.string().nullable(),
  city: z.string().nullable(),
  country: z.string().describe("ISO 3166-1 alpha-2"),
  website: z.string().nullable(),
  contactEmail: z.string().nullable(),
  contactPhone: z.string().nullable(),
  timeZone: z
    .string()
    .describe("IANA zone of order-level times and the default of every venue (ADR 0064)"),
  emailDomain: z
    .string()
    .nullable()
    .describe("Email domain whose verified users are offered to join as members (ADR 0078)"),
  domainJoin: z
    .boolean()
    .describe("Domain join on: takes effect only while emailDomain is set (ADR 0078)"),
  archiveRetentionDays: ArchiveRetentionDaysSchema,
  quoteValidityDays: QuoteValidityDaysSchema,
  logoKey: z
    .string()
    .nullable()
    .describe("Brand logo on public pages and customer emails (ADR 0124); read with file.get"),
  coverKey: z.string().nullable().describe("Brand cover image on public pages; read with file.get"),
  accentColor: z.string().nullable().describe("Brand accent colour #rrggbb; null = the default"),
});

export const OrganizationProfileGetInputSchema = z.object({});

const text = ({ max }: { max: number }) => z.string().trim().min(1).max(max).nullish();

/** The update fields without the cross-field rules, for `.pick` (refined objects refuse it). */
export const OrganizationProfileUpdateFieldsSchema = z.object({
  legalName: text({ max: 200 }).describe("Registered company name"),
  orgNumber: text({ max: 40 }).describe("Organization number, e.g. 556000-0000"),
  streetAddress: text({ max: 200 }),
  postalCode: text({ max: 20 }).describe("Postal code in the country's format, e.g. 412 50 (SE)"),
  city: text({ max: 100 }),
  country: z.string().length(2).toUpperCase().optional().describe("ISO 3166-1 alpha-2"),
  website: WebsiteSchema.nullish(),
  contactEmail: z.email().max(200).nullish(),
  contactPhone: PhoneSchema.nullish(),
  timeZone: TimeZoneSchema.optional().describe(
    "IANA zone, e.g. Europe/Stockholm: changes how times display and are entered, never a stored time",
  ),
  archiveRetentionDays: ArchiveRetentionDaysSchema.optional(),
  quoteValidityDays: QuoteValidityDaysSchema.optional(),
  logoKey: ImageKeySchema.nullish().describe("Key from file.upload; null removes the logo"),
  coverKey: ImageKeySchema.nullish().describe("Key from file.upload; null removes the cover"),
  accentColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "A colour as #rrggbb")
    .nullish()
    .describe("Refused when it has less than 4.5:1 contrast on white; null = the default"),
});

/** The postal code must match the country's format (`shared/postal-code.ts`). */
export const OrganizationProfileUpdateInputSchema =
  OrganizationProfileUpdateFieldsSchema.superRefine((value, ctx) =>
    checkPostalCode({
      postalCode: value.postalCode,
      country: value.country,
      path: "postalCode",
      ctx,
    }),
  );

export const OrganizationProfileSetSetupStatusInputSchema = z.object({
  setupStatus: SetupStatusSchema,
});

export const OrganizationProfileSetDomainJoinInputSchema = z.object({
  enabled: z
    .boolean()
    .describe(
      "true: verified users with the organization's email domain are offered to join as members " +
        "when they sign in; false: they need an invitation",
    ),
});

export type SetupStatus = z.infer<typeof SetupStatusSchema>;
export type OrganizationProfileDto = z.infer<typeof OrganizationProfileSchema>;
export type OrganizationProfileUpdateInput = z.infer<typeof OrganizationProfileUpdateInputSchema>;
export type OrganizationProfileSetDomainJoinInput = z.infer<
  typeof OrganizationProfileSetDomainJoinInputSchema
>;
