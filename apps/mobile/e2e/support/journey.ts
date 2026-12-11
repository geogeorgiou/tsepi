import type { FixtureName } from "@tsepi/core/fixtures";
import { en } from "@tsepi/i18n/en";
import type { ChainablePromiseElement } from "webdriverio";
import { byButton, byLabel, byText, byTextContaining } from "./selectors";

export { expect } from "@wdio/globals";
export { en };
export { byButton, byLabel, byText, byTextContaining };

export const APP_ID = "com.gstack.tsepi";

const appArgs = () => (driver.isIOS ? { bundleId: APP_ID } : { appId: APP_ID });

export const fill = (copy: string, values: Record<string, string | number>) =>
  copy.replace(/\{\{(\w+)\}\}/g, (_, key: string) => String(values[key]));

export const withAmount = (copy: string, amount: string) => copy.replace("<amount/>", amount);

export async function dismissKeyboard() {
  if (driver.isAndroid && (await driver.isKeyboardShown())) await driver.hideKeyboard();
}

export async function startFrom(fixture: FixtureName) {
  await driver.execute("mobile: terminateApp", appArgs());
  const url = `tsepi://e2e/seed?fixture=${fixture}`;
  await driver.execute(
    "mobile: deepLink",
    driver.isIOS ? { url, bundleId: APP_ID } : { url, package: APP_ID },
  );
}

export async function relaunch() {
  await driver.execute("mobile: terminateApp", appArgs());
  await driver.execute("mobile: activateApp", appArgs());
}

export async function openLisbon() {
  await byText("Lisbon trip").click();
  await expect(groupLabel()).toBeDisplayed();
}

export const groupLabel = () => byTextContaining("Lisbon trip · ");

export const mineSettled = () => byText(en.group.mine.settled);

export async function addDinner() {
  await byButton(en.group.addExpense).click();
  await byLabel(fill(en.expense.form.amount, { currency: "EUR" })).setValue("30");
  await byLabel(en.expense.form.description).setValue("Dinner\n");
  await dismissKeyboard();
  await byButton(en.expense.form.submit).click();
  await expect(byText(en.expense.form.description)).not.toBeDisplayed();
}

export async function swipeLeft(element: ChainablePromiseElement) {
  const { y } = await element.getLocation();
  const { height } = await element.getSize();
  const { width } = await driver.getWindowSize();
  const startX = Math.round(width * 0.8);
  const endX = Math.round(width * 0.2);
  const midY = Math.round(y + height / 2);
  await driver
    .action("pointer", { parameters: { pointerType: "touch" } })
    .move({ x: startX, y: midY })
    .down()
    .pause(100)
    .move({ x: endX, y: midY, duration: 400 })
    .pause(100)
    .up()
    .perform();
}
