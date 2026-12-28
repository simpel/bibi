import { getEnv } from "@bibi/config";
import { routing } from "@bibi/i18n/routing";
import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { isWebHost } from "@/server/host-routing";

export const dynamic = "force-dynamic";

const AI_AGENTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "Google-Extended",
  "Applebot-Extended",
  "PerplexityBot",
  "Perplexity-User",
];

/** Only the front page may be indexed (ADR 0125, 0128), and only on the app's own host. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const { WEB_ORIGIN } = getEnv();
  const host = (await headers()).get("host") ?? "";
  if (!isWebHost({ host, webUrl: WEB_ORIGIN })) return { rules: { userAgent: "*", disallow: "/" } };
  // the front pages, and what crawlers need to read and preview them
  const allow = [
    "/$",
    ...routing.locales.map((locale) => `/${locale}$`),
    "/sitemap.xml$",
    "/llms.txt$",
    "/favicon.ico",
    "/icon.svg",
    "/apple-icon.png",
    "/opengraph-image.png",
    "/twitter-image.png",
    "/_next/static/",
    "/_next/image",
    "/site/",
  ];
  return {
    rules: [
      { userAgent: "*", allow, disallow: "/" },
      // AI search and assistants, named so they get the same rules and not a stricter default
      { userAgent: AI_AGENTS, allow, disallow: "/" },
    ],
    sitemap: `${WEB_ORIGIN}/sitemap.xml`,
  };
}
