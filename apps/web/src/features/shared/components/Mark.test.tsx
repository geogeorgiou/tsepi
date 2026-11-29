import { markPalettes } from "@tsepi/theme";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { Mark } from "./Mark";

describe("Mark", () => {
  it("is announced as the Tsepi logo", () => {
    render(<Mark size={36} />);
    expect(screen.getByRole("img", { name: "Tsepi" })).toHaveAttribute("width", "36");
  });

  it("uses the brand palette in light mode unless a variant is given", () => {
    const { container, rerender } = render(<Mark size={36} />);
    expect(container.querySelector("rect")).toHaveAttribute("fill", markPalettes.brand.bg);
    rerender(<Mark size={36} variant="mono" />);
    expect(container.querySelector("rect")).toHaveAttribute("fill", markPalettes.mono.bg);
  });

  it("draws the stitching even at header size, so it matches the app icon", () => {
    const { container } = render(<Mark size={36} />);
    expect(container.querySelector("path[stroke-dasharray]")).not.toHaveAttribute(
      "stroke-opacity",
      "0",
    );
  });
});
