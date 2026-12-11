import { privacyPolicy } from "@tsepi/core";
import { screen } from "@testing-library/react-native";
import { Linking } from "react-native";
import { renderWithTsepi } from "#test/renderWithTsepi";
import { PrivacyPolicy } from "./PrivacyPolicy";

describe("PrivacyPolicy", () => {
  it("is written in the app's language and its links open the email and the authority's site", async () => {
    const open = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    const { user } = await renderWithTsepi(<PrivacyPolicy />, { language: "el" });

    expect(screen.getByRole("header", { name: "Επικοινωνία" })).toBeOnTheScreen();
    await user.press(screen.getByRole("link", { name: privacyPolicy.contactEmail }));

    expect(open).toHaveBeenCalledWith(`mailto:${privacyPolicy.contactEmail}`);

    await user.press(screen.getByRole("link", { name: "dpa.gr" }));
    expect(open).toHaveBeenCalledWith(privacyPolicy.authorityUrl);
    open.mockRestore();
  });
});
