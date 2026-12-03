import { en, expect, groupHeading, nav, startFrom, test } from "./support/journey";

test.use({ storageState: startFrom("empty") });

test("J1 first run: pick English, create a group, land on it", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: en.language.title })).toBeVisible();
  await page.getByRole("radio", { name: "English" }).check();
  await page.getByRole("button", { name: en.language.continue }).click();

  await expect(page.getByRole("heading", { name: en.newGroup.title })).toBeVisible();
  await page.getByLabel(en.newGroup.name).fill("Lisbon trip");
  await page.getByLabel(en.newGroup.people).fill("Ana, Ben, Cleo");
  const ana = page.getByRole("button", { name: /Ana$/ });
  await ana.click();
  await expect(ana).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel(en.newGroup.currency).selectOption("EUR");
  await page.getByRole("button", { name: en.newGroup.submit }).click();

  await expect(groupHeading(page)).toHaveText(/^Lisbon trip · /);
  const balances = page.getByRole("list", { name: en.group.balances });
  for (const name of [en.common.you, "Ben", "Cleo"]) {
    await expect(balances.getByText(name, { exact: true })).toBeVisible();
  }
  await expect(page.getByText(en.group.mine.settled)).toBeVisible();
  await expect(nav(page).getByRole("link", { name: /Lisbon trip/ })).toBeVisible();
});
