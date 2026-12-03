import {
  addDinner,
  byText,
  en,
  expect,
  openLisbon,
  relaunch,
  startFrom,
  withAmount,
} from "./support/journey";

describe("J6 survives restart", () => {
  it("keeps the group and its expense after a relaunch", async () => {
    await startFrom("lisbon");
    await openLisbon();
    await addDinner();
    await expect(byText("Dinner")).toBeDisplayed();

    await relaunch();

    await openLisbon();
    await expect(byText("Dinner")).toBeDisplayed();
    await expect(byText(withAmount(en.group.mine.getBack, "20.00 €"))).toBeDisplayed();
    await expect(byText(en.language.title)).not.toBeDisplayed();
  });
});
