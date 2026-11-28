import "server-only";
import { getFileStore } from "@bibi/core";

export type BrandImageKind = "logo" | "cover";

export type BrandImageResponseInput = { key: string | null };

/**
 * The stored brand image as a public response (ADR 0124): streamed from core's file store, or a
 * bare 404. Shared by `/brand/<organizationId>/logo|cover` and the booking page's own routes.
 */
export async function brandImageResponse({ key }: BrandImageResponseInput): Promise<Response> {
  const store = getFileStore();
  if (!key || !store) return new Response(null, { status: 404 });
  const found = await store.get({ key });
  if (!found.ok || !found.value) return new Response(null, { status: 404 });
  return new Response(Buffer.from(found.value.body), {
    headers: {
      "content-type": found.value.contentType,
      "cache-control": "public, max-age=300",
      "x-content-type-options": "nosniff",
      // An uploaded SVG opened on its own must not run anything.
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
