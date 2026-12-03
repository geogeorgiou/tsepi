import { appendFileSync, existsSync, readFileSync } from "node:fs";

const [reportPath, summaryPath = process.env.GITHUB_STEP_SUMMARY] = process.argv.slice(2);

const collect = (suite, path = []) => [
  ...(suite.specs ?? []).flatMap((spec) =>
    spec.tests.map((test) => ({ title: [...path, spec.title].join(" › "), status: test.status })),
  ),
  ...(suite.suites ?? []).flatMap((child) => collect(child, [...path, child.title])),
];

if (!reportPath || !existsSync(reportPath)) {
  console.log(`No Playwright JSON report at ${reportPath}`);
  process.exit(0);
}

const report = JSON.parse(readFileSync(reportPath, "utf8"));
const tests = report.suites.flatMap((suite) => collect(suite, [suite.title]));
const count = (status) => tests.filter((t) => t.status === status).length;
const flaky = tests.filter((t) => t.status === "flaky");

const lines = [
  "## Web e2e",
  "",
  `${count("expected")} passed · ${count("unexpected")} failed · ${flaky.length} flaky · ${count("skipped")} skipped`,
  "",
  ...(flaky.length
    ? [
        "### ⚠️ Flaky (passed on retry)",
        "",
        ...flaky.map((t) => `- ${t.title}`),
        "",
        "Fix it, or skip it with a linked tracking issue (see docs/testing.md).",
      ]
    : []),
];

const text = `${lines.join("\n")}\n`;
if (summaryPath) appendFileSync(summaryPath, text);
else console.log(text);
