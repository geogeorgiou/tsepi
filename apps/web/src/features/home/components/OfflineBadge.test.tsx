import { screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { renderWithTsepi } from "#test/renderWithTsepi";
import { OfflineBadge } from "./OfflineBadge";

describe("OfflineBadge", () => {
  it("explains that data stays on this device", async () => {
    const { user } = renderWithTsepi(<OfflineBadge />);
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: "What is offline mode?" }));

    const dialog = screen.getByRole("dialog", { name: "You're in offline mode" });
    expect(dialog.textContent).toContain("Syncing across devices is coming");

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
