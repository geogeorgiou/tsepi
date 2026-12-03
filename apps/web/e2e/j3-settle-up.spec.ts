import { LISBON, en, expect, fill, nav, startFrom, test, withAmount } from "./support/journey";

test.use({ storageState: startFrom("lisbon-owing") });

test("J3 settle up: mark as paid clears the transfer and settles everyone", async ({ page }) => {
  await page.goto(LISBON);
  await expect(page.getByText(withAmount(en.group.mine.owe, "15.00 €"))).toBeVisible();

  const phrase = fill(en.settlement.youPay, { to: "Ben" });
  await page.getByRole("button", { name: fill(en.settlement.markPaidLabel, { phrase }) }).click();

  await expect(page.getByText(phrase, { exact: true })).toBeHidden();
  await expect(page.getByText(en.group.mine.settled)).toBeVisible();
  await expect(page.getByText(en.settlement.everyoneSquare)).toBeVisible();

  await nav(page).getByRole("link", { name: en.nav.home }).click();
  await expect(page.getByText(en.overview.status.settled)).toBeVisible();
});
