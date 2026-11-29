import { captureLogs } from "@bibi/logger";
import { describe, expect, it } from "vitest";
import { createUmamiProvider, umamiPayload } from "../src";

type Call = { url: string; init: RequestInit };

function recordingFetch({ status = 200, body = "{}" }: { status?: number; body?: string } = {}) {
  const calls: Call[] = [];
  const fetcher = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(body, { status });
  }) as unknown as typeof fetch;
  return { calls, fetcher };
}

const base = { origin: "https://stats.example.test", websiteId: "site-1", hostname: "app.test" };

describe("umami provider", () => {
  it("posts one event to /api/send with a User-Agent and the property bag", async () => {
    const { calls, fetcher } = recordingFetch();
    const provider = createUmamiProvider({ ...base, fetcher });
    await provider.track({
      event: "order.created",
      organizationId: "org1",
      userId: "user1",
      surface: "web",
      actorType: "user",
      props: { source: "template" },
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe("https://stats.example.test/api/send");
    const headers = calls[0]?.init.headers as Record<string, string>;
    expect(headers["user-agent"]).toMatch(/^Mozilla\/5\.0 \(.*\) AppleWebKit.*Chrome.*Safari/);
    const body = JSON.parse(String(calls[0]?.init.body));
    expect(body).toEqual({
      type: "event",
      payload: {
        website: "site-1",
        hostname: "app.test",
        language: "en",
        url: "/web",
        name: "order.created",
        id: "user1",
        data: { orgId: "org1", surface: "web", actor: "user", source: "template" },
      },
    });
  });

  it("uses the organization as distinct id when there is no user", () => {
    const body = umamiPayload({
      event: { event: "guest.pay.viewed", organizationId: "org1" },
      websiteId: "site-1",
      hostname: "app.test",
    });
    expect(body.payload.id).toBe("org:org1");
    expect(body.payload.data).toEqual({ orgId: "org1", surface: "system", actor: "system" });
  });

  it("logs an event Umami dropped as a bot (200 with beep) and still resolves", async () => {
    const { fetcher } = recordingFetch({ body: '{"beep":"boop"}' });
    const provider = createUmamiProvider({ ...base, fetcher });
    const logs = captureLogs();
    await expect(provider.track({ event: "x.y" })).resolves.toBeUndefined();
    expect(logs.events({ event: "analytics.failed" }).map((line) => line.reason)).toEqual([
      "dropped as bot",
    ]);
    logs.restore();
  });

  it("never rejects: a network error and a non-2xx are dropped", async () => {
    const failing = createUmamiProvider({
      ...base,
      fetcher: (async () => {
        throw new Error("down");
      }) as unknown as typeof fetch,
    });
    await expect(failing.track({ event: "x.y" })).resolves.toBeUndefined();
    const { fetcher } = recordingFetch({ status: 500 });
    await expect(
      createUmamiProvider({ ...base, fetcher }).track({ event: "x.y" }),
    ).resolves.toBeUndefined();
  });
});
