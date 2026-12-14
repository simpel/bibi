import type { Result } from "../errors/result";
import type { Actor, OperationKind } from "../operations/types";
import { ANALYTICS_RULES } from "./events";
import { trackEvent } from "./track-event";

export type EmitOperationAnalyticsInput = {
  operation: { name: string; kind: OperationKind };
  input: unknown;
  context: { organizationId?: string; actor: Actor };
  result: Result<unknown>;
};

/**
 * Called by `execute` next to `logOperation`: emits the allowlisted operation's event after a
 * successful run, and `assistant.mutation.approved` for any command an approved AI proposal ran.
 * Synchronous and non-throwing: the `Result` is never affected.
 */
export function emitOperationAnalytics({
  operation,
  input,
  context,
  result,
}: EmitOperationAnalyticsInput): void {
  if (!result.ok) return;
  try {
    const { organizationId, actor } = context;
    const base = { organizationId, userId: actor.userId, actorType: actor.type };
    const rule = ANALYTICS_RULES.get(operation.name);
    const args = { input, output: result.value };
    if (rule && (!rule.when || rule.when(args))) {
      trackEvent({ ...base, event: rule.event, props: rule.props?.(args) });
    }
    if (operation.kind === "command" && actor.type === "ai" && actor.approvedBy) {
      trackEvent({
        ...base,
        event: "assistant.mutation.approved",
        props: { operation: operation.name },
      });
    }
  } catch {
    // Analytics must never break an operation.
  }
}
