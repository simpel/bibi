import { getEnv } from "@bibi/config";
import { routing } from "@bibi/i18n/routing";
import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { isWebHost } from "@/server/host-routing";

export const dynamic = "force-dynamic";

/** The front page in every locale (ADR 0125, 0128); other hosts have nothing to list. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { WEB_ORIGIN } = getEnv();
  const host = (await headers()).get("host") ?? "";
  if (!isWebHost({ host, webUrl: WEB_ORIGIN })) return [];
  const languages = Object.fromEntries(routing.locales.map((l) => [l, `${WEB_ORIGIN}/${l}`]));
  return routing.locales.map((locale) => ({
    url: `${WEB_ORIGIN}/${locale}`,
    alternates: { languages },
  }));
}
