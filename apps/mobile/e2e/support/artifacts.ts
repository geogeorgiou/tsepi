import { appendFileSync, writeFileSync } from "node:fs";
import type { Frameworks } from "@wdio/types";
import { FLAKY_FILE, RESULTS_DIR } from "./paths";

const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const titleOf = (test: Frameworks.Test) => `${test.parent} ${test.title}`;

let recording = false;

export async function startRecording() {
  try {
    await driver.startRecordingScreen({ timeLimit: "600", forceRestart: true });
    recording = true;
  } catch (error) {
    recording = false;
    console.warn(`Screen recording unavailable, continuing without video: ${String(error)}`);
  }
}

export const stopRecording = async (): Promise<string | null> =>
  recording ? driver.stopRecordingScreen() : null;

export async function recordFailure(
  test: Frameworks.Test,
  result: Frameworks.TestResult,
  video: string | null,
) {
  const base = `${RESULTS_DIR}/${slug(titleOf(test))}-attempt-${result.retries.attempts + 1}`;
  if (video) writeFileSync(`${base}.mp4`, video, "base64");
  await driver.saveScreenshot(`${base}.png`);
  const logType = driver.isIOS ? "syslog" : "logcat";
  const entries = (await driver.getLogs(logType)) as { timestamp: number; message: string }[];
  writeFileSync(
    `${base}.${logType}.txt`,
    entries.map((e) => `${new Date(e.timestamp).toISOString()} ${e.message}`).join("\n"),
  );
}

export const recordFlaky = (title: string) => appendFileSync(FLAKY_FILE, `${title}\n`);
