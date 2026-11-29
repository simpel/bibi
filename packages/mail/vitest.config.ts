import { loadTestEnv } from "@bibi/config/load-test-env";
import { defineConfig } from "vitest/config";

// Config modules read validated env; load the root `.env` before tests run.
loadTestEnv();

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    // The webhook tests write to the real Postgres; the 5 s default is too tight on CI.
    testTimeout: 20_000,
  },
});
