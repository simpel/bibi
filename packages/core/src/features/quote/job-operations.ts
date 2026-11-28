import { z } from "zod";
import { ok } from "../../errors/result";
import { defineOperation } from "../../operations/define-operation";
import { nowOf } from "../../time/now";
import { mailQuote } from "./mail-message";
import { moveQuote } from "./move-quote";
import { loadQuote } from "./to-quote-dto";

const DAY_MS = 86_400_000;

/** Reminded two days before the validity ends (ADR 0124). */
const REMIND_BEFORE_MS = 2 * DAY_MS;

export const QuoteJobOutputSchema = z.object({
  ids: z.array(z.string()).describe("Quotes this run reminded or expired"),
});

/**
 * Picks SENT quotes whose validity ends within two days, were valid for longer than that when
 * sent, have a page and no reminder yet; marks them and mails each contact after the commit
 * (ADR 0124). Run hourly by the worker as SYSTEM, so each version is reminded at most once.
 */
export const remindQuotes = defineOperation({
  name: "quote.sendReminders",
  kind: "command",
  description: "Remind customers of sent quotes that run out within two days. System only.",
  input: z.object({}),
  output: QuoteJobOutputSchema,
  permission: "quote:write",
  systemOnly: true,
  external: async ({ output, context }) => {
    for (const quoteId of output.ids) await mailQuote({ context, quoteId, kind: "reminder" });
    return ok({ value: output });
  },
  handler: async ({ context }) => {
    const now = nowOf({ context });
    const due = await context.db.quote.findMany({
      where: {
        quoteStatus: "SENT",
        reminderSentAt: null,
        publicToken: { not: null },
        validUntil: { gt: now, lte: new Date(now.getTime() + REMIND_BEFORE_MS) },
      },
      select: { id: true, validUntil: true, statusChangedAt: true },
    });
    // A quote sent with two days or less of validity gets no reminder.
    const ids = due
      .filter(
        (row) =>
          (row.validUntil?.getTime() ?? 0) - row.statusChangedAt.getTime() > REMIND_BEFORE_MS,
      )
      .map((row) => row.id);
    if (ids.length > 0) {
      await context.db.quote.updateMany({
        where: { id: { in: ids } },
        data: { reminderSentAt: now },
      });
      context.recordChange({ entityId: "quotes", after: { reminded: ids.length } });
    }
    return ok({ value: { ids } });
  },
});

/**
 * Expires SENT and SUPERSEDED quotes past their validity (ADR 0022, 0124), as `quote.expire`
 * does one by one. Run hourly by the worker as SYSTEM.
 */
export const expireOverdueQuotes = defineOperation({
  name: "quote.expireOverdue",
  kind: "command",
  description: "Expire sent quotes whose validity has passed. System only.",
  input: z.object({}),
  output: QuoteJobOutputSchema,
  permission: "quote:write",
  systemOnly: true,
  handler: async ({ context }) => {
    const overdue = await context.db.quote.findMany({
      where: {
        quoteStatus: { in: ["SENT", "SUPERSEDED"] },
        validUntil: { lte: nowOf({ context }) },
      },
      select: { id: true },
    });
    const ids: string[] = [];
    for (const { id } of overdue) {
      const before = await loadQuote({ context, id });
      if (!before) continue;
      const moved = await moveQuote({ context, before, to: "EXPIRED" });
      if (!moved.ok) return moved;
      ids.push(id);
    }
    return ok({ value: { ids } });
  },
});
