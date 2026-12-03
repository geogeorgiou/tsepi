import {
  LISBON,
  addDinner,
  en,
  expect,
  expenses,
  groupHeading,
  startFrom,
  test,
  withAmount,
} from "./support/journey";

test.use({ storageState: startFrom("lisbon") });

test("J6 survives restart: the group and its expense are there after a reload", async ({
  page,
}) => {
  await page.goto(LISBON);
  await addDinner(page);
  await expect(expenses(page).getByText("Dinner")).toBeVisible();

  await page.reload();

  await expect(groupHeading(page)).toHaveText(/^Lisbon trip · /);
  await expect(expenses(page).getByText("Dinner")).toBeVisible();
  await expect(page.getByText(withAmount(en.group.mine.getBack, "20.00 €"))).toBeVisible();
  await expect(page.getByText(en.language.title)).toBeHidden();
});
