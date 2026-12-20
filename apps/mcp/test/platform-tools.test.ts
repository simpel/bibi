import { createPlatformContext } from "@bibi/core";
import { getDb } from "@bibi/db";
import { createId } from "@paralleldrive/cuid2";
import { afterAll, describe, expect, it } from "vitest";
import { call, connect, testContext } from "./helpers";

const TOOL = "platform_signup_list";
const userId = `user_${createId()}`;
const createdAt = new Date("2003-03-03T10:00:00Z");
const range = { from: "2003-03-03T00:00:00Z", to: "2003-03-04T00:00:00Z" };

const platform = createPlatformContext({
  actor: { type: "user", userId: `admin_${createId()}` },
  platformRole: "superadmin",
});

const toolNames = async ({ client }: { client: Awaited<ReturnType<typeof connect>> }) =>
  (await client.listTools()).tools.map((tool) => tool.name);

afterAll(async () => {
  await getDb().user.deleteMany({ where: { id: userId } });
});

describe("platform tools on MCP (ADR 0126)", () => {
  it("are not listed without a platform context", async () => {
    const client = await connect({ context: testContext() });
    expect(await toolNames({ client })).not.toContain(TOOL);
    expect((await call({ client, name: TOOL, args: range })).isError).toBe(true);
  });

  it("are hidden from the AI actor even with a platform context", async () => {
    const actor = { type: "ai" as const, userId: `user_${createId()}`, conversationId: "c1" };
    const client = await connect({ context: testContext({ actor }), platform });
    expect(await toolNames({ client })).not.toContain(TOOL);
  });

  it("lists every read-only platform tool for a superadmin", async () => {
    const client = await connect({ context: testContext(), platform });
    const names = await toolNames({ client });
    for (const name of [TOOL, "platform_organizationActivity_list", "platform_systemLog_list"]) {
      expect(names).toContain(name);
    }
    expect(names.filter((name) => name.startsWith("platform_"))).toHaveLength(8);
  });

  it("list signups for a superadmin, read-only", async () => {
    const email = `signup-${createId()}@example.com`;
    await getDb().user.create({ data: { id: userId, name: "New Venue", email, createdAt } });
    const client = await connect({ context: testContext(), platform });
    const tool = (await client.listTools()).tools.find((entry) => entry.name === TOOL);
    expect(tool?.annotations?.readOnlyHint).toBe(true);
    const { isError, data } = await call({ client, name: TOOL, args: range });
    expect(isError).toBe(false);
    expect(data.items.map((item: { userId: string }) => item.userId)).toContain(userId);
  });
});
