import { screen } from "@testing-library/react-native";
import { renderWithTsepi } from "#test/renderWithTsepi";
import { DeviceStorageButton } from "./DeviceStorageButton";

describe("DeviceStorageButton", () => {
  it("shows the privacy policy in the same sheet and goes back to the storage explanation", async () => {
    const { user } = await renderWithTsepi(<DeviceStorageButton />);

    await user.press(screen.getByRole("button", { name: "Where is my data stored?" }));
    expect(
      screen.getByRole("header", { name: "Your data stays on this device" }),
    ).toBeOnTheScreen();

    await user.press(screen.getByRole("button", { name: "Privacy policy" }));
    expect(screen.getByRole("header", { name: "Privacy policy" })).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "What Tsepi stores" })).toBeOnTheScreen();
    expect(screen.queryByText(/saved on this device only/)).toBeNull();

    await user.press(screen.getByRole("button", { name: "Back" }));
    expect(
      screen.getByRole("header", { name: "Your data stays on this device" }),
    ).toBeOnTheScreen();
    expect(screen.getByText(/saved on this device only/)).toBeOnTheScreen();
  });
});
