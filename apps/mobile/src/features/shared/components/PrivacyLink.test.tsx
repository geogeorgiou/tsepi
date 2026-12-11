import { screen } from "@testing-library/react-native";
import { Linking } from "react-native";
import { renderWithTsepi } from "#test/renderWithTsepi";
import { PrivacyLink } from "./PrivacyLink";

describe("PrivacyLink", () => {
  it("opens the policy in the app's language", async () => {
    const open = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    const { user } = await renderWithTsepi(<PrivacyLink />, { language: "el" });

    await user.press(screen.getByRole("link", { name: "Πολιτική απορρήτου" }));

    expect(open).toHaveBeenCalledWith("https://tsepi.vercel.app/privacy?lang=el");
    open.mockRestore();
  });
});
