export type IsWebHostInput = { host: string; webUrl: string };

/**
 * Whether the request came in on the app's own host (robots, sitemap). Other hosts are redirected
 * to `WEB_ORIGIN` by the proxy in front of the app, not by the app (ADR 0128).
 */
export function isWebHost({ host, webUrl }: IsWebHostInput): boolean {
  return host.toLowerCase() === new URL(webUrl).host;
}
