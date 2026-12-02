import { describe, expect, it } from "vite-plus/test";
import { button } from "../src/recipes.ts";

describe("button", () => {
  it("draws a disabled destructive button as neutral glass with a muted label, not faded red", () => {
    const b = button({ intent: "destructive", disabled: true });
    const root = b.root().split(" ");
    expect(root).toEqual(
      expect.arrayContaining(["border-glass-border", "bg-glass", "disabled:opacity-100"]),
    );
    expect(root).not.toContain("bg-danger");
    expect(root).not.toContain("disabled:opacity-45");
    expect(b.label().split(" ")).toContain("text-fg-muted");
    expect(b.label().split(" ")).not.toContain("text-on-danger");
  });

  it("keeps an enabled destructive button red", () => {
    const b = button({ intent: "destructive", disabled: false });
    expect(b.root().split(" ")).toContain("bg-danger");
    expect(b.label().split(" ")).toContain("text-on-danger");
  });

  it("leaves other disabled intents to fade", () => {
    expect(button({ intent: "default", disabled: true }).root().split(" ")).toContain(
      "disabled:opacity-45",
    );
  });
});
