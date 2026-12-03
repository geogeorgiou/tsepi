import {
  byLabel,
  byText,
  dismissKeyboard,
  en,
  expect,
  groupLabel,
  mineSettled,
  startFrom,
} from "./support/journey";

describe("J1 first run", () => {
  it("picks English, creates a group and lands on it", async () => {
    await startFrom("empty");

    await expect(byText(en.language.title)).toBeDisplayed();
    await byLabel("English").click();
    await byLabel(en.language.continue).click();

    await expect(byText(en.home.firstGroup.title)).toBeDisplayed();
    await byLabel(en.newGroup.name).setValue("Lisbon trip");
    await byLabel(en.newGroup.people).setValue("Ana, Ben, Cleo\n");
    await dismissKeyboard();
    await byLabel("Ana").click();
    await expect(byLabel("Ana")).toBeSelected();
    await byLabel(en.newGroup.currency).click();
    await byLabel("EUR").click();
    await byLabel(en.newGroup.submit).click();

    await expect(groupLabel()).toBeDisplayed();
    for (const name of [en.common.you, "Ben", "Cleo"]) {
      await expect(byText(name)).toBeDisplayed();
    }
    await expect(mineSettled()).toBeDisplayed();
    await byLabel(en.group.back).click();
    await expect(byText("Lisbon trip")).toBeDisplayed();
  });
});
