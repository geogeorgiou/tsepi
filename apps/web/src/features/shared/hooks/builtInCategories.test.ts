import { DEFAULT_CATEGORIES, MISC_CATEGORY, OTHER_CATEGORY } from "@tsepi/core";
import { en } from "@tsepi/i18n";
import { describe, expect, it } from "vite-plus/test";

describe("built-in categories", () => {
  it("has an English label for every id core saves", () => {
    expect(Object.keys(en.category.builtIn).sort()).toEqual(
      [...DEFAULT_CATEGORIES, OTHER_CATEGORY, MISC_CATEGORY].sort(),
    );
  });
});
