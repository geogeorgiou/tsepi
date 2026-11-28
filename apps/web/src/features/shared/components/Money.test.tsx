import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { Money } from "./Money";

describe("Money", () => {
  it("shows a plain amount on one line in the glass format", () => {
    const { container } = render(<Money cents={124860} />);
    expect(container).toHaveTextContent("1,248.60 €");
  });

  it("signs only when asked, and always shows the minus", () => {
    const { container, rerender } = render(<Money cents={6240} signed />);
    expect(container).toHaveTextContent("+62.40 €");
    rerender(<Money cents={-3850} />);
    expect(container).toHaveTextContent("−38.50 €");
    rerender(<Money cents={6240} />);
    expect(container).toHaveTextContent(/^62\.40 €$/);
  });

  it("puts the symbol before the amount for currencies that write it first", () => {
    const { container } = render(<Money cents={-500} currency="GBP" />);
    expect(container).toHaveTextContent("−£5.00");
  });

  it("splits a hero amount into pieces but names it as one amount", () => {
    render(<Money cents={-3850} hero signed />);
    const hero = screen.getByLabelText("−38.50 €");
    expect(hero).toHaveTextContent("−38.50€");
    expect(hero.querySelectorAll("span")).toHaveLength(2);
  });
});
