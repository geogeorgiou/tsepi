import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { Chip } from "./Chip";

describe("Chip", () => {
  it("is a toggle button when clickable, pressed when selected", async () => {
    const onClick = vi.fn();
    render(<Chip label="Ana" selected onClick={onClick} />);
    const chip = screen.getByRole("button", { name: "✓ Ana" });
    expect(chip).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(chip);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("is not pressed and has no tick when unselected", () => {
    render(<Chip label="Ben" onClick={() => {}} />);
    const chip = screen.getByRole("button", { name: "Ben" });
    expect(chip).not.toHaveAttribute("aria-pressed", "true");
  });

  it("is plain text when not clickable", () => {
    render(<Chip label="Cleo" selected />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    const chip = screen.getByText("✓ Cleo");
    expect(chip.tagName).toBe("SPAN");
  });
});
