// Expo's Metro config auto-detects the pnpm workspace (SDK 52+): it watches the
// monorepo root and resolves node_modules from both the app and the root, so
// `@fairshare/core` / `@fairshare/theme` are compiled straight from their TS source.
// Uniwind compiles src/global.css (Tailwind v4 + the shared theme) into RN styles.
// It must stay the outermost wrapper.
const { getDefaultConfig } = require("expo/metro-config");
const { withUniwindConfig } = require("uniwind/metro");

module.exports = withUniwindConfig(getDefaultConfig(__dirname), {
  cssEntryFile: "./src/global.css",
  dtsFile: "./src/uniwind-types.d.ts",
});
