import { loadTestEnv, TEST_MAX_WORKERS } from "@bibi/config/load-test-env";
import { defineConfig } from "vitest/config";

// Root `.env` with DATABASE_URL moved to `<db>_test` (never the dev database), AI key blanked.
loadTestEnv();

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    // Files run in parallel against the real Postgres; each test makes its own organization.
    maxWorkers: TEST_MAX_WORKERS,
    testTimeout: 20_000,
  },
});
