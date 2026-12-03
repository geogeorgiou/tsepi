import {
  byLabel,
  byText,
  en,
  expect,
  fill,
  groupLabel,
  openLisbon,
  startFrom,
} from "./support/journey";

async function openDeleteDialog() {
  await byLabel(en.group.options).click();
  await byLabel(en.group.deleteGroup).click();
  await expect(byText(en.group.deleteDialog.heading)).toBeDisplayed();
}

describe("J5 delete group", () => {
  it("dismissing keeps it, confirming removes it", async () => {
    await startFrom("lisbon");
    await openLisbon();

    await openDeleteDialog();
    await byLabel(en.group.deleteDialog.keep).click();
    await expect(byText(en.group.deleteDialog.heading)).not.toBeDisplayed();
    await expect(groupLabel()).toBeDisplayed();

    await openDeleteDialog();
    await expect(byLabel(en.group.deleteDialog.confirm)).not.toBeEnabled();
    await byLabel(en.group.deleteDialog.acknowledge).click();
    await expect(byLabel(en.group.deleteDialog.confirm)).toBeEnabled();
    await byLabel(en.group.deleteDialog.confirm).click();

    await expect(byText(fill(en.group.deleteDialog.done, { name: "Lisbon trip" }))).toBeDisplayed();
    await expect(byText(en.home.firstGroup.title)).toBeDisplayed();
  });
});
