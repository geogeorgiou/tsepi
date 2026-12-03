import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const platform = process.argv[2];
if (platform !== "android" && platform !== "ios") {
  console.error("Usage: node e2e/scripts/build.mts <android|ios>");
  process.exit(1);
}

if (process.env.E2E_APP) {
  console.log(`E2E_APP set, skipping the build: ${process.env.E2E_APP}`);
  process.exit(0);
}

const appDir = fileURLToPath(new URL("../..", import.meta.url));
const buildDir = fileURLToPath(new URL("../.build", import.meta.url));
mkdirSync(buildDir, { recursive: true });

const output = `${buildDir}/${platform === "android" ? "tsepi.apk" : "tsepi.tar.gz"}`;
rmSync(output, { force: true });

execFileSync(
  "eas",
  [
    "build",
    "--local",
    "--profile",
    "e2e",
    "--platform",
    platform,
    "--non-interactive",
    "--output",
    output,
  ],
  { cwd: appDir, stdio: "inherit" },
);

if (platform === "ios") {
  const unpacked = `${buildDir}/unpacked`;
  rmSync(unpacked, { recursive: true, force: true });
  mkdirSync(unpacked);
  execFileSync("tar", ["-xzf", output, "-C", unpacked], { stdio: "inherit" });
  const app = readdirSync(unpacked).find((name) => name.endsWith(".app"));
  if (!app) throw new Error(`No .app inside ${output}`);
  rmSync(`${buildDir}/Tsepi.app`, { recursive: true, force: true });
  renameSync(`${unpacked}/${app}`, `${buildDir}/Tsepi.app`);
  rmSync(unpacked, { recursive: true, force: true });
}

const built = platform === "android" ? output : `${buildDir}/Tsepi.app`;
if (!existsSync(built)) throw new Error(`Build finished but ${built} is missing`);
console.log(`Built ${built}`);
