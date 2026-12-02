import { describe, expect, it } from "vite-plus/test";
import { resources, supportedLanguages } from "../languages";
import { en } from "./en";

const keysOf = (value: object, prefix = ""): string[] =>
  Object.entries(value).flatMap(([key, child]) =>
    typeof child === "string" ? [prefix + key] : keysOf(child as object, `${prefix}${key}.`),
  );

describe("translations", () => {
  it.each(Object.keys(resources))("%s has every key English has", (language) => {
    const translation = resources[language as keyof typeof resources].translation;
    expect(keysOf(translation).sort()).toEqual(keysOf(en).sort());
  });
});

describe("supported languages", () => {
  it("writes short names in the language itself", () => {
    expect(supportedLanguages.map((l) => [l.code, l.shortName])).toEqual([
      ["en", "EN"],
      ["el", "ΕΛ"],
    ]);
  });

  it("lists every language with a flag and its own name", () => {
    expect(supportedLanguages.map((l) => l.code).sort()).toEqual(Object.keys(resources).sort());
    for (const l of supportedLanguages) {
      expect(l.nativeName).not.toBe("");
      expect(l.shortName).not.toBe("");
      expect(l.flag.shapes.length).toBeGreaterThan(0);
    }
  });
});
