import { RunSheetContentSchema } from "../../features/run-sheet/schema";
import type { ExecuteContext } from "../../operations/context";
import { checkDemoBoard } from "./board-checks";
import { checkDemoBrand } from "./brand-checks";
import { checkDemoConfig } from "./config-checks";
import { checkDemoDining } from "./dining-checks";
import { checkDemoFinance } from "./finance-checks";
import { checkDemoFloorPlans } from "./floor-plan-checks";
import { checkDemoHours } from "./hours-checks";
import { checkDemoOrders } from "./order-checks";
import { checkDemoPipeline } from "./pipeline-checks";
import { reconcileProjections } from "./reconcile-checks";
import { checkDemoRunSheets } from "./run-sheet-checks";
import { checkDemoTimeZones } from "./time-zone-checks";
import type { DemoOrg, DemoPublishedRunSheet } from "./types";

export type CheckShowcaseOrgInput = { context: ExecuteContext; org: DemoOrg };

type OneInput = CheckShowcaseOrgInput & { wanted: DemoPublishedRunSheet };

const rowsOf = ({ content }: { content: unknown }) => {
  const parsed = RunSheetContentSchema.safeParse(content);
  return parsed.success ? parsed.data.rows : [];
};

/**
 * One published run sheet: a published, unblocked version with item rows and counted needs, and,
 * when the data files revise it, a newer current version measured against it with a ★ change.
 */
async function publishedFailures({ context, org, wanted }: OneInput): Promise<string[]> {
  const label = `${org.slug}: ${wanted.runSheet} of ${wanted.order}`;
  const order = org.orders.find((candidate) => candidate.ref === wanted.order);
  const versions = await context.db.runSheet.findMany({
    where: { runSheetDefinition: { name: wanted.runSheet }, order: { title: order?.title ?? "" } },
    orderBy: { version: "asc" },
  });
  const published = versions.find((row) => row.publishedAt);
  if (!published) return [`${label} has no published version`];
  const rows = rowsOf({ content: published.content });
  const failures: string[] = [];
  if (published.blocked) failures.push(`${label} was published blocked`);
  if (!rows.some((row) => row.kind === "ITEM")) failures.push(`${label} has no item rows`);
  if (!rows.some((row) => row.kind === "REQUIREMENT")) failures.push(`${label} counts no needs`);
  if (!wanted.revise) return failures;
  const current = versions.find((row) => row.current);
  const changes = Array.isArray(current?.changes) ? current.changes.length : 0;
  if (!current || current.baseVersion !== published.version || changes === 0) {
    failures.push(`${label} has no revision with a change after its published version`);
  }
  return failures;
}

/**
 * The small set of checks for an organization made for screenshots (`checkScope: "showcase"`,
 * `docs/demo-seed.md`): row counts, the venue, floor plans and table booking, the pipeline, the
 * orders per status and on the board, invoices, generated and published run sheets and every
 * projection. The scenario checks written for Lindholmen's names do not run here.
 */
export async function checkShowcaseOrg({ context, org }: CheckShowcaseOrgInput): Promise<string[]> {
  const input = { context, org };
  const checks = [
    checkDemoConfig,
    checkDemoFloorPlans,
    checkDemoDining,
    checkDemoTimeZones,
    checkDemoBrand,
    checkDemoHours,
    checkDemoPipeline,
    checkDemoOrders,
    checkDemoBoard,
    checkDemoFinance,
    checkDemoRunSheets,
  ];
  const failures: string[] = [];
  for (const check of checks) failures.push(...(await check(input)));
  for (const wanted of org.publishedRunSheets ?? []) {
    failures.push(...(await publishedFailures({ ...input, wanted })));
  }
  if (!org.publishedRunSheets?.length) failures.push(`${org.slug}: no published run sheet`);
  failures.push(...(await reconcileProjections({ context })));
  return failures;
}
