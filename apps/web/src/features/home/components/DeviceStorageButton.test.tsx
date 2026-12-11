import { screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { renderWithTsepi } from "#test/renderWithTsepi";
import { DeviceStorageButton } from "./DeviceStorageButton";

describe("DeviceStorageButton", () => {
  it("names the pill by its visible text and explains that data stays on this device", async () => {
    const { user } = renderWithTsepi(<DeviceStorageButton />);
    expect(screen.queryByRole("dialog")).toBeNull();

    const pill = screen.getByRole("button", { name: /Saved on this device/ });
    expect(pill).toHaveTextContent("Saved on this device");
    expect(pill).not.toHaveAttribute("aria-label");
    expect(pill).toHaveAttribute("aria-haspopup", "dialog");

    await user.click(pill);

    const dialog = screen.getByRole("dialog", { name: "Your data stays on this device" });
    expect(dialog.textContent).toContain("saved on this device only");
    expect(dialog.textContent).not.toContain("Syncing");
    expect(screen.getByRole("link", { name: "Privacy policy" })).toHaveAttribute(
      "href",
      "/privacy?lang=en",
    );

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("offers an icon-only button for narrow containers that opens the same explanation", async () => {
    const { user } = renderWithTsepi(<DeviceStorageButton />);

    await user.click(screen.getByRole("button", { name: "Where is my data stored?" }));

    expect(
      screen.getByRole("dialog", { name: "Your data stays on this device" }),
    ).toBeInTheDocument();
  });
});
