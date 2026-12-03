import { defineConfig, devices } from "@playwright/test";
import { BASE_URL } from "./support/baseUrl";

const ci = !!process.env.CI;

export default defineConfig({
  testDir: ".",
  outputDir: "../test-results",
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  reporter: ci
    ? [
        ["github"],
        ["list"],
        ["html", { open: "never", outputFolder: "../playwright-report" }],
        ["json", { outputFile: "../test-results/report.json" }],
      ]
    : [["list"]],
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `vp preview --port ${new URL(BASE_URL).port} --strictPort`,
    cwd: "..",
    url: BASE_URL,
    reuseExistingServer: !ci,
  },
});
