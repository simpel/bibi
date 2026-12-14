import { ok, type Result } from "../../errors/result";
import { updateRequirement } from "../../features/requirement/write-operations";
import { publishRunSheet } from "../../features/run-sheet/publish-operation";
import type { ExecuteContext } from "../../operations/context";
import { execute } from "../../operations/execute";
import { demoTitle } from "./demo-title";
import { missing } from "./seed-fields";
import type { DemoOrg, DemoPublishedRunSheet } from "./types";

export type SeedPublishedRunSheetsInput = { context: ExecuteContext; org: DemoOrg };

type OneInput = { context: ExecuteContext; org: DemoOrg; wanted: DemoPublishedRunSheet };

/** The seeded order of the data files' `ref`, found by its title. */
async function orderIdOf({ context, org, wanted }: OneInput): Promise<Result<string>> {
  const order = org.orders.find((candidate) => candidate.ref === wanted.order);
  if (!order) return missing({ what: `order ${wanted.order}` });
  const row = await context.db.order.findFirst({
    where: { title: demoTitle({ order }) },
    select: { id: true },
  });
  return row ? ok({ value: row.id }) : missing({ what: `order ${wanted.order}` });
}

/** The changed count: the order's requirement on that list value gets its new quantity. */
async function revise({ context, wanted, orderId }: OneInput & { orderId: string }) {
  if (!wanted.revise) return ok({ value: true as const });
  const { list, value, quantity } = wanted.revise;
  const requirement = await context.db.requirement.findFirst({
    where: {
      ...{ orderId, lineId: null, status: "ACTIVE" },
      vocabularyValue: { name: value, vocabulary: { name: list } },
    },
    select: { id: true },
  });
  if (!requirement) return missing({ what: `requirement ${list} ${value} on ${wanted.order}` });
  const input = { id: requirement.id, quantity };
  const updated = await execute({ operation: updateRequirement, input, context });
  return updated.ok ? ok({ value: true as const }) : updated;
}

async function publishOne({ context, org, wanted }: OneInput): Promise<Result<true>> {
  const input = { context, org, wanted };
  const orderId = await orderIdOf(input);
  if (!orderId.ok) return orderId;
  const runSheet = await context.db.runSheet.findFirst({
    where: { orderId: orderId.value, current: true, runSheetDefinition: { name: wanted.runSheet } },
    select: { id: true },
  });
  if (!runSheet) return missing({ what: `run sheet ${wanted.runSheet} on ${wanted.order}` });
  const published = await execute({
    operation: publishRunSheet,
    input: { id: runSheet.id },
    context,
  });
  if (!published.ok) return published;
  return revise({ ...input, orderId: orderId.value });
}

/**
 * ADR 0092: publishes the data files' run sheets to their responsibility (`runSheet.publish`),
 * after every run sheet is generated, then changes a count when asked, so the regenerated next
 * version shows its ★ change against the published one.
 */
export async function seedPublishedRunSheets({
  context,
  org,
}: SeedPublishedRunSheetsInput): Promise<Result<true>> {
  for (const wanted of org.publishedRunSheets ?? []) {
    const done = await publishOne({ context, org, wanted });
    if (!done.ok) return done;
  }
  return ok({ value: true });
}
