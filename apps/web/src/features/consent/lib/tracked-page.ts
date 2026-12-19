/** Path segments that carry a secret (payment, quote and booking links, invitations): never sent. */
const SECRET_AFTER: readonly (readonly string[])[] = [
  ["pay"],
  ["quote"],
  ["book", "manage"],
  ["accept-invitation"],
  ["welcome", "join"],
];

/** Public pages whose title names nothing private; every other page is sent without a title. */
const TITLED = new Set([
  "",
  "support",
  "developers",
  "legal",
  "accessibility",
  "login",
  "sign-up",
  "book",
]);

const LOCALE = /^(sv|en)$/;

const MASK = "[token]";

type PathInput = { path: string };

/** The path's segments without query or hash, and where they start after the locale. */
function splitPath({ path }: PathInput): { segments: string[]; offset: number } {
  const segments = (path.split(/[?#]/)[0] ?? "").split("/").filter(Boolean);
  return { segments, offset: LOCALE.test(segments[0] ?? "") ? 1 : 0 };
}

/** The path with secret segments masked and no query or hash. */
export function maskPath({ path }: PathInput): string {
  const { segments, offset } = splitPath({ path });
  for (const prefix of SECRET_AFTER) {
    const at = offset + prefix.length;
    const matches = prefix.every((segment, index) => segments[offset + index] === segment);
    if (matches && segments.length > at) return `/${[...segments.slice(0, at), MASK].join("/")}`;
  }
  return `/${segments.join("/")}`;
}

/** Whether the path carries a secret (a payment, quote, booking or invitation link). */
export function hasSecret({ path }: PathInput): boolean {
  return maskPath({ path }).endsWith(`/${MASK}`);
}

/** Whether the page's title may be sent (public pages only). */
export function keepsTitle({ path }: PathInput): boolean {
  const { segments, offset } = splitPath({ path });
  const first = segments[offset] ?? "";
  if (!TITLED.has(first)) return false;
  return first !== "book" || segments[offset + 1] !== "manage";
}

type UrlInput = { url: string | undefined; origin: string };

/** A URL on this site reduced to its masked path; another site's URL (a referrer) to its origin. */
export function maskUrl({ url, origin }: UrlInput): string | undefined {
  if (!url) return url;
  try {
    const parsed = new URL(url, origin);
    return parsed.origin === origin ? maskPath({ path: parsed.pathname }) : parsed.origin;
  } catch {
    return undefined;
  }
}
