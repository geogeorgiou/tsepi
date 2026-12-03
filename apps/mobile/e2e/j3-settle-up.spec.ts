import {
  byLabel,
  byText,
  en,
  expect,
  fill,
  mineSettled,
  openLisbon,
  startFrom,
  withAmount,
} from "./support/journey";

describe("J3 settle up", () => {
  it("mark as paid clears the transfer and settles everyone", async () => {
    await startFrom("lisbon-owing");
    await openLisbon();
    await expect(byText(withAmount(en.group.mine.owe, "15.00 €"))).toBeDisplayed();

    await byLabel(en.group.settleUp).click();
    const phrase = fill(en.settlement.youPay, { to: "Ben" });
    await byLabel(fill(en.settlement.markPaidLabel, { phrase })).click();

    await expect(mineSettled()).toBeDisplayed();
    await byLabel(en.group.settleUp).click();
    await expect(byText(en.settlement.everyoneSquare)).toBeDisplayed();
    await byLabel(en.common.close).click();

    await byLabel(en.group.back).click();
    await expect(byText(en.overview.status.settled)).toBeDisplayed();
  });
});
