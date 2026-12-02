try {
  require.resolve("@swc/core");
} catch {
  throw new Error(
    "@swc/core is missing. Without it dependency-cruiser skips every .ts/.tsx file and passes silently. Run pnpm install.",
  );
}

const nodeModuleRegex = (names, tail = "(/|$)") => `(^|(^|/)node_modules/)(${names})${tail}`;

const WEB_BANNED = nodeModuleRegex(
  "react-native|@react-native|@react-native-async-storage|expo|@expo|uniwind|lucide-react-native",
  "(/|-|$)",
);
const MOBILE_BANNED = [nodeModuleRegex("react-dom"), nodeModuleRegex("lucide-react")];
const WORKSPACE_ROOT = "^((?:apps|packages)/[^/]+)";
const workspacePackage = (name) => [`^packages/${name}/`, `^@tsepi/${name}(/|$)`];

const entryParsed = (name, entry, firstImport) => ({
  name,
  comment: "Fails if the cruise extracted no dependencies from the entry file.",
  severity: "error",
  module: { path: entry },
  to: { path: firstImport },
});

module.exports = {
  forbidden: [
    {
      name: "web-no-native",
      comment: "Web must not import React Native, Expo, Uniwind or lucide-react-native.",
      severity: "error",
      from: { path: "^apps/web/" },
      to: { path: WEB_BANNED },
    },
    {
      name: "mobile-no-dom",
      comment: "Mobile must not import react-dom or lucide-react.",
      severity: "error",
      from: { path: "^apps/mobile/" },
      to: { path: MOBILE_BANNED },
    },
    {
      name: "core-only-react",
      comment: "Core source may use no npm package except react, zod and zustand.",
      severity: "error",
      from: { path: "^packages/core/src/", pathNot: "\\.test\\.tsx?$" },
      to: {
        dependencyTypesNot: ["local"],
        pathNot: ["(^|/)node_modules/(react|zod|zustand)/", ...workspacePackage("theme")],
      },
    },
    {
      name: "core-no-theme",
      comment: "Core is platform-agnostic logic and must not depend on the theme.",
      severity: "error",
      from: { path: "^packages/core/" },
      to: { path: workspacePackage("theme") },
    },
    {
      name: "theme-platform-agnostic",
      comment: "Theme is shared by web and mobile, so it may use neither platform's modules.",
      severity: "error",
      from: { path: "^packages/theme/" },
      to: { path: [WEB_BANNED, ...MOBILE_BANNED] },
    },
    {
      name: "theme-no-core",
      comment: "Theme must not depend on core.",
      severity: "error",
      from: { path: "^packages/theme/" },
      to: { path: workspacePackage("core") },
    },
    {
      name: "core-no-i18n",
      comment: "Core returns codes and ids; only the apps turn them into words.",
      severity: "error",
      from: { path: "^packages/core/" },
      to: { path: workspacePackage("i18n") },
    },
    {
      name: "i18n-platform-agnostic",
      comment: "UI copy is shared by web and mobile, so it may use neither platform's modules.",
      severity: "error",
      from: { path: "^packages/i18n/" },
      to: { path: [WEB_BANNED, ...MOBILE_BANNED] },
    },
    {
      name: "i18n-only-i18next",
      comment: "i18n source may use no npm package except react, i18next and react-i18next.",
      severity: "error",
      from: { path: "^packages/i18n/src/", pathNot: "\\.test\\.tsx?$" },
      to: {
        dependencyTypesNot: ["local"],
        pathNot: ["(^|/)node_modules/(react|i18next|react-i18next)/"],
      },
    },
    {
      name: "i18n-no-core-or-theme",
      comment: "i18n holds words only and depends on no other workspace package.",
      severity: "error",
      from: { path: "^packages/i18n/" },
      to: { path: [...workspacePackage("core"), ...workspacePackage("theme")] },
    },
    {
      name: "app-no-other-app",
      comment: "An app must not import another app.",
      severity: "error",
      from: { path: "^apps/([^/]+)/" },
      to: { path: "^apps/", pathNot: "^apps/$1/" },
    },
    {
      name: "packages-no-apps",
      comment: "Packages must not import apps.",
      severity: "error",
      from: { path: "^packages/" },
      to: { path: "^apps/" },
    },
    {
      name: "feature-isolation",
      comment: "A feature may import only itself and features/shared. Shared imports no feature.",
      severity: "error",
      from: { path: `${WORKSPACE_ROOT}/src/features/([^/]+)/` },
      to: {
        path: "^$1/src/features/",
        pathNot: ["^$1/src/features/$2/", "^$1/src/features/shared/"],
      },
    },
    {
      name: "feature-no-app",
      comment: "Features must not import the app shell.",
      severity: "error",
      from: { path: `${WORKSPACE_ROOT}/src/features/` },
      to: { path: "^$1/src/app/" },
    },
    {
      name: "app-feature-via-index",
      comment:
        "The app shell imports a feature only through its index.ts. Shared is imported by deep path.",
      severity: "error",
      from: { path: `${WORKSPACE_ROOT}/src/app/` },
      to: {
        path: "^$1/src/features/",
        pathNot: ["^$1/src/features/[^/]+/index\\.ts$", "^$1/src/features/shared/"],
      },
    },
    {
      name: "web-test-zone",
      comment: "apps/web/src/test/ holds test helpers: only test files and the helpers may use it.",
      severity: "error",
      from: { path: "^apps/web/src/", pathNot: ["\\.test\\.tsx?$", "^apps/web/src/test/"] },
      to: { path: "^apps/web/src/test/" },
    },
  ],
  required: [
    entryParsed("web-entry-parsed", "^apps/web/src/main\\.tsx$", "^apps/web/src/app/App\\.tsx$"),
    entryParsed(
      "mobile-entry-parsed",
      "^apps/mobile/index\\.ts$",
      "^apps/mobile/src/app/App\\.tsx$",
    ),
    entryParsed(
      "i18n-entry-parsed",
      "^packages/i18n/src/index\\.ts$",
      "^packages/i18n/src/languages\\.ts$",
    ),
    entryParsed(
      "core-entry-parsed",
      "^packages/core/src/index\\.ts$",
      "^packages/core/src/features/shared/types\\.ts$",
    ),
  ],
  options: {
    doNotFollow: { path: "(^|/)node_modules/" },
    exclude: { path: "^(apps|packages)/[^/]+/(dist|\\.expo|coverage)/" },
    parser: "swc",
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default"],
      extensions: [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json"],
    },
  },
};
