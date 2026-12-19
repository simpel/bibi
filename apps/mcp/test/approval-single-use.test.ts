import { createExecuteContext, type ExecuteContext } from "@bibi/core";
import { createDb } from "@bibi/db";
import { createId } from "@paralleldrive/cuid2";
import { afterAll, describe, expect, it } from "vitest";
import { call, connect, testContext } from "./helpers";

// A second client with its own pool stands in for another web process: nothing is shared but
// Postgres.
const otherProcess = createDb();
afterAll(() => otherProcess.$disconnect());

async function setup() {
  const userId = `user_${createId()}`;
  const base = testContext({ actor: { type: "user", userId } });
  const ai = testContext({
    organizationId: base.organizationId,
    actor: { type: "ai", userId, conversationId: "conv_single_use" },
  });
  const assistant = await connect({ context: ai });
  const proposal = await call({ client: assistant, name: "venue_create", args: { name: "Once" } });
  return { base, approvalToken: proposal.data.approvalToken as string };
}

type ProcessInput = { context: ExecuteContext };

const onOtherProcess = ({ context }: ProcessInput) =>
  connect({ context: createExecuteContext({ ...context, db: otherProcess }) });

describe("approval_confirm single use across web processes", () => {
  it("refuses a token another process already redeemed", async () => {
    const { base, approvalToken } = await setup();
    const first = await call({
      client: await connect({ context: base }),
      name: "approval_confirm",
      args: { approvalToken },
    });
    expect(first.isError).toBe(false);
    const replay = await call({
      client: await onOtherProcess({ context: base }),
      name: "approval_confirm",
      args: { approvalToken },
    });
    expect(replay).toMatchObject({
      isError: true,
      data: { code: "CONFLICT", message: "Approval already used" },
    });
    expect(await base.db.venue.count()).toBe(1);
  });

  it("runs the operation once when two processes confirm at the same time", async () => {
    const { base, approvalToken } = await setup();
    const clients = [await connect({ context: base }), await onOtherProcess({ context: base })];
    const results = await Promise.all(
      clients.map((client) => call({ client, name: "approval_confirm", args: { approvalToken } })),
    );
    expect(results.map((result) => result.isError).sort()).toEqual([false, true]);
    expect(results.find((result) => result.isError)?.data).toMatchObject({
      code: "CONFLICT",
      message: "Approval already used",
    });
    expect(await base.db.venue.count()).toBe(1);
    expect(await base.db.auditLog.count({ where: { operation: "venue.create" } })).toBe(1);
  });

  it("does not let another organization spend the token", async () => {
    const { base, approvalToken } = await setup();
    const stranger = testContext({ actor: { type: "user", userId: base.actor.userId ?? "" } });
    const refused = await call({
      client: await connect({ context: stranger }),
      name: "approval_confirm",
      args: { approvalToken },
    });
    expect(refused).toMatchObject({ isError: true, data: { code: "FORBIDDEN" } });
    expect(await stranger.db.consumedApprovalToken.count()).toBe(0);
    const confirmed = await call({
      client: await connect({ context: base }),
      name: "approval_confirm",
      args: { approvalToken },
    });
    expect(confirmed.isError).toBe(false);
    expect(await base.db.consumedApprovalToken.count()).toBe(1);
  });
});
