import { appendFileSync, existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const [platform = "mobile", summaryPath = process.env.GITHUB_STEP_SUMMARY] = process.argv.slice(2);
const resultsDir = fileURLToPath(new URL("../.results", import.meta.url));

const read = (file: string) => readFileSync(`${resultsDir}/${file}`, "utf8");
const junit = existsSync(resultsDir)
  ? readdirSync(resultsDir)
      .filter((f) => /^junit-.*\.xml$/.test(f))
      .map(read)
  : [];
const count = (attr: string) =>
  junit
    .flatMap((xml) => [...xml.matchAll(new RegExp(`<testsuite [^>]*${attr}="(\\d+)"`, "g"))])
    .reduce((sum, m) => sum + Number(m[1]), 0);
const flaky = existsSync(`${resultsDir}/flaky.txt`)
  ? read("flaky.txt").split("\n").filter(Boolean)
  : [];

const lines = [
  `## ${platform} e2e`,
  "",
  junit.length === 0
    ? "No JUnit report: the run did not reach the journeys."
    : `${count("tests")} run · ${count("failures") + count("errors")} failed · ${flaky.length} flaky · ${count("skipped")} skipped`,
  "",
  ...(flaky.length
    ? [
        "### ⚠️ Flaky (passed on retry)",
        "",
        ...flaky.map((title) => `- ${title}`),
        "",
        "Fix it, or skip it with a linked tracking issue (see docs/testing.md).",
      ]
    : []),
];

const text = `${lines.join("\n")}\n`;
if (summaryPath) appendFileSync(summaryPath, text);
else console.log(text);
