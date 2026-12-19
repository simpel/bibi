import { fromUnknown } from "../errors/from-unknown";
import { err, ok, type Result } from "../errors/result";
import type { ExecuteContext } from "../operations/context";
import { conflict } from "../shared/errors";

export type ConsumeApprovalTokenInput = {
  /** The confirming user's context: the row is scoped to its organization and stamped with its actor. */
  context: Pick<ExecuteContext, "db" | "organizationId">;
  /** The verified token's `jti`. */
  tokenId: string;
  /** The verified token's expiry; the row is purged after it. */
  expiresAt: Date;
};

const isUniqueViolation = ({ error }: { error: unknown }) =>
  (error as { code?: unknown } | null)?.code === "P2002";

/**
 * Spends an assistant approval token once (apps/mcp approval flow, ADR 0007). The insert is
 * committed on its own, before the approved operation runs: a second redemption, from this or any
 * other web process, hits the unique `tokenId` and gets `CONFLICT`, and a failed operation does
 * not give the token back. Call it only after the token's signature and binding are verified.
 */
export async function consumeApprovalToken({
  context,
  tokenId,
  expiresAt,
}: ConsumeApprovalTokenInput): Promise<Result<true>> {
  try {
    await context.db.consumedApprovalToken.create({
      data: { organizationId: context.organizationId, tokenId, expiresAt },
      select: { id: true },
    });
    return ok({ value: true });
  } catch (error) {
    if (isUniqueViolation({ error })) return conflict({ message: "Approval already used" });
    return err({ error: fromUnknown({ error }) });
  }
}
