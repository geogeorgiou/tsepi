import { LISBON, en, expect, expenses, fill, startFrom, test, withAmount } from "./support/journey";

test.use({ storageState: startFrom("lisbon-owing") });

test("J4 delete expense: the row goes and balances revert", async ({ page }) => {
  await page.goto(LISBON);
  await expect(page.getByText(withAmount(en.group.mine.owe, "15.00 €"))).toBeVisible();

  await expenses(page)
    .getByRole("button", { name: fill(en.expense.deleteLabel, { name: "Dinner" }) })
    .click();

  await expect(expenses(page).getByText("Dinner")).toBeHidden();
  await expect(expenses(page).getByText(en.group.empty)).toBeVisible();
  await expect(page.getByText(en.group.mine.settled)).toBeVisible();
});
