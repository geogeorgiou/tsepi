import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { Glass } from "./Glass";

describe("Glass", () => {
  it("renders a frosted panel as the element it's asked for", () => {
    render(
      <Glass as="section" aria-label="Panel">
        Hello
      </Glass>,
    );
    const panel = screen.getByRole("region", { name: "Panel" });
    expect(panel.tagName).toBe("SECTION");
    expect(panel).toHaveClass("backdrop-blur-lg");
    expect(panel).toHaveTextContent("Hello");
  });

  it("renders a nested Glass as a plain box, so blurs never stack", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <Glass data-testid="outer">
        <Glass data-testid="inner" className="p-4">
          Inside
        </Glass>
      </Glass>,
    );
    expect(screen.getByTestId("outer")).toHaveClass("backdrop-blur-lg");
    const inner = screen.getByTestId("inner");
    expect(inner).not.toHaveClass("backdrop-blur-lg");
    expect(inner).toHaveClass("flex", "flex-col", "p-4");
    expect(warn).toHaveBeenCalledWith("Glass inside Glass: the inner one is plain.");
    warn.mockRestore();
  });
});
