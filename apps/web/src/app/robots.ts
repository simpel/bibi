import { getEnv } from "@bibi/config";
import { routing } from "@bibi/i18n/routing";
import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { isWebHost } from "@/server/host-routing";

export const dynamic = "force-dynamic";

/** Only the front page may be indexed (ADR 0125, 0128), and only on the app's own host. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const { WEB_ORIGIN } = getEnv();
  const host = (await headers()).get("host") ?? "";
  if (!isWebHost({ host, webUrl: WEB_ORIGIN })) return { rules: { userAgent: "*", disallow: "/" } };
  const frontPages = ["/$", ...routing.locales.map((locale) => `/${locale}$`)];
  return {
    rules: { userAgent: "*", allow: frontPages, disallow: "/" },
    sitemap: `${WEB_ORIGIN}/sitemap.xml`,
  };
}
