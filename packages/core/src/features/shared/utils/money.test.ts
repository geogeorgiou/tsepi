import { describe, expect, it } from "vite-plus/test";
import { currencySymbol, formatCentsParts, formatMoney, parseAmountToCents } from "./money";

describe("parseAmountToCents", () => {
  it.each([
    ["12", 1200],
    ["12.5", 1250],
    [" 7.05 ", 705],
  ])("%s → %i", (input, expected) => {
    expect(parseAmountToCents(input)).toBe(expected);
  });

  it("treats the last separator as the decimal when both are present", () => {
    expect(parseAmountToCents("1,234.56")).toBe(123456);
    expect(parseAmountToCents("1.234,56")).toBe(123456);
  });

  it("reads a lone comma before two digits as the decimal separator", () => {
    expect(parseAmountToCents("12,50")).toBe(1250);
    expect(parseAmountToCents("12,5")).toBe(1250);
  });

  it("reads a lone comma before three digits as the thousands separator", () => {
    expect(parseAmountToCents("1,234")).toBe(123400);
  });

  it.each(["", "abc", "-5", "0", "1.234.5", "12.345"])("rejects %j", (input) => {
    expect(parseAmountToCents(input)).toBeNull();
  });
});

describe("formatCentsParts", () => {
  it("splits a positive amount into integer and decimals, unsigned by default", () => {
    expect(formatCentsParts(18420)).toEqual({ sign: "", int: "184", dec: "20" });
  });

  it("adds a plus sign to positive balances when asked", () => {
    expect(formatCentsParts(6240, { signed: true })).toEqual({ sign: "+", int: "62", dec: "40" });
  });

  it("writes negatives with a true minus sign (U+2212)", () => {
    expect(formatCentsParts(-3850)).toEqual({ sign: "−", int: "38", dec: "50" });
    expect(formatCentsParts(-3850, { signed: true }).sign).toBe("−");
  });

  it("never signs zero", () => {
    expect(formatCentsParts(0, { signed: true })).toEqual({ sign: "", int: "0", dec: "00" });
  });

  it("groups thousands with commas", () => {
    expect(formatCentsParts(124860)).toEqual({ sign: "", int: "1,248", dec: "60" });
    expect(formatCentsParts(123456789)).toEqual({ sign: "", int: "1,234,567", dec: "89" });
  });

  it("rounds fractional cents to the nearest cent", () => {
    expect(formatCentsParts(1234.5)).toEqual({ sign: "", int: "12", dec: "35" });
    expect(formatCentsParts(-0.4, { signed: true })).toEqual({ sign: "", int: "0", dec: "00" });
    expect(formatCentsParts(99.6)).toEqual({ sign: "", int: "1", dec: "00" });
  });
});

describe("formatMoney", () => {
  it("puts the symbol after the amount, separated by a space", () => {
    expect(formatMoney(124860)).toBe("1,248.60 €");
    expect(formatMoney(-3850, "EUR", { signed: true })).toBe("−38.50 €");
  });

  it("puts dollar and pound symbols before the amount, after the sign", () => {
    expect(formatMoney(1200, "USD")).toBe("$12.00");
    expect(formatMoney(-500, "GBP", { signed: true })).toBe("−£5.00");
    expect(formatMoney(300, "USD", { signed: true })).toBe("+$3.00");
  });

  it("keeps euros after the amount", () => {
    expect(formatMoney(6240, "EUR", { signed: true })).toBe("+62.40 €");
  });

  it("falls back to the currency code after the amount", () => {
    expect(formatMoney(100, "CHF")).toBe("1.00 CHF");
  });
});

describe("currencySymbol", () => {
  it("says where the symbol goes", () => {
    expect(currencySymbol("EUR")).toEqual({ symbol: "€", position: "after" });
    expect(currencySymbol("USD")).toEqual({ symbol: "$", position: "before" });
    expect(currencySymbol("GBP")).toEqual({ symbol: "£", position: "before" });
  });
});
