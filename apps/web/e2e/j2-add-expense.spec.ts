import {
  LISBON,
  addDinner,
  en,
  expect,
  expenses,
  fill,
  nav,
  startFrom,
  test,
  withAmount,
} from "./support/journey";

test.use({ storageState: startFrom("lisbon") });

test("J2 add expense: listed, my balance and the Home overview update", async ({ page }) => {
  await page.goto(LISBON);
  await addDinner(page);

  const row = expenses(page).getByRole("listitem").filter({ hasText: "Dinner" });
  await expect(row).toContainText(
    `${en.expense.youPaid} · ${fill(en.expense.split, { count: 3 })}`,
  );
  await expect(page.getByText(withAmount(en.group.mine.getBack, "20.00 €"))).toBeVisible();

  await nav(page).getByRole("link", { name: en.nav.home }).click();
  const net = page.getByRole("region", { name: fill(en.overview.netAcross_one, { count: 1 }) });
  await expect(net.getByLabel("+20.00 €")).toBeVisible();
  await expect(net.getByText(en.overview.status.owed)).toBeVisible();
});
