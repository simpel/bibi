import { createDb, getDb } from "@bibi/db";
import { createId } from "@paralleldrive/cuid2";
import { afterAll, describe, expect, it } from "vitest";
import { consumeApprovalToken } from "../src/approval/consume-approval-token";
import { purgeConsumedApprovals } from "../src/approval/purge-consumed-operation";
import { createExecuteContext, createSystemContext, execute } from "../src/index";
import { errorCode, testContext, unwrap } from "./helpers";

const later = () => new Date(Date.now() + 600_000);
// A second client with its own pool stands in for another web process.
const otherProcess = createDb();
afterAll(() => otherProcess.$disconnect());

type OnOtherProcessInput = { context: ReturnType<typeof testContext> };

const onOtherProcess = ({ context }: OnOtherProcessInput) =>
  createExecuteContext({ ...context, db: otherProcess });

describe("consumeApprovalToken", () => {
  it("spends a token once and refuses it on another process", async () => {
    const context = testContext();
    const tokenId = createId();
    const first = await consumeApprovalToken({ context, tokenId, expiresAt: later() });
    expect(first.ok).toBe(true);
    const again = await consumeApprovalToken({ context, tokenId, expiresAt: later() });
    expect(errorCode({ result: again })).toBe("CONFLICT");
    const elsewhere = await consumeApprovalToken({
      context: onOtherProcess({ context }),
      tokenId,
      expiresAt: later(),
    });
    expect(!elsewhere.ok && elsewhere.error.message).toBe("Approval already used");
    const row = await context.db.consumedApprovalToken.findFirst({ where: { tokenId } });
    expect(row).toMatchObject({ organizationId: context.organizationId });
    expect(row?.createdBy).toBe(context.actor.userId);
  });

  it("lets exactly one of two concurrent redemptions through", async () => {
    const context = testContext();
    const tokenId = createId();
    const results = await Promise.all([
      consumeApprovalToken({ context, tokenId, expiresAt: later() }),
      consumeApprovalToken({ context: onOtherProcess({ context }), tokenId, expiresAt: later() }),
    ]);
    expect(results.map((result) => errorCode({ result })).sort()).toEqual(["CONFLICT", null]);
  });
});

describe("approval.purgeConsumed", () => {
  it("deletes only the organization's rows expired over an hour ago, as SYSTEM", async () => {
    const context = testContext();
    const other = testContext();
    const past = new Date(Date.now() - 3_601_000);
    const expired = createId();
    const live = createId();
    const justExpired = createId();
    const otherExpired = createId();
    await consumeApprovalToken({ context, tokenId: expired, expiresAt: past });
    await consumeApprovalToken({ context, tokenId: live, expiresAt: later() });
    const recent = new Date(Date.now() - 1000);
    await consumeApprovalToken({ context, tokenId: justExpired, expiresAt: recent });
    await consumeApprovalToken({ context: other, tokenId: otherExpired, expiresAt: past });
    const system = createSystemContext({ organizationId: context.organizationId });
    const result = await execute({ operation: purgeConsumedApprovals, input: {}, context: system });
    expect(unwrap({ result })).toEqual({ deleted: 1 });
    const left = await getDb().consumedApprovalToken.findMany({
      where: { tokenId: { in: [expired, live, justExpired, otherExpired] } },
      select: { tokenId: true },
    });
    expect(left.map((row) => row.tokenId).sort()).toEqual([live, justExpired, otherExpired].sort());
  });

  it("is refused for a user", async () => {
    const result = await execute({
      operation: purgeConsumedApprovals,
      input: {},
      context: testContext(),
    });
    expect(errorCode({ result })).toBe("FORBIDDEN");
  });
});
