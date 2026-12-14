import { withCommitBoundAnalytics } from "../analytics/track-event";
import { ok, type Result } from "../errors/result";
import { captureChangedOrders } from "../features/order-version/capture-changed";
import type { ExecuteContext } from "./context";
import { parseWith } from "./parse-with";
import { Rollback } from "./rollback";
import { transactionOptions } from "./transaction-options";
import type { AnyOperation, RecordedChange } from "./types";
import { writeAudit } from "./write-audit";

export type RunCommandInput = { operation: AnyOperation; input: unknown; context: ExecuteContext };

/** One transaction: the handler, output validation, order versions and audit rows. */
function commit({ operation, input, context }: RunCommandInput): Promise<unknown> {
  return context.db.$transaction(async (tx) => {
    const changes: RecordedChange[] = [];
    const recordChange = ({ operation, entityType, entityId, before, after }: RecordedChange) => {
      changes.push({ operation, entityType, entityId, before, after });
    };
    const result = await operation.handler({
      input,
      context: { ...context, db: tx, recordChange },
    });
    const parsed = result.ok
      ? parseWith({ schema: operation.output, data: result.value, side: "output" })
      : result;
    if (!parsed.ok) throw new Rollback({ result: parsed });
    // Order versions follow every content change, on every surface (ADR 0116).
    const db = { ...context, db: tx };
    await captureChangedOrders({ context: db, entityType: operation.entityType, changes });
    await writeAudit({ db: tx, operation, actor: context.actor, changes, output: parsed.value });
    return parsed.value;
  }, transactionOptions({ operation }));
}

/**
 * Handler, output validation, order versions and audit rows commit or roll back together, and
 * analytics tracked inside the transaction are sent only once it committed.
 */
export async function runCommand({
  operation,
  input,
  context,
}: RunCommandInput): Promise<Result<unknown>> {
  try {
    const value = await withCommitBoundAnalytics({
      fn: () => commit({ operation, input, context }),
    });
    return ok({ value });
  } catch (error) {
    if (error instanceof Rollback) return error.result;
    throw error;
  }
}
