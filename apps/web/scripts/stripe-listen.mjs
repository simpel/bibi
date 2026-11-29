import { spawn, spawnSync } from "node:child_process";
import { createInterface } from "node:readline";

/** Writes each line of a child's stream to ours with a `[stripe]` prefix. */
function prefix({ stream, out }) {
  createInterface({ input: stream }).on("line", (line) => out.write(`[stripe] ${line}\n`));
}

/** Why `stripe listen` cannot start here, or `null` when it can. */
function skipReason({ key }) {
  if (!key) return "STRIPE_SECRET_KEY is not set in .env";
  const cli = spawnSync("stripe", ["--version"], {
    stdio: "ignore",
    shell: process.platform === "win32",
  });
  if (cli.error || cli.status !== 0)
    return "the Stripe CLI is not installed (brew install stripe/stripe-cli/stripe)";
  return null;
}

/**
 * Starts `stripe listen` beside `next dev`, forwarding both Stripe webhooks to the local origin.
 * Without a signing secret in `.env`, the one `stripe listen` uses goes into `env` for Connect
 * (`STRIPE_WEBHOOK_SECRET`); Bibi's own billing keeps its secret in the database, pasted once in
 * the mothership's Stripe settings. Returns the child, or `null` when it was skipped.
 */
export function startStripeListen({ env, origin }) {
  const key = env.STRIPE_SECRET_KEY;
  const reason = skipReason({ key });
  if (reason) {
    console.warn(`[stripe] Not forwarding webhooks: ${reason}.`);
    return null;
  }
  const base = ["listen", "--api-key", key];
  const printed = spawnSync("stripe", [...base, "--print-secret"], { encoding: "utf8" });
  const secret = printed.status === 0 ? printed.stdout.trim() : "";
  if (secret && !env.STRIPE_WEBHOOK_SECRET) env.STRIPE_WEBHOOK_SECRET = secret;
  console.warn(
    "[stripe] Paste the signing secret below into Mothership → Stripe settings → Webhook signing secret (local only), once.",
  );
  const args = [
    ...base,
    ...["--forward-to", new URL("/api/webhooks/stripe", origin).toString()],
    ...["--forward-to", new URL("/api/webhooks/stripe-billing", origin).toString()],
    ...(origin.protocol === "https:" ? ["--skip-verify"] : []),
  ];
  const child = spawn("stripe", args, { stdio: ["ignore", "pipe", "pipe"] });
  prefix({ stream: child.stdout, out: process.stdout });
  prefix({ stream: child.stderr, out: process.stderr });
  child.on("error", (error) => console.warn(`[stripe] stripe listen failed: ${error.message}`));
  return child;
}
