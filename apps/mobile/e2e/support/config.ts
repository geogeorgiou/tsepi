import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { recordFailure, recordFlaky, titleOf, startRecording, stopRecording } from "./artifacts";
import { RESULTS_DIR } from "./paths";

const ci = !!process.env.CI;

const nodeModulesHolding = (pkg: string) =>
  dirname(dirname(dirname(createRequire(import.meta.url).resolve(`${pkg}/package.json`))));

process.env.APPIUM_HOME ??= nodeModulesHolding("appium-uiautomator2-driver");

export function config(capabilities: WebdriverIO.Capabilities): WebdriverIO.Config {
  mkdirSync(RESULTS_DIR, { recursive: true });
  return {
    runner: "local",
    specs: [fileURLToPath(new URL("../j*.spec.ts", import.meta.url))],
    maxInstances: 1,
    capabilities: [
      {
        "appium:newCommandTimeout": 240,
        ...capabilities,
      },
    ],
    logLevel: "warn",
    outputDir: RESULTS_DIR,
    waitforTimeout: 15_000,
    connectionRetryTimeout: 300_000,
    connectionRetryCount: 1,
    services: [
      [
        "appium",
        {
          logPath: `${RESULTS_DIR}/appium.log`,
          args: { address: "127.0.0.1", port: 4723 },
        },
      ],
    ],
    port: 4723,
    framework: "mocha",
    mochaOpts: { ui: "bdd", timeout: 180_000, retries: ci ? 1 : 0 },
    reporters: [
      "spec",
      [
        "junit",
        {
          outputDir: RESULTS_DIR,
          outputFileFormat: ({ cid }: { cid: string }) => `junit-${cid}.xml`,
        },
      ],
    ],
    before: async () => {
      if (driver.isAndroid) await driver.updateSettings({ ignoreUnimportantViews: true });
    },
    beforeTest: startRecording,
    afterTest: async (test, _context, result) => {
      const video = await stopRecording();
      if (!result.passed) await recordFailure(test, result, video);
      else if (result.retries.attempts > 0) recordFlaky(titleOf(test));
    },
  };
}
