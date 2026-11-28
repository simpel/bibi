import type { ActionError } from "@/lib/action-result";

/** The `quotePage.errors` keys a refused answer maps to. */
export type AnswerErrorKey = "conflict" | "validation" | "generic";

/**
 * The customer's words for a refused answer: the version was answered or replaced meanwhile
 * (CONFLICT, also NOT_FOUND), the input was refused (VALIDATION), or anything else.
 */
export function answerErrorKey({ error }: { error: ActionError }): AnswerErrorKey {
  if (error.code === "CONFLICT" || error.code === "NOT_FOUND") return "conflict";
  if (error.code === "VALIDATION") return "validation";
  return "generic";
}
