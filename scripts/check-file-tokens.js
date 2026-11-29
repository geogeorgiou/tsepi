import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { matchesGlob, relative, resolve } from "node:path";

const MAX_TOKENS = 6000;
const CHARS_PER_TOKEN = 4;

const IGNORED = [
  "**/pnpm-lock.yaml",
  "**/package-lock.json",
  "**/yarn.lock",
  "**/bun.lock",
  "**/bun.lockb",
  "**/*.d.ts",
  "packages/theme/theme.css",
  "**/*.{png,jpg,jpeg,gif,webp,ico,svg,woff,woff2,ttf,otf}",
];

const root = resolve(import.meta.dirname, "..");

const toPosix = (path) => path.split("\\").join("/");

const candidateFiles = () => {
  const args = process.argv.slice(2);
  if (args.length > 0) return args.map((file) => toPosix(relative(root, resolve(file))));
  return execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
};

const isIgnored = (file) => IGNORED.some((pattern) => matchesGlob(file, pattern));

const estimateTokens = (text) => Math.ceil(text.length / CHARS_PER_TOKEN);

const isTestFile = (file) =>
  /\.(test|spec)\.[cm]?[jt]sx?$/.test(file) || /\/(test|tests|test-utils)\//.test(file);

const adviceFor = (file) => {
  if (isTestFile(file)) {
    const workspace = file.split("/").slice(0, 2).join("/");
    return `Move fixtures, builders and render helpers into ${workspace}/src/test/ (imported via #test/…) and keep only the cases here.`;
  }
  if (file.startsWith("packages/core/")) {
    return "Split it into smaller modules inside its @fairshare/core feature (utils/, hooks/) and re-export them from the feature's entry point.";
  }
  if (file.startsWith("apps/")) {
    return "Move platform-free logic into @fairshare/core and break the UI into components under the feature's components/ folder.";
  }
  return "Split it into smaller files.";
};

const oversized = candidateFiles()
  .filter((file) => !isIgnored(file))
  .map((file) => ({ file, path: resolve(root, file) }))
  .filter(({ path }) => existsSync(path) && statSync(path).isFile())
  .map(({ file, path }) => ({ file, text: readFileSync(path, "utf8") }))
  .filter(({ text }) => !text.includes("\u0000"))
  .map(({ file, text }) => ({ file, tokens: estimateTokens(text) }))
  .filter(({ tokens }) => tokens > MAX_TOKENS)
  .sort((a, b) => b.tokens - a.tokens);

if (oversized.length > 0) {
  console.error(
    `These files are over the ${MAX_TOKENS}-token limit (about ${MAX_TOKENS * CHARS_PER_TOKEN} characters):\n`,
  );
  for (const { file, tokens } of oversized) {
    console.error(`  ${file}  ~${tokens} tokens`);
    console.error(`    ${adviceFor(file)}\n`);
  }
  console.error(
    "To exempt a generated or config file, add it to IGNORED in scripts/check-file-tokens.js.",
  );
  process.exit(1);
}
