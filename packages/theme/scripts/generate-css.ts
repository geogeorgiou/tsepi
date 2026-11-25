// Regenerates ../theme.css from the tokens. Run: pnpm --filter @fairshare/theme gen
// A test (tests/theme-css.test.ts) fails if the committed file is out of date.
import { writeFileSync } from "node:fs";
import { toThemeCss } from "../src/css.ts";

writeFileSync(new URL("../theme.css", import.meta.url), toThemeCss());
console.log("theme.css written");
