import { config as journeys } from "./support/config";
import { appPath } from "./support/paths";

export const config = journeys({
  platformName: "Android",
  "appium:automationName": "UiAutomator2",
  "appium:app": appPath("android"),
  "appium:autoGrantPermissions": true,
  "appium:enforceAppInstall": true,
  "appium:uiautomator2ServerInstallTimeout": 120_000,
  "appium:adbExecTimeout": 120_000,
  ...(process.env.E2E_ANDROID_AVD ? { "appium:avd": process.env.E2E_ANDROID_AVD } : {}),
});
