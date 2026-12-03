import type { Page } from "@playwright/test";
import { type FixtureName, STORAGE_NAME, persistedFixture } from "@tsepi/core/fixtures";
import { en } from "@tsepi/i18n/en";
import { BASE_URL } from "./baseUrl";

export { expect, test } from "@playwright/test";
export { en };

export const fill = (copy: string, values: Record<string, string | number>) =>
  copy.replace(/\{\{(\w+)\}\}/g, (_, key: string) => String(values[key]));

export const withAmount = (copy: string, amount: string) => copy.replace("<amount/>", amount);

export const startFrom = (fixture: FixtureName) => {
  const value = persistedFixture(fixture);
  return {
    cookies: [],
    origins: value ? [{ origin: BASE_URL, localStorage: [{ name: STORAGE_NAME, value }] }] : [],
  };
};

export const LISBON = "/#/group/g";

export const nav = (page: Page) => page.getByRole("navigation", { name: en.nav.main });

export const expenses = (page: Page) => page.getByRole("region", { name: en.group.expenses });

export const groupHeading = (page: Page) => page.getByRole("heading", { level: 1 });

export async function addDinner(page: Page) {
  const form = page.getByRole("form", { name: en.expense.form.title });
  await form.getByLabel(en.expense.form.description).fill("Dinner");
  await form.getByLabel(fill(en.expense.form.amount, { currency: "EUR" })).fill("30");
  await form.getByRole("button", { name: en.expense.form.submit }).click();
}
