import { describe, expect, it } from "vite-plus/test";
import { createI18n } from "./createI18n";
import { isLanguage } from "./languages";

describe("createI18n", () => {
  it("is ready to translate as soon as it is created", () => {
    expect(createI18n("en").t("overview.status.settled")).toBe("All settled");
  });

  it("interpolates values", () => {
    expect(createI18n("en").t("errors.splitTooSmall", { min: 2 })).toBe(
      "Pick at least 2 people to split with",
    );
  });

  it.each([
    [1, "Net across 1 group"],
    [2, "Net across 2 groups"],
  ])("picks the plural form for %i", (count, text) => {
    expect(createI18n("en").t("overview.netAcross", { count })).toBe(text);
  });

  it("starts in English when no language is given", () => {
    expect(createI18n().language).toBe("en");
  });
});

describe("isLanguage", () => {
  it.each(["en", "el"])("accepts %s", (code) => {
    expect(isLanguage(code)).toBe(true);
  });

  it.each([null, "", "fr", "EN", "toString"])("rejects %s", (value) => {
    expect(isLanguage(value)).toBe(false);
  });
});
