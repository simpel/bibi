import type { OperationContext } from "../../operations/types";
import type { SetupStepMark } from "./schema";

type Context = Pick<OperationContext, "db" | "organizationId" | "recordChange">;

/** The step key the `HIDDEN` mark is stored under. */
export const HIDDEN_STEP = "checklist";

export type ChecklistMarks = {
  /** Organization steps, shared by everyone. */
  shared: Map<string, SetupStepMark>;
  /** The caller's own steps. */
  own: Map<string, SetupStepMark>;
  hidden: boolean;
};

/** The organization's marks and the caller's own (spec: setup-checklist). */
export async function loadMarks({
  context,
  userId,
}: {
  context: Pick<OperationContext, "db">;
  userId: string | null;
}): Promise<ChecklistMarks> {
  const rows = await context.db.setupChecklistMark.findMany({
    where: { OR: [{ userId: null }, ...(userId ? [{ userId }] : [])] },
    select: { userId: true, step: true, mark: true },
  });
  const marks: ChecklistMarks = { shared: new Map(), own: new Map(), hidden: false };
  for (const row of rows) {
    if (row.mark === "HIDDEN") marks.hidden = marks.hidden || row.userId !== null;
    else (row.userId ? marks.own : marks.shared).set(row.step, row.mark);
  }
  return marks;
}

type WriteMarkInput = {
  context: Context;
  /** null for an organization step. */
  userId: string | null;
  step: string;
  /** null deletes the mark. */
  mark: SetupStepMark | "HIDDEN" | null;
};

/**
 * Sets or clears one mark, audited on its row. Two partial unique indexes keep one row per step
 * (and member), so a concurrent first mark fails as `CONFLICT` (P2002) rather than doubling it.
 */
export async function writeMark({ context, userId, step, mark }: WriteMarkInput): Promise<void> {
  const before = await context.db.setupChecklistMark.findFirst({
    where: { userId, step },
    select: { id: true, mark: true },
  });
  if (before?.mark === mark) return;
  if (!mark) {
    if (!before) return;
    await context.db.setupChecklistMark.delete({ where: { id: before.id } });
    context.recordChange({ entityId: before.id, before: { step, mark: before.mark } });
    return;
  }
  const row = before
    ? await context.db.setupChecklistMark.update({
        where: { id: before.id },
        data: { mark },
        select: { id: true },
      })
    : await context.db.setupChecklistMark.create({
        data: { organizationId: context.organizationId, userId, step, mark },
        select: { id: true },
      });
  context.recordChange({
    entityId: row.id,
    before: before ? { step, mark: before.mark } : undefined,
    after: { step, mark },
  });
}
