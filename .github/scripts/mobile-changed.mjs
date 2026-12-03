import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";

const MOBILE_PATHS = [
  /^apps\/mobile\//,
  /^packages\//,
  /^pnpm-lock\.yaml$/,
  /^pnpm-workspace\.yaml$/,
  /(^|\/)eas\.json$/,
  /^\.github\/workflows\/ci\.yml$/,
  /^\.github\/scripts\/mobile-changed\.mjs$/,
];

const [event, baseSha] = process.argv.slice(2);

const changedFiles = () =>
  execFileSync("git", ["diff", "--name-only", baseSha, "HEAD"], { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);

const run =
  event !== "pull_request" ||
  changedFiles().some((file) => MOBILE_PATHS.some((path) => path.test(file)));

console.log(
  run
    ? "Mobile e2e runs."
    : "No mobile changes in this pull request: e2e skipped, the check passes.",
);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `run=${run}\n`);
