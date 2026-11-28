try {
  require.resolve("@swc/core");
} catch {
  throw new Error(
    "@swc/core is missing. Without it dependency-cruiser skips every .ts/.tsx file and passes silently. Run pnpm install.",
  );
}

const pkg = (names, tail) => `(^|(^|/)node_modules/)(${names})${tail}`;

const WEB_BANNED = pkg(
  "react-native|@react-native|@react-native-async-storage|expo|@expo|uniwind|lucide-react-native",
  "(/|-|$)",
);
const MOBILE_BANNED = [pkg("react-dom", "(/|$)"), pkg("lucide-react", "(/|$)")];
const WORKSPACE = "^((?:apps|packages)/[^/]+)";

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
      comment: "Core source may use no npm package except react.",
      severity: "error",
      from: { path: "^packages/core/", pathNot: "\\.test\\.tsx?$" },
      to: {
        dependencyTypesNot: ["local", "core"],
        pathNot: ["(^|/)node_modules/react/", "^packages/", "^@fairshare/"],
      },
    },
    {
      name: "core-no-theme",
      comment: "Core is platform-agnostic logic and must not depend on the theme.",
      severity: "error",
      from: { path: "^packages/core/" },
      to: { path: ["^packages/theme/", "^@fairshare/theme(/|$)"] },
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
      to: { path: ["^packages/core/", "^@fairshare/core(/|$)"] },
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
      from: { path: `${WORKSPACE}/src/features/([^/]+)/` },
      to: {
        path: "^$1/src/features/",
        pathNot: ["^$1/src/features/$2/", "^$1/src/features/shared/"],
      },
    },
    {
      name: "feature-no-app",
      comment: "Features must not import the app shell.",
      severity: "error",
      from: { path: `${WORKSPACE}/src/features/` },
      to: { path: "^$1/src/app/" },
    },
    {
      name: "app-feature-via-index",
      comment:
        "The app shell imports a feature only through its index.ts. Shared is imported by deep path.",
      severity: "error",
      from: { path: `${WORKSPACE}/src/app/` },
      to: {
        path: "^$1/src/features/",
        pathNot: ["^$1/src/features/[^/]+/index\\.ts$", "^$1/src/features/shared/"],
      },
    },
  ],
  required: [
    {
      name: "web-entry-parsed",
      comment:
        "Fails if the cruise parsed nothing, e.g. when no TypeScript-capable parser is available.",
      severity: "error",
      module: { path: "^apps/web/src/main\\.tsx$" },
      to: { path: "^apps/web/src/App\\.tsx$" },
    },
    {
      name: "mobile-entry-parsed",
      comment:
        "Fails if the cruise parsed nothing, e.g. when no TypeScript-capable parser is available.",
      severity: "error",
      module: { path: "^apps/mobile/index\\.ts$" },
      to: { path: "^apps/mobile/src/App\\.tsx$" },
    },
    {
      name: "core-entry-parsed",
      comment:
        "Fails if the cruise parsed nothing, e.g. when no TypeScript-capable parser is available.",
      severity: "error",
      module: { path: "^packages/core/src/index\\.ts$" },
      to: { path: "^packages/core/src/types\\.ts$" },
    },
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
