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

const restrictGlobals = (files: string, globals: { name: string; message: string }[]) => ({
  files: [files],
  rules: {
    "no-restricted-globals": ["error", { globals, checkGlobalObject: true }] as [
      "error",
      { globals: typeof globals; checkGlobalObject: boolean },
    ],
  },
});

const generatedFiles = ["apps/mobile/src/uniwind-types.d.ts"];

export default defineConfig({
  fmt: { ignorePatterns: generatedFiles },
  test: { projects: ["apps/web", "packages/*"] },
  lint: {
    ignorePatterns: generatedFiles,
    jsPlugins: [
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
      "./lint/tsepi-plugin.ts",
    ],
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
      "tsepi/no-comments": "error",
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^\\.\\./(\\.\\./|features/|test/)",
              message:
                "Import across features with the package.json imports aliases: #shared/…, #features/<name> or #test/…. Relative paths stay inside one feature.",
            },
          ],
        },
      ],
    },
    overrides: [
      restrictGlobals("apps/mobile/**", mobileAndCoreGlobals),
      restrictGlobals("packages/core/**", [...mobileAndCoreGlobals, ...coreOnlyGlobals]),
    ],
    options: { typeAware: true, typeCheck: false },
  },
  staged: {
    "*": ["vp check --fix --no-error-on-unmatched-pattern", "node scripts/check-file-tokens.js"],
  },
  run: {
    cache: true,
  },
});
