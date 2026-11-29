const WEBHOOK_PATH = "/api/webhooks/stripe-billing";

/** Hosts Stripe cannot reach: it refuses them as webhook URLs ("must be publicly accessible"). */
function isLocalHost({ hostname }: { hostname: string }): boolean {
  const host = hostname.replace(/^\[|\]$/g, "");
  return (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".test") ||
    host === "::1" ||
    /^127\./.test(host)
  );
}

/**
 * Bibi's own billing webhook URL, or `null` when Stripe cannot call it: not https, or a local
 * host. Locally `stripe listen` forwards events and the signing secret is pasted in by hand.
 */
export function billingWebhookUrl({ origin }: { origin: string }): string | null {
  const url = new URL(WEBHOOK_PATH, origin);
  if (url.protocol !== "https:" || isLocalHost({ hostname: url.hostname })) return null;
  return url.toString();
}
