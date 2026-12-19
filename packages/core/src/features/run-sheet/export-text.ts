import type { RunSheetComment } from "./schema";

/** A field value as text: lists joined, empty for nothing. */
export function valueText({ value }: { value: unknown }): string {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map((entry) => valueText({ value: entry })).join(", ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export type CommentsTextInput = {
  comments: RunSheetComment[];
  separator: string;
  /** Put before a reply; pdf's built-in font has no arrow. */
  replyMark?: string;
};

/** Comments as one text, oldest first: `Author: body`, a reply marked. */
export function commentsText({ comments, separator, replyMark = "↳ " }: CommentsTextInput): string {
  return comments
    .map((comment) => {
      const author = comment.authorName ? `${comment.authorName}: ` : "";
      return `${comment.reply ? replyMark : ""}${author}${comment.body}`;
    })
    .join(separator);
}

/** A file name part every system accepts: ascii letters (å → a), digits and dashes. */
export function fileSlug({ text }: { text: string }): string {
  const slug = text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || "run-sheet";
}
