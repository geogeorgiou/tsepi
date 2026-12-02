import { screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { renderWithTsepi } from "#test/renderWithTsepi";
import { OfflineButton } from "./OfflineButton";

describe("OfflineButton", () => {
  it("names the pill by its visible text and explains that data stays on this device", async () => {
    const { user } = renderWithTsepi(<OfflineButton />);
    expect(screen.queryByRole("dialog")).toBeNull();

    const pill = screen.getByRole("button", { name: /Offline/ });
    expect(pill).toHaveTextContent("Offline · saved on this device");
    expect(pill).not.toHaveAttribute("aria-label");
    expect(pill).toHaveAttribute("aria-haspopup", "dialog");

    await user.click(pill);

    const dialog = screen.getByRole("dialog", { name: "You're in offline mode" });
    expect(dialog.textContent).toContain("Syncing across devices is coming");

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("offers an icon-only button for narrow containers that opens the same explanation", async () => {
    const { user } = renderWithTsepi(<OfflineButton />);

    await user.click(screen.getByRole("button", { name: "What is offline mode?" }));

    expect(screen.getByRole("dialog", { name: "You're in offline mode" })).toBeInTheDocument();
  });
});
