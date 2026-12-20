import { AppError } from "../../errors/app-error";
import { err, ok } from "../../errors/result";
import { definePlatformOperation } from "../define-platform-operation";
import type { PlatformDb } from "../types";
import {
  OrganizationActivityListInputSchema,
  OrganizationActivityListOutputSchema,
} from "./schema";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

type CountsInput = { db: PlatformDb; ids: string[]; from: Date; to: Date };

/** Orders, changes by people or the assistant, and each member's latest session. */
async function loadCounts({ db, ids, from, to }: CountsInput) {
  const createdAt = { gte: from, lt: to };
  const scope = { organizationId: { in: ids }, createdAt };
  const [orders, changes, members] = await Promise.all([
    db.order.groupBy({ by: ["organizationId"], where: scope, _count: { _all: true } }),
    db.auditLog.groupBy({
      by: ["organizationId"],
      where: { ...scope, actorType: { in: ["USER", "AI"] } },
      _count: { _all: true },
    }),
    db.member.findMany({
      where: { organizationId: { in: ids } },
      select: { organizationId: true, userId: true },
    }),
  ]);
  const sessions = await db.session.groupBy({
    by: ["userId"],
    where: { userId: { in: [...new Set(members.map((member) => member.userId))] } },
    _max: { createdAt: true },
  });
  return { orders, changes, members, sessions };
}

type Counts = Awaited<ReturnType<typeof loadCounts>>;

const lastSignIn = ({ counts, organizationId }: { counts: Counts; organizationId: string }) => {
  const userIds = new Set(
    counts.members.filter((m) => m.organizationId === organizationId).map((m) => m.userId),
  );
  const times = counts.sessions
    .filter((row) => userIds.has(row.userId))
    .map((row) => row._max.createdAt?.getTime() ?? 0);
  const latest = Math.max(0, ...times);
  return latest > 0 ? new Date(latest) : null;
};

/** Per-organization usage in a window, to spot signups that never got started (ADR 0126). */
export const listOrganizationActivity = definePlatformOperation({
  name: "organizationActivity.list",
  kind: "query",
  mcp: true,
  description:
    "How much each organization used Bibi in a window (default the last 7 days): members, last " +
    "sign-in, orders created and changes made. Newest organizations first.",
  input: OrganizationActivityListInputSchema,
  output: OrganizationActivityListOutputSchema,
  handler: async ({ input, context }) => {
    const { db } = context;
    const to = input.to ?? new Date();
    const from = input.from ?? new Date(to.getTime() - WEEK_MS);
    if (from >= to) {
      const message = "`from` must be before `to`";
      return err({ error: new AppError({ code: "VALIDATION", message }) });
    }
    const organizations = await db.organization.findMany({
      where: input.organizationIds ? { id: { in: input.organizationIds } } : {},
      select: { id: true, name: true, slug: true, createdAt: true },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: input.limit,
    });
    const ids = organizations.map((org) => org.id);
    const counts = await loadCounts({ db, ids, from, to });
    const countOf = ({ rows, id }: { rows: Counts["orders"]; id: string }) =>
      rows.find((row) => row.organizationId === id)?._count._all ?? 0;
    const items = organizations.map(({ id, ...org }) => ({
      ...{ organizationId: id, ...org },
      members: counts.members.filter((member) => member.organizationId === id).length,
      lastSignInAt: lastSignIn({ counts, organizationId: id }),
      ordersCreated: countOf({ rows: counts.orders, id }),
      changes: countOf({ rows: counts.changes, id }),
    }));
    return ok({ value: { from, to, items } });
  },
});
