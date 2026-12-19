import { AppError } from "../../errors/app-error";
import { err, ok } from "../../errors/result";
import { loadConfigRow, toBillingConfigDto } from "../billing/config-store";
import { toBillingOrganization } from "../billing/organization-operations";
import { definePlatformOperation } from "../define-platform-operation";
import { SignupListInputSchema, SignupListOutputSchema } from "./schema";

const DAY_MS = 24 * 60 * 60 * 1000;

const ORG_SELECT = { id: true, name: true, slug: true, createdAt: true } as const;

const USER_SELECT = {
  id: true,
  name: true,
  email: true,
  emailVerified: true,
  createdAt: true,
  members: { select: { role: true, organization: { select: ORG_SELECT } } },
} as const;

/** New user accounts in a time range with their organizations (ADR 0126). Read-only. */
export const listSignups = definePlatformOperation({
  name: "signup.list",
  kind: "query",
  description:
    "Users who signed up in a time range (default the last 24 hours), newest first, each with " +
    "their organizations and billing state, plus totals.",
  input: SignupListInputSchema,
  output: SignupListOutputSchema,
  mcp: true,
  handler: async ({ input, context }) => {
    const { db } = context;
    const to = input.to ?? new Date();
    const from = input.from ?? new Date(to.getTime() - DAY_MS);
    if (from >= to) {
      return err({
        error: new AppError({ code: "VALIDATION", message: "`from` must be before `to`" }),
      });
    }
    const createdAt = { gte: from, lt: to };
    const [users, total, newOrganizations] = await Promise.all([
      db.user.findMany({
        where: { createdAt },
        select: USER_SELECT,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: input.limit,
      }),
      db.user.count({ where: { createdAt } }),
      db.organization.count({ where: { createdAt } }),
    ]);
    const orgIds = users.flatMap((user) => user.members.map((m) => m.organization.id));
    const accounts = await db.billingAccount.findMany({
      where: { organizationId: { in: orgIds } },
    });
    const configured = toBillingConfigDto({ row: await loadConfigRow(context) }).configured;
    const now = new Date();
    const items = users.map(({ members, ...user }) => ({
      ...{ userId: user.id, name: user.name, email: user.email },
      ...{ emailVerified: user.emailVerified, createdAt: user.createdAt },
      organizations: members.map(({ role, organization }) => {
        const account = accounts.find((row) => row.organizationId === organization.id) ?? null;
        return { ...toBillingOrganization({ organization, account, configured, now }), role };
      }),
    }));
    return ok({ value: { from, to, total, newOrganizations, items } });
  },
});
