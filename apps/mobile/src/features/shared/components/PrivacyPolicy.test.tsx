import { privacyPolicy } from "@tsepi/core";
import { screen } from "@testing-library/react-native";
import { Linking } from "react-native";
import { renderWithTsepi } from "#test/renderWithTsepi";
import { PrivacyPolicy } from "./PrivacyPolicy";

describe("PrivacyPolicy", () => {
  it("is written in the app's language and emails the contact address", async () => {
    const open = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    const { user } = await renderWithTsepi(<PrivacyPolicy />, { language: "el" });

    expect(screen.getByRole("header", { name: "Επικοινωνία" })).toBeOnTheScreen();
    await user.press(screen.getByRole("link", { name: privacyPolicy.contactEmail }));

    expect(open).toHaveBeenCalledWith(`mailto:${privacyPolicy.contactEmail}`);
    open.mockRestore();
  });
});
