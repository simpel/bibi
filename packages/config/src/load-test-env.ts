// Package self-reference: Node loads this config file natively and needs a resolvable specifier.
import { loadRootEnv } from "@bibi/config/load-root-env";
import { testDatabaseUrl } from "@bibi/config/test-database-url";

/**
 * Environment for Vitest: the root `.env`, with `DATABASE_URL` pointed at the test database
 * (`TEST_DATABASE_URL`, else `<db>_test`, created and migrated by `pnpm test:db`) so tests never
 * write into the dev database, and the AI Gateway key blanked so tests never call a paid model or
 * embedder. An empty key selects the deterministic placeholder embedder. Provider app keys are
 * blanked too, so a local `.env` with sandbox keys never makes a test call Stripe, Fortnox or
 * Visma (tests install memory providers or set keys in their own `vitest.config.ts`). Call it at
 * the top of every `vitest.config.ts`.
 */
const BLANKED = [
  "AI_GATEWAY_API_KEY",
  "STRIPE_SECRET_KEY",
  "STRIPE_PLATFORM_ACCOUNT_ID",
  "STRIPE_WEBHOOK_SECRET",
  "FORTNOX_CLIENT_ID",
  "FORTNOX_CLIENT_SECRET",
  "VISMA_CLIENT_ID",
  "VISMA_CLIENT_SECRET",
];

/**
 * Parallel test files per package. Each test makes its own organization, so files share no data;
 * with 3 connections per worker, the database packages Turbo runs at once stay below Postgres' 100.
 * CI runs every database package at once on a few cores: four workers each starved the heavy tests
 * (the demo seed passed 180 s), so CI gets two.
 */
export const TEST_MAX_WORKERS = process.env.CI ? 2 : 4;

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
