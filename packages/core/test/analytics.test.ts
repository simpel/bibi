import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  type AnalyticsProvider,
  createMemoryProvider,
  type MemoryAnalyticsProvider,
  setAnalytics,
} from "@bibi/analytics";
import { runWithLogContext } from "@bibi/logger";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { z } from "zod";
import { ANALYTICS_RULES } from "../src/analytics/events";
import { appError, defineOperation, err, execute, ok } from "../src/index";
import { testContext } from "./helpers";

let memory: MemoryAnalyticsProvider;

beforeEach(() => {
  memory = createMemoryProvider();
  setAnalytics({ provider: memory });
});

afterEach(() => setAnalytics({ provider: undefined }));

const Empty = z.object({});

/** A command that carries an allowlisted name, so the rule table applies. */
const named = ({ name, fail = false }: { name: string; fail?: boolean }) =>
  defineOperation({
    name,
    kind: "command",
    description: "Test operation",
    input: z.object({ partySize: z.number().optional() }),
    output: Empty,
    permission: "venue:write",
    approval: false,
    handler: async () =>
      fail ? err({ error: appError({ code: "CONFLICT", message: "no" }) }) : ok({ value: {} }),
  });

describe("operation analytics", () => {
  it("emits the allowlisted event with organization, user, surface and actor", async () => {
    const context = testContext();
    await runWithLogContext({
      context: { surface: "rest" },
      fn: () =>
        execute({
          operation: named({ name: "reservation.create" }),
          input: { partySize: 6 },
          context,
        }),
    });
    expect(memory.events).toEqual([
      {
        event: "reservation.booked",
        organizationId: context.organizationId,
        userId: context.actor.userId,
        surface: "rest",
        actorType: "user",
        props: { channel: "staff", partySize: "5-8" },
      },
    ]);
  });

  it("emits nothing from CLI scripts such as the demo seed", async () => {
    await runWithLogContext({
      context: { surface: "cli" },
      fn: () =>
        execute({
          operation: named({ name: "order.create" }),
          input: {},
          context: testContext(),
        }),
    });
    expect(memory.events).toEqual([]);
  });

  it("emits nothing for a rejected command or an operation that is not listed", async () => {
    const context = testContext();
    await execute({ operation: named({ name: "order.create", fail: true }), input: {}, context });
    await execute({ operation: named({ name: "test.unlisted" }), input: {}, context });
    expect(memory.events).toEqual([]);
  });

  it("emits assistant.mutation.approved for a command an approved AI proposal ran", async () => {
    const actor = { type: "ai" as const, userId: "user_ai", conversationId: "c", approvedBy: "u" };
    await execute({
      operation: named({ name: "test.unlisted" }),
      input: {},
      context: testContext({ actor }),
    });
    expect(memory.events.map((event) => [event.event, event.props])).toEqual([
      ["assistant.mutation.approved", { operation: "test.unlisted" }],
    ]);
  });

  it("never changes the Result when the provider fails", async () => {
    const broken: AnalyticsProvider = {
      name: "noop",
      track: () => {
        throw new Error("down");
      },
    };
    setAnalytics({ provider: broken });
    const result = await execute({
      operation: named({ name: "order.create" }),
      input: {},
      context: testContext(),
    });
    expect(result.ok).toBe(true);
    setAnalytics({
      provider: { name: "noop", track: () => Promise.reject(new Error("down")) },
    });
    const again = await execute({
      operation: named({ name: "order.create" }),
      input: {},
      context: testContext(),
    });
    expect(again.ok).toBe(true);
  });
});

const ALLOWED_PROPS = new Set([
  "channel",
  "source",
  "outcome",
  "partySize",
  "provider",
  "operation",
]);

function sourceText({ dir }: { dir: string }): string {
  return readdirSync(dir)
    .map((entry) => {
      const path = join(dir, entry);
      return statSync(path).isDirectory() ? sourceText({ dir: path }) : readFileSync(path, "utf8");
    })
    .join("\n");
}

describe("analytics rules", () => {
  it("map only operations that exist", () => {
    const source = sourceText({ dir: join(__dirname, "../src/features") });
    const missing = [...ANALYTICS_RULES.keys()].filter(
      (name) => !source.includes(`name: "${name}"`),
    );
    expect(missing).toEqual([]);
  });

  it("send only coarse primitive props, never guest or customer data", () => {
    const hostile = {
      partySize: 4,
      setupStatus: "COMPLETED",
      kind: "payment.succeeded",
      status: "SUCCEEDED",
      changed: true,
      provider: "swish",
      name: "Anna Svensson",
      email: "anna@example.com",
      phone: "+46701234567",
      booker: { name: "Anna", email: "anna@example.com" },
    };
    for (const [name, rule] of ANALYTICS_RULES) {
      const props = rule.props?.({ input: hostile, output: hostile }) ?? {};
      for (const [key, value] of Object.entries(props)) {
        expect(ALLOWED_PROPS.has(key), `${name}: ${key}`).toBe(true);
        expect(["string", "number", "boolean"]).toContain(typeof value);
      }
      expect(JSON.stringify(props)).not.toMatch(/anna|example\.com|\+46/i);
    }
  });

  it("keeps event names within Umami's 50-character limit", () => {
    for (const rule of ANALYTICS_RULES.values()) expect(rule.event.length).toBeLessThanOrEqual(50);
  });
});
