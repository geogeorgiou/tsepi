import {
  byLabel,
  byText,
  en,
  expect,
  fill,
  mineSettled,
  openLisbon,
  startFrom,
  swipeLeft,
  withAmount,
} from "./support/journey";

describe("J4 delete expense", () => {
  it("swipe left removes the row and balances revert", async () => {
    await startFrom("lisbon-owing");
    await openLisbon();
    await expect(byText(withAmount(en.group.mine.owe, "15.00 €"))).toBeDisplayed();

    await swipeLeft(byText("Dinner"));
    await byLabel(fill(en.expense.deleteLabel, { name: "Dinner" })).click();
    await expect(byText(en.expense.deleteConfirm)).toBeDisplayed();
    await byLabel(en.common.delete).click();

    await expect(byText("Dinner")).not.toBeDisplayed();
    await expect(byText(en.group.emptyTap)).toBeDisplayed();
    await expect(mineSettled()).toBeDisplayed();
  });
});
