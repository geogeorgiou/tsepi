import { fileURLToPath } from "node:url";

const e2eDir = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));

export const BUILD_DIR = e2eDir(".build");
export const RESULTS_DIR = e2eDir(".results");
export const FLAKY_FILE = `${RESULTS_DIR}/flaky.txt`;

export const appPath = (platform: "android" | "ios") =>
  process.env.E2E_APP ?? `${BUILD_DIR}/${platform === "android" ? "tsepi.apk" : "Tsepi.app"}`;
