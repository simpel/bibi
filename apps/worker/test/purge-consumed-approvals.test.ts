import { consumeApprovalToken } from "@bibi/core";
import { getDb } from "@bibi/db";
import { createId } from "@paralleldrive/cuid2";
import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs";
import { purgeConsumedApprovalsJob } from "../src/jobs/purge-consumed-approvals";
import { provisionedOrg } from "./expired-order";

const db = getDb();

describe("approval.purgeConsumed job", () => {
  it("is scheduled nightly", () => {
    expect(JOBS).toContain(purgeConsumedApprovalsJob);
    expect(purgeConsumedApprovalsJob.cron).toBe("45 3 * * *");
  });

  it("deletes expired redeemed tokens and keeps live ones, as SYSTEM", async () => {
    const context = await provisionedOrg();
    const expired = createId();
    const live = createId();
    await consumeApprovalToken({
      context,
      tokenId: expired,
      expiresAt: new Date(Date.now() - 3_601_000),
    });
    await consumeApprovalToken({
      context,
      tokenId: live,
      expiresAt: new Date(Date.now() + 600_000),
    });
    // Only this test's organization: the test database is shared with other suites running now.
    await purgeConsumedApprovalsJob.handler({ db, organizationIds: [context.organizationId] });
    const left = await db.consumedApprovalToken.findMany({
      where: { organizationId: context.organizationId },
      select: { tokenId: true },
    });
    expect(left).toEqual([{ tokenId: live }]);
    const audit = await db.auditLog.findMany({
      where: { organizationId: context.organizationId, operation: "approval.purgeConsumed" },
    });
    expect(audit.map((row) => row.actorType)).toEqual(["SYSTEM"]);
  });
});
