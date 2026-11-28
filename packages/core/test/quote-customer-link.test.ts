import { getDb } from "@bibi/db";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ok } from "../src/errors/result";
import {
  acceptPublicQuote,
  createSystemContext,
  declinePublicQuote,
  type ExecuteContext,
  execute,
  expireOverdueQuotes,
  getQuoteLink,
  type PublicQuoteDto,
  type QuoteMailMessage,
  remindQuotes,
  requestPublicQuoteChanges,
  reviseQuote,
  runQuoteCustomer,
  sendQuote,
  setQuoteMailer,
  updateOrganizationProfile,
  updateQuote,
  viewPublicQuote,
} from "../src/index";
import { errorCode, unwrap } from "./helpers";
import { makeReaders } from "./notification-helpers";
import { draftQuote } from "./quote-helpers";

type Ctx = { context: ExecuteContext };

const DAY_MS = 86_400_000;

let sent: QuoteMailMessage[] = [];

beforeEach(() => {
  sent = [];
  setQuoteMailer({
    mailer: async (message) => {
      sent.push(message);
      return ok({ value: true });
    },
  });
});

afterEach(() => setQuoteMailer({ mailer: undefined }));

/** A sent quote whose order's contact has an email; returns its page token. */
async function sentQuote({ validUntil = null }: { validUntil?: Date | null } = {}) {
  const setup = await draftQuote();
  const { context, order, quote } = setup;
  const db = getDb();
  const row = await db.order.findUniqueOrThrow({ where: { id: order.id } });
  await db.contact.update({
    where: { id: row.contactId ?? "" },
    data: { email: "anna@example.com" },
  });
  const terms = { id: quote.id, validUntil };
  unwrap({ result: await execute({ operation: updateQuote, input: terms, context }) });
  unwrap({ result: await execute({ operation: sendQuote, input: { id: quote.id }, context }) });
  const stored = await db.quote.findUniqueOrThrow({ where: { id: quote.id } });
  return { ...setup, token: stored.publicToken ?? "" };
}

const page = async ({ token }: { token: string }) =>
  unwrap({
    result: await runQuoteCustomer({ operation: viewPublicQuote, input: { token } }),
  }) as PublicQuoteDto;

describe("sending a quote by link (ADR 0124)", () => {
  it("defaults the validity, makes a page and mails the contact", async () => {
    const { context, quote, token } = await sentQuote();
    expect(token).toHaveLength(43);
    const sentQuoteRow = await getDb().quote.findUniqueOrThrow({ where: { id: quote.id } });
    const validFor = (sentQuoteRow.validUntil?.getTime() ?? 0) - Date.now();
    expect(validFor).toBeGreaterThan(6 * DAY_MS);
    expect(validFor).toBeLessThan(8 * DAY_MS);
    expect(sent.map((m) => [m.kind, m.to])).toEqual([["sent", "anna@example.com"]]);
    expect(sent[0]?.quoteUrl).toContain(`/quote/${token}`);
    const link = unwrap({
      result: await execute({ operation: getQuoteLink, input: { id: quote.id }, context }),
    });
    expect(link.url).toBe(sent[0]?.quoteUrl);
    expect(JSON.stringify(quote)).not.toContain(token);
  });

  it("refuses a validity past the organization's days and sends without mail on request", async () => {
    const { context, quote } = await draftQuote();
    const far = { id: quote.id, validUntil: new Date(Date.now() + 9 * DAY_MS) };
    unwrap({ result: await execute({ operation: updateQuote, input: far, context }) });
    const refused = await execute({ operation: sendQuote, input: { id: quote.id }, context });
    expect(errorCode({ result: refused })).toBe("VALIDATION");
    const days = { quoteValidityDays: 10 };
    unwrap({
      result: await execute({ operation: updateOrganizationProfile, input: days, context }),
    });
    const input = { id: quote.id, notify: false };
    unwrap({ result: await execute({ operation: sendQuote, input, context }) });
    expect(sent).toEqual([]);
  });
});

describe("the customer answers on the quote page (ADR 0124)", () => {
  it("accepts once, with a name, and tells the order's people", async () => {
    const { context, quote, token, erik } = await sentQuote();
    await makeReaders({ context, userIds: [erik] });
    expect(await page({ token })).toMatchObject({ state: "OPEN", lines: [{ name: "Lunch" }] });
    const input = { token, name: "Anna Berg", acceptTerms: true as const };
    const answered = unwrap({
      result: await runQuoteCustomer({ operation: acceptPublicQuote, input }),
    }) as PublicQuoteDto;
    expect(answered).toMatchObject({ state: "ACCEPTED", acceptedByName: "Anna Berg" });
    const row = await getDb().quote.findUniqueOrThrow({ where: { id: quote.id } });
    expect(row).toMatchObject({ acceptanceMethod: "CUSTOMER_LINK", acceptedBy: null });
    const again = await runQuoteCustomer({ operation: acceptPublicQuote, input });
    expect(errorCode({ result: again })).toBe("CONFLICT");
    const told = await getDb().notification.findMany({
      where: { organizationId: context.organizationId, kind: "QUOTE_ANSWERED" },
    });
    expect(told.map((n) => n.recipientUserId)).toContain(erik);
  });

  it("asks for changes with a message, and declines with a reason", async () => {
    const first = await sentQuote();
    const changes = { token: first.token, message: "Move the coffee to 14:30" };
    unwrap({
      result: await runQuoteCustomer({
        ...{ operation: requestPublicQuoteChanges, input: changes },
      }),
    });
    expect(await page({ token: first.token })).toMatchObject({
      state: "CHANGES_REQUESTED",
      customerMessage: "Move the coffee to 14:30",
    });
    const second = await sentQuote();
    const decline = { token: second.token, reason: "Too expensive" };
    unwrap({
      result: await runQuoteCustomer({
        ...{ operation: declinePublicQuote, input: decline },
      }),
    });
    expect(await page({ token: second.token })).toMatchObject({ state: "DECLINED" });
  });

  it("answers only the newest version; an older link points to it", async () => {
    const { context, quote, token } = await sentQuote();
    const next = unwrap({
      result: await execute({ operation: reviseQuote, input: { id: quote.id }, context }),
    });
    unwrap({ result: await execute({ operation: sendQuote, input: { id: next.id }, context }) });
    const old = await page({ token });
    expect(old.state).toBe("SUPERSEDED");
    expect(old.newerUrl).toBe(sent.at(-1)?.quoteUrl);
    const input = { token, name: "Anna Berg", acceptTerms: true as const };
    const refused = await runQuoteCustomer({ operation: acceptPublicQuote, input });
    expect(errorCode({ result: refused })).toBe("CONFLICT");
  });

  it("refuses a pick that is not on the quote, and two answers at once", async () => {
    const { token } = await sentQuote();
    const picked = { token, name: "Anna Berg", acceptTerms: true as const, chosenLineIds: ["x"] };
    const foreign = await runQuoteCustomer({ operation: acceptPublicQuote, input: picked });
    expect(errorCode({ result: foreign })).toBe("VALIDATION");
    const accept = { token, name: "Anna Berg", acceptTerms: true as const };
    const results = await Promise.all([
      runQuoteCustomer({ operation: acceptPublicQuote, input: accept }),
      runQuoteCustomer({ operation: declinePublicQuote, input: { token } }),
    ]);
    expect(results.filter((result) => result.ok)).toHaveLength(1);
  });

  it("is NOT_FOUND for an unknown token", async () => {
    const token = "x".repeat(43);
    const result = await runQuoteCustomer({ operation: viewPublicQuote, input: { token } });
    expect(errorCode({ result })).toBe("NOT_FOUND");
  });
});

describe("reminder and expiry jobs (ADR 0124)", () => {
  const system = ({ context }: Ctx) =>
    createSystemContext({ organizationId: context.organizationId });

  it("reminds once two days before the validity ends", async () => {
    const { context, quote } = await sentQuote();
    await getDb().quote.update({
      where: { id: quote.id },
      data: {
        validUntil: new Date(Date.now() + 1.5 * DAY_MS),
        statusChangedAt: new Date(Date.now() - 5 * DAY_MS),
      },
    });
    sent = [];
    const first = unwrap({
      result: await execute({ operation: remindQuotes, input: {}, context: system({ context }) }),
    });
    expect(first.ids).toEqual([quote.id]);
    expect(sent.map((m) => m.kind)).toEqual(["reminder"]);
    const second = unwrap({
      result: await execute({ operation: remindQuotes, input: {}, context: system({ context }) }),
    });
    expect(second.ids).toEqual([]);
  });

  it("reminds nobody about a quote sent without email", async () => {
    const { context, quote } = await draftQuote();
    const input = { id: quote.id, notify: false };
    unwrap({ result: await execute({ operation: sendQuote, input, context }) });
    await getDb().quote.update({
      where: { id: quote.id },
      data: {
        validUntil: new Date(Date.now() + 1.5 * DAY_MS),
        statusChangedAt: new Date(Date.now() - 5 * DAY_MS),
      },
    });
    const reminded = unwrap({
      result: await execute({ operation: remindQuotes, input: {}, context: system({ context }) }),
    });
    expect(reminded.ids).not.toContain(quote.id);
  });

  it("skips a quote sent with two days or less, and expires overdue quotes", async () => {
    const short = new Date(Date.now() + 1.5 * DAY_MS);
    const { context, quote } = await sentQuote({ validUntil: short });
    const reminded = unwrap({
      result: await execute({ operation: remindQuotes, input: {}, context: system({ context }) }),
    });
    expect(reminded.ids).not.toContain(quote.id);
    await getDb().quote.update({
      where: { id: quote.id },
      data: { validUntil: new Date(Date.now() - 60_000) },
    });
    const expired = unwrap({
      result: await execute({
        ...{ operation: expireOverdueQuotes, input: {}, context: system({ context }) },
      }),
    });
    expect(expired.ids).toEqual([quote.id]);
  });
});

describe("the organization's brand (ADR 0124)", () => {
  it("refuses an accent colour too light to read on white and an image not uploaded", async () => {
    const { context } = await draftQuote();
    const input = { accentColor: "#ffff00" };
    const result = await execute({ operation: updateOrganizationProfile, input, context });
    expect(errorCode({ result })).toBe("VALIDATION");
    const logo = { logoKey: "someone-else/logo" };
    const foreign = await execute({ operation: updateOrganizationProfile, input: logo, context });
    expect(errorCode({ result: foreign })).toBe("VALIDATION");
  });
});
