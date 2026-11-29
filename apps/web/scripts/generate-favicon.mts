import { writeFileSync } from "node:fs";
import { faviconSvg } from "../src/app/favicon.ts";

writeFileSync(new URL("../public/favicon.svg", import.meta.url), faviconSvg());
console.log("public/favicon.svg");
