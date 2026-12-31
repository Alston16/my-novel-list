import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:3100";

// Signed-in tests need a throwaway database, named in .env.test.local. The
// development database is never used. Without the file, those tests are skipped.
const testDatabase = existsSync(".env.test.local")
  ? parseEnv(readFileSync(".env.test.local", "utf8")).DATABASE_URL
  : undefined;
if (testDatabase) process.env.E2E_DATABASE_URL = testDatabase;

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  use: {
    baseURL,
    // Recording screenshots can stall a new headless browser's first page: it
    // stops drawing frames, so streamed content never appears.
    trace: { mode: "retain-on-failure", screenshots: false, snapshots: true },
  },
  projects: [
    { name: "desktop", use: devices["Desktop Chrome"] },
    {
      name: "phone-360",
      use: { ...devices["Desktop Chrome"], viewport: { width: 360, height: 740 } },
    },
  ],
  webServer: {
    command: "npm run start -- --port 3100",
    url: baseURL,
    reuseExistingServer: false,
    env: {
      DATABASE_URL: testDatabase ?? "postgresql://none:none@db.invalid/none",
      BETTER_AUTH_SECRET: "e2e-only-secret-that-is-long-enough-1234",
      BETTER_AUTH_URL: baseURL,
      GITHUB_CLIENT_ID: "e2e-client",
      GITHUB_CLIENT_SECRET: "e2e-secret",
    },
  },
});
