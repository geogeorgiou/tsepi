import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const SEED_MARKERS = ["e2e\\/seed", "fixture=", "lisbon-owing"];

if (process.env.EXPO_PUBLIC_E2E === "1") {
  console.log("EXPO_PUBLIC_E2E=1: e2e build, seed link expected.");
  process.exit(0);
}

const distDir = new URL("../dist/", import.meta.url).pathname;
const bundles = readdirSync(distDir, { recursive: true, encoding: "utf8" })
  .filter((file) => /\.(hbc|js)$/.test(file))
  .map((file) => join(distDir, file));

if (bundles.length === 0) {
  console.error(`No JS bundles in ${distDir}. Run the export first.`);
  process.exit(1);
}

const leaks = bundles.flatMap((file) => {
  const contents = readFileSync(file, "latin1");
  return SEED_MARKERS.filter((marker) => contents.includes(marker)).map((m) => `${file}: ${m}`);
});

if (leaks.length > 0) {
  console.error("The e2e seed deep link or its fixtures leaked into a normal build:");
  for (const leak of leaks) console.error(`  ${leak}`);
  process.exit(1);
}

console.log(`No e2e seed code in ${bundles.length} bundle(s).`);
