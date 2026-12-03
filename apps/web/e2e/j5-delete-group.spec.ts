import { LISBON, en, expect, fill, groupHeading, nav, startFrom, test } from "./support/journey";

test.use({ storageState: startFrom("lisbon") });

test("J5 delete group: dismissing keeps it, confirming removes it", async ({ page }) => {
  await page.goto(LISBON);
  const dialog = page.getByRole("dialog", { name: en.group.deleteDialog.heading });
  const openDialog = async () => {
    await page.getByLabel(en.group.options).click();
    await page.getByRole("button", { name: en.group.deleteGroup }).click();
    await expect(dialog).toBeVisible();
  };

  await openDialog();
  await dialog.getByRole("button", { name: en.group.deleteDialog.keep }).click();
  await expect(dialog).toBeHidden();
  await expect(groupHeading(page)).toHaveText(/^Lisbon trip · /);

  await openDialog();
  await dialog.getByText(en.group.deleteDialog.acknowledge).click();
  await expect(
    dialog.getByRole("checkbox", { name: en.group.deleteDialog.acknowledge }),
  ).toBeChecked();
  await dialog.getByRole("button", { name: en.group.deleteDialog.confirm }).click();

  await expect(page).toHaveURL(/#\/$/);
  await expect(
    page.getByText(fill(en.group.deleteDialog.done, { name: "Lisbon trip" })),
  ).toBeVisible();
  await expect(nav(page).getByRole("link", { name: /Lisbon trip/ })).toHaveCount(0);
});
