import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

const forms = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
  cwd: root,
  encoding: "utf8",
})
  .split("\n")
  .filter((file) => /^apps\/[^/]+\/src\/.*Form\.tsx$/.test(file))
  .filter((file) => existsSync(resolve(root, file)));

const untested = forms.filter(
  (file) => !existsSync(resolve(root, file.replace(/\.tsx$/, ".test.tsx"))),
);

if (untested.length > 0) {
  console.error("Every *Form.tsx needs a sibling *Form.test.tsx (see docs/testing.md):");
  for (const file of untested) console.error(`  ${file}`);
  process.exit(1);
}

console.log(`${forms.length} forms, all tested.`);
