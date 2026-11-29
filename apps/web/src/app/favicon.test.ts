import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { faviconSvg } from "./favicon";

describe("favicon.svg", () => {
  it("is up to date with the mark in @tsepi/theme (run `pnpm --filter @tsepi/web icons`)", () => {
    const committed = readFileSync(
      resolve(import.meta.dirname, "../../public/favicon.svg"),
      "utf8",
    );
    expect(committed).toBe(faviconSvg());
  });
});
