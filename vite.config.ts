import { defineConfig } from "vite-plus";

const domOnly = (name: string) => ({
  name,
  message: `${name} is DOM-only and does not exist in React Native or Node.`,
});

const mobileAndCoreGlobals = [
  ...[
    "window",
    "self",
    "document",
    "localStorage",
    "sessionStorage",
    "indexedDB",
    "location",
    "history",
    "matchMedia",
    "getComputedStyle",
    "addEventListener",
    "removeEventListener",
    "dispatchEvent",
    "alert",
    "confirm",
    "prompt",
    "open",
    "MutationObserver",
    "ResizeObserver",
    "IntersectionObserver",
    "requestIdleCallback",
  ].map(domOnly),
  {
    name: "crypto",
    message:
      "crypto.randomUUID isn't guaranteed on Hermes, and a simple id is enough for local data.",
  },
];

const coreOnlyGlobals = [
  {
    name: "navigator",
    message: "navigator is platform-specific. Core must run in Node, web and React Native.",
  },
  {
    name: "__DEV__",
    message: "__DEV__ is a React Native global. Core must run in Node, web and React Native.",
  },
];

const generated = ["apps/mobile/src/uniwind-types.d.ts"];

export default defineConfig({
  fmt: { ignorePatterns: generated },
  lint: {
    ignorePatterns: generated,
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    overrides: [
      {
        files: ["apps/mobile/**"],
        rules: {
          "no-restricted-globals": [
            "error",
            { globals: mobileAndCoreGlobals, checkGlobalObject: true },
          ],
        },
      },
      {
        files: ["packages/core/**"],
        rules: {
          "no-restricted-globals": [
            "error",
            { globals: [...mobileAndCoreGlobals, ...coreOnlyGlobals], checkGlobalObject: true },
          ],
        },
      },
    ],
    options: { typeAware: true, typeCheck: true },
  },
  staged: {
    "*": "vp check --fix --no-error-on-unmatched-pattern",
  },
  run: {
    cache: true,
  },
});
