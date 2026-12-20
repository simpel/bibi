import { getDb } from "@bibi/db";
import { createId } from "@paralleldrive/cuid2";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";
import {
  createPlatformContext,
  createPlatformOperations,
  definePlatformOperation,
  executePlatform,
  PLATFORM_MCP_OPERATIONS,
} from "../src/index";
import { errorCode, unwrap } from "./helpers";

const ops = createPlatformOperations({ listCompatibleModels: async () => [] });
const admin = createPlatformContext({
  actor: { type: "user", userId: `admin_${createId()}` },
  platformRole: "superadmin",
});
const nonAdmin = createPlatformContext({
  actor: { type: "user", userId: `user_${createId()}` },
  platformRole: null,
});

// A day long ago that no other test writes users into.
const from = new Date("2002-02-02T00:00:00Z");
const to = new Date("2002-02-03T00:00:00Z");
const ids = {
  early: `user_${createId()}`,
  late: `user_${createId()}`,
  outside: `user_${createId()}`,
};
const orgId = `org_${createId()}`;

beforeAll(async () => {
  const db = getDb();
  const user = ({ id, at }: { id: string; at: string }) => ({
    id,
    name: id,
    email: `${id}@example.com`,
    createdAt: new Date(at),
  });
  await db.user.createMany({
    data: [
      user({ id: ids.early, at: "2002-02-02T08:00:00Z" }),
      user({ id: ids.late, at: "2002-02-02T20:00:00Z" }),
      user({ id: ids.outside, at: "2002-02-03T00:00:00Z" }),
    ],
  });
  await db.organization.create({
    data: { id: orgId, name: "Venue", slug: orgId, createdAt: new Date("2002-02-02T08:01:00Z") },
  });
  await db.member.create({
    data: {
      id: createId(),
      organizationId: orgId,
      userId: ids.early,
      role: "admin",
      createdAt: from,
    },
  });
});

afterAll(async () => {
  await getDb().organization.deleteMany({ where: { id: orgId } });
  await getDb().user.deleteMany({ where: { id: { in: Object.values(ids) } } });
});

describe("signup.list platform operation (ADR 0126)", () => {
  it("lists users created in the range, newest first, with their organizations", async () => {
    const result = await executePlatform({
      operation: ops.listSignups,
      input: { from, to },
      context: admin,
    });
    const value = unwrap({ result });
    expect(value.items.map((item) => item.userId)).toEqual([ids.late, ids.early]);
    expect(value.total).toBe(2);
    expect(value.newOrganizations).toBeGreaterThanOrEqual(1);
    const [organization] = value.items[1]?.organizations ?? [];
    expect(organization).toMatchObject({ organizationId: orgId, role: "admin" });
  });

  it("caps the items but still counts them all", async () => {
    const input = { from, to, limit: 1 };
    const value = unwrap({
      result: await executePlatform({ operation: ops.listSignups, input, context: admin }),
    });
    expect(value.items).toHaveLength(1);
    expect(value.total).toBe(2);
  });

  it("refuses non-admins and an empty range", async () => {
    const denied = await executePlatform({
      operation: ops.listSignups,
      input: {},
      context: nonAdmin,
    });
    expect(errorCode({ result: denied })).toBe("FORBIDDEN");
    const input = { from: to, to: from };
    const empty = await executePlatform({ operation: ops.listSignups, input, context: admin });
    expect(errorCode({ result: empty })).toBe("VALIDATION");
  });

  it("serves only queries on MCP", () => {
    expect(PLATFORM_MCP_OPERATIONS.every((operation) => operation.kind === "query")).toBe(true);
    const define = () =>
      definePlatformOperation({
        name: "test.write",
        kind: "command",
        description: "",
        input: z.object({}),
        output: z.object({}),
        mcp: true,
        handler: async () => ({ ok: true, value: {} }),
      });
    expect(define).toThrow(/Only queries/);
  });
});
