import {
  addDinner,
  byLabel,
  byText,
  en,
  expect,
  fill,
  openLisbon,
  startFrom,
  withAmount,
} from "./support/journey";

describe("J2 add expense", () => {
  it("lists it and updates my balance and the Home overview", async () => {
    await startFrom("lisbon");
    await openLisbon();
    await addDinner();

    await expect(byText("Dinner")).toBeDisplayed();
    await expect(
      byText(`${en.expense.youPaid} · ${fill(en.expense.split, { count: 3 })}`),
    ).toBeDisplayed();
    await expect(byText(withAmount(en.group.mine.getBack, "20.00 €"))).toBeDisplayed();

    await byLabel(en.group.back).click();
    await expect(byText(fill(en.overview.netAcross_one, { count: 1 }))).toBeDisplayed();
    await expect(byLabel("+20.00 €")).toBeDisplayed();
    await expect(byText(en.overview.status.owed)).toBeDisplayed();
    await expect(byText("Dinner")).toBeDisplayed();
  });
});
