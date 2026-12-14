export type HostAction = { type: "pass" } | { type: "redirect"; url: string };

export type ResolveHostActionInput = {
  /** The request's `Host` header (with the port when it is not the default one). */
  host: string;
  pathname: string;
  search: string;
  /** Hosts that send every request to the same path on `webUrl` (`REDIRECT_HOSTS`, ADR 0125). */
  redirectHosts: readonly string[];
  /** The app's URL (`WEB_ORIGIN`): the one host that serves pages. */
  webUrl: string;
};

/**
 * One host serves the app and the public front page (ADR 0125). A listed host (the old `app.`,
 * `www.`, the redirect domain) answers with a permanent redirect to the same path on `WEB_ORIGIN`,
 * so links already sent keep working. Any other host is left alone.
 */
export function resolveHostAction({
  host,
  pathname,
  search,
  redirectHosts,
  webUrl,
}: ResolveHostActionInput): HostAction {
  if (!redirectHosts.includes(host.toLowerCase())) return { type: "pass" };
  return { type: "redirect", url: new URL(`${pathname}${search}`, webUrl).toString() };
}

export type IsWebHostInput = { host: string; webUrl: string };

/** Whether the request came in on the app's own host (robots, sitemap). */
export function isWebHost({ host, webUrl }: IsWebHostInput): boolean {
  return host.toLowerCase() === new URL(webUrl).host;
}
