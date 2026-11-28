import { writeFileSync } from "node:fs";
import { toThemeCss } from "../src/css.ts";

writeFileSync(new URL("../theme.css", import.meta.url), toThemeCss());
console.log("theme.css written");
