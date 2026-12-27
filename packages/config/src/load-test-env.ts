// Package self-reference: Node loads this config file natively and needs a resolvable specifier.
import { loadRootEnv } from "@bibi/config/load-root-env";
import { testDatabaseUrl } from "@bibi/config/test-database-url";

/**
 * Environment for Vitest: the root `.env`, with `DATABASE_URL` pointed at the test database
 * (`TEST_DATABASE_URL`, else `<db>_test`, created and migrated by `pnpm test:db`) so tests never
 * write into the dev database, and the OpenAI key blanked so tests never call a paid model or embedder.
 * An empty key selects the deterministic placeholder embedder. Provider app keys and
 * the Umami origin are blanked too, so a local `.env` with sandbox keys never makes a test call Stripe, Fortnox or
 * Visma (tests install memory providers or set keys in their own `vitest.config.ts`). Call it at
 * the top of every `vitest.config.ts`.
 */
const BLANKED = [
  "OPENAI_API_KEY",
  "OPENAI_API_BASE_URL",
  "STRIPE_SECRET_KEY",
  "STRIPE_PLATFORM_ACCOUNT_ID",
  "STRIPE_WEBHOOK_SECRET",
  "FORTNOX_CLIENT_ID",
  "FORTNOX_CLIENT_SECRET",
  "VISMA_CLIENT_ID",
  "VISMA_CLIENT_SECRET",
  "UMAMI_ORIGIN",
  "UMAMI_WEBSITE_ID",
];

/**
 * Parallel test files per package. Each test makes its own organization, so files share no data;
 * with 3 connections per worker, the database packages Turbo runs at once stay below Postgres' 100.
 * CI sets `TEST_MAX_WORKERS` per shard (`.github/workflows/ci.yml`): a package alone on its runner
 * gets four, a shard of several packages two. Without it: two on CI, four locally.
 */
const workersFromEnv = Number(process.env.TEST_MAX_WORKERS);
export const TEST_MAX_WORKERS =
  Number.isInteger(workersFromEnv) && workersFromEnv > 0 ? workersFromEnv : process.env.CI ? 2 : 4;

export function loadTestEnv(): void {
  loadRootEnv();
  const url = testDatabaseUrl({
    databaseUrl: process.env.DATABASE_URL,
    testDatabaseUrl: process.env.TEST_DATABASE_URL,
  });
  if (url) process.env.DATABASE_URL = url;
  for (const key of BLANKED) process.env[key] = "";
  // A small pool per worker keeps the parallel workers below max_connections (TEST_MAX_WORKERS).
  process.env.DATABASE_POOL_MAX = "3";
}
