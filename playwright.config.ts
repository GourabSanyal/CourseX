import { defineConfig, devices } from "@playwright/test";

// Must match BETTER_AUTH_URL host (localhost, not 127.0.0.1) for cookies/CSRF
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  timeout: 60_000,
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "node e2e/start-dev-server.mjs",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
