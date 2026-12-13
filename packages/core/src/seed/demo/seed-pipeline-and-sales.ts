import type { ExecuteContext } from "../../operations/context";
import type { DemoRefs } from "./demo-refs";
import { seedDemoComments } from "./seed-comments";
import { disconnectDemoProviders } from "./seed-disconnect";
import { seedDemoFinance } from "./seed-finance";
import { seedDemoInbox } from "./seed-inbox";
import type { DemoCatalog } from "./seed-items";
import { seedDemoPaymentSettings } from "./seed-payment-settings";
import { seedDemoPipeline } from "./seed-pipeline";
import { seedPublishedRunSheets } from "./seed-published-run-sheets";
import { seedDemoRunSheets } from "./seed-run-sheets";
import { seedDemoSales } from "./seed-sales";
import { seedDemoTasks } from "./seed-tasks";
import type { DemoOrg } from "./types";
import type { DemoUserIds } from "./users";

export type PipelineAndSalesInput = {
  context: ExecuteContext;
  org: DemoOrg;
  userIds: DemoUserIds;
  skipPipeline: boolean;
  refs: DemoRefs;
  catalog: DemoCatalog;
};

/**
 * The pipeline, then customers and orders with their money, comments (ADR 0115), tasks (ADR 0117)
 * and run sheets (ADR 0092), some of them published, the deposit rule (ADR 0090), the
 * inbox (ADR 0085), then the revenue accounts (ADR 0077), and last the demo's fake providers are
 * disconnected; without a pipeline (ADR 0044) only customers.
 */
export async function seedPipelineAndSales({ skipPipeline, ...input }: PipelineAndSalesInput) {
  if (!skipPipeline) {
    const pipeline = await seedDemoPipeline({
      context: input.context,
      pipeline: input.org.pipeline,
    });
    if (!pipeline.ok) return pipeline;
  }
  const sales = await seedDemoSales({ ...input, skipPipeline });
  if (!sales.ok || skipPipeline) return sales;
  const comments = await seedDemoComments({
    ...{ context: input.context, userIds: input.userIds },
    ...(input.org.texts ? { texts: input.org.texts } : {}),
  });
  if (!comments.ok) return comments;
  const { context, org, refs, userIds } = input;
  const tasks = await seedDemoTasks({ context, org, refs, userIds });
  if (!tasks.ok) return tasks;
  const runSheets = await seedDemoRunSheets({ context: input.context });
  if (!runSheets.ok) return runSheets;
  const published = await seedPublishedRunSheets({ context, org });
  if (!published.ok) return published;
  const settings = await seedDemoPaymentSettings({ context: input.context, org: input.org });
  if (!settings.ok) return settings;
  const inbox = await seedDemoInbox({ context: input.context, org: input.org });
  if (!inbox.ok) return inbox;
  const finance = await seedDemoFinance({ context: input.context, org: input.org });
  if (!finance.ok) return finance;
  return disconnectDemoProviders({ context: input.context, org: input.org });
}
