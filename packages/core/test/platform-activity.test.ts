import { getDb } from "@bibi/db";
import { createId } from "@paralleldrive/cuid2";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createPlatformContext, createPlatformOperations, executePlatform } from "../src/index";
import { errorCode, unwrap } from "./helpers";

const ops = createPlatformOperations({ listCompatibleModels: async () => [] });
const admin = createPlatformContext({
  actor: { type: "user", userId: `admin_${createId()}` },
  platformRole: "superadmin",
});
const orgId = `org_${createId()}`;
const userId = `user_${createId()}`;
const signedInAt = new Date("2004-04-04T09:00:00Z");

beforeAll(async () => {
  const db = getDb();
  await db.organization.create({
    data: { id: orgId, name: "Quiet venue", slug: orgId, createdAt: signedInAt },
  });
  await db.user.create({ data: { id: userId, name: "Owner", email: `${userId}@example.com` } });
  await db.member.create({
    data: { id: createId(), organizationId: orgId, userId, role: "admin", createdAt: signedInAt },
  });
  await db.session.create({
    data: {
      id: createId(),
      token: createId(),
      userId,
      createdAt: signedInAt,
      expiresAt: new Date("2004-04-11T09:00:00Z"),
    },
  });
  await db.auditLog.createMany({
    data: [
      { organizationId: orgId, actorType: "USER", operation: "venue.create" },
      { organizationId: orgId, actorType: "SYSTEM", operation: "job.run" },
    ],
  });
});

afterAll(async () => {
  await getDb().auditLog.deleteMany({ where: { organizationId: orgId } });
  await getDb().organization.deleteMany({ where: { id: orgId } });
  await getDb().user.deleteMany({ where: { id: userId } });
});

describe("organizationActivity.list platform operation (ADR 0126)", () => {
  it("counts members, the last sign-in and changes by people, not the system", async () => {
    const input = { organizationIds: [orgId] };
    const result = await executePlatform({
      operation: ops.listOrganizationActivity,
      input,
      context: admin,
    });
    const [item] = unwrap({ result }).items;
    expect(item).toMatchObject({ organizationId: orgId, members: 1, ordersCreated: 0, changes: 1 });
    expect(item?.lastSignInAt).toEqual(signedInAt);
  });

  it("refuses an empty window", async () => {
    const input = { from: new Date(2000), to: new Date(1000) };
    const result = await executePlatform({
      operation: ops.listOrganizationActivity,
      input,
      context: admin,
    });
    expect(errorCode({ result })).toBe("VALIDATION");
  });
});
