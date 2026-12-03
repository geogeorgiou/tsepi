import { config as journeys } from "./support/config";
import { appPath } from "./support/paths";

export const config = journeys({
  platformName: "iOS",
  "appium:automationName": "XCUITest",
  "appium:app": appPath("ios"),
  "appium:deviceName": process.env.E2E_IOS_DEVICE ?? "iPhone 17",
  ...(process.env.E2E_IOS_VERSION ? { "appium:platformVersion": process.env.E2E_IOS_VERSION } : {}),
  "appium:wdaLaunchTimeout": 300_000,
  ...({ "appium:waitForIdleTimeout": 0, "appium:shouldWaitForQuiescence": false } as object),
  "appium:simulatorStartupTimeout": 300_000,
});
